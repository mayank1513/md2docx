import type { SVG } from "@m2d/core";
import { parseSvg, serializeSvg } from "@svg-fns/io";
import {
  tightlyCropSvg as cropSvgLayout,
  ensureSvgPixelDimensions,
  measureSvgFontScale,
} from "@svg-fns/layout";
import { svgToBlob } from "@svg-fns/svg2img";
import type { IImageOptions } from "docx";
import type { IDefaultImagePluginOptions } from ".";

/**
 * Custom SVG-to-raster implementation signature (e.g. Web Worker or `@resvg/resvg-wasm`).
 */
export type SvgRasterizer = (
  svg: string,
  options: { format: "png" | "jpg"; scale: number; quality: number },
) => Promise<{ data: ArrayBuffer; width: number; height: number }>;

let globalContainer: HTMLDivElement;

/**
 * Returns a hidden singleton container for measuring SVGs.
 * Lazily created on first use and reused for performance.
 */
const getContainer = (options: IDefaultImagePluginOptions): HTMLDivElement => {
  if (!globalContainer) {
    globalContainer = document.createElement("div");
    globalContainer.style.cssText = `
      height:${options.maxH}in;
      width:${options.maxW}in;
      position:absolute;
      visibility:hidden;
      pointer-events:none;
    `;
    document.body.appendChild(globalContainer);

    // Calculate DPI once, based on computed width
    const width = Number.parseFloat(getComputedStyle(globalContainer).width);
    if (!Number.isNaN(width)) {
      options.dpi = width / options.maxW;
    }
  }
  return globalContainer;
};

/**
 * Crops an SVG to tightly fit its contents by adjusting viewBox and dimensions,
 * removing off-chart Gantt todayMarkers before delegating to `@svg-fns/layout`.
 */
const tightlyCropSvg = (
  svgRaw: string,
  container: HTMLDivElement,
  targetFontSizePt: number | false = 9.5,
): { svg: string; scale: number } => {
  const svgEl = parseSvg(svgRaw) as SVGSVGElement;
  container.appendChild(svgEl);

  try {
    // Remove off-chart Gantt todayMarker (<g class="today">) so it doesn't inflate getBBox()
    const todayGroup = svgEl.querySelector("g.today") as SVGGElement | null;
    if (todayGroup) {
      const todayBox = todayGroup.getBBox();
      const gridEl = svgEl.querySelector("g.grid") as SVGGElement | null;
      const refBox = gridEl ? gridEl.getBBox() : null;
      if (
        !refBox ||
        todayBox.x > refBox.x + refBox.width + 24 ||
        todayBox.x < refBox.x - 24
      ) {
        todayGroup.remove();
      }
    }

    const fontScale =
      targetFontSizePt === false
        ? 1
        : measureSvgFontScale(svgEl, targetFontSizePt * (96 / 72));

    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    // Apply crop using @svg-fns/layout (sets proportional width/height and strips inline style)
    const { apply } = cropSvgLayout(svgEl, {
      padding: 4,
      mutate: false,
      stripStyle: true,
      clipToViewBox: true,
    });
    apply(clone);

    return { svg: serializeSvg(clone), scale: fontScale };
  } finally {
    svgEl.remove();
  }
};

/**
 * Hides overlapping X-axis `<g class="tick">` labels in Mermaid Gantt SVGs
 * while preserving the vertical grid lines.
 */
const thinGanttTicks = (svg: string): string => {
  let lastKeptX = Number.NEGATIVE_INFINITY;
  return svg.replace(
    /<g\b([^>]*\bclass="[^"]*\btick\b[^"]*"[^>]*transform="translate\(\s*([\d.-]+)[^"]*"[^>]*)>([\s\S]*?)<\/g>/gi,
    (full, attrs: string, xStr: string, inner: string) => {
      const x = Number.parseFloat(xStr);
      if (!Number.isFinite(x)) return full;
      const textMatch = /<text\b[^>]*>([^<]*)<\/text>/i.exec(inner);
      if (!textMatch) return full;
      const label = textMatch[1].trim();
      const minSpacing = Math.max(label.length * 6.5, 24) + 12;
      if (x - lastKeptX < minSpacing) {
        const hiddenInner = inner.replace(
          /<text\b([^>]*)>/i,
          '<text$1 display="none">',
        );
        return `<g${attrs}>${hiddenInner}</g>`;
      }
      lastKeptX = x;
      return full;
    },
  );
};

/**
 * Fixes known quirks in generated SVGs (e.g., Mermaid pie chart title alignment,
 * Gantt X-axis tick label collisions).
 * Override or extend this function for tool-specific handling.
 *
 * @param svg - Raw SVG string to transform.
 * @returns Modified SVG string.
 */
export const fixGeneratedSvg = (
  svg: string,
  metadata: { diagramType: string },
): string => {
  if (metadata.diagramType === "pie") {
    return svg
      .replace(".pieTitleText{text-anchor:middle;", ".pieTitleText{")
      .replace(
        /<text[^>]*class="pieTitleText"[^>]*>(.*?)<\/text>/,
        (match, m1) =>
          match
            .replace(m1, m1.replace(/^"|"$/g, ""))
            .replace(/ x=".*?"/, ' x="-20%"'),
      );
  }
  if (metadata.diagramType === "gantt") {
    return thinGanttTicks(svg);
  }
  return svg;
};

const rasterizeSvg = async (
  svg: string,
  options: IDefaultImagePluginOptions,
  effectiveScale: number,
): Promise<{ data: ArrayBuffer; width: number; height: number }> => {
  const rasterOpts = {
    format: options.fallbackImageType,
    scale: effectiveScale,
    quality: options.quality,
  };

  if (options.svgRasterizer) {
    return options.svgRasterizer(svg, rasterOpts);
  }

  const { blob, width, height } = await svgToBlob(svg, {
    ...rasterOpts,
    useWorker: options.useWorker !== false,
  });
  if (!blob || !width || !height) {
    throw new Error("Failed to convert SVG to raster");
  }
  const logicalScale = effectiveScale > 0 ? effectiveScale : 1;
  return {
    data: await blob.arrayBuffer(),
    width: Math.max(1, Math.round(width / logicalScale)),
    height: Math.max(1, Math.round(height / logicalScale)),
  };
};

/**
 * Converts an `SVG` node into a fallback raster image (PNG/JPEG/etc.)
 * suitable for embedding in DOCX.
 *
 * @param svgNode - Extended MDAST `SVG` node
 * @param options - Image plugin options
 * @link {IDefaultImagePluginOptions}
 * @returns Image options for docx.js consumption
 */
export const handleSvg = async (
  svgNode: SVG,
  options: IDefaultImagePluginOptions,
): Promise<IImageOptions> => {
  const value = svgNode.value;
  let svg: string;
  let isGantt = false;

  if (typeof value === "string") {
    svg = value;
  } else {
    const rendered = await value;
    if (!rendered) throw new Error("Empty SVG render result");
    svg = options.fixGeneratedSvg(rendered.svg, rendered);
    isGantt = rendered.diagramType === "gantt";
  }

  const normalizedSvg = isGantt ? ensureSvgPixelDimensions(svg) : svg;
  let cropped = {
    svg: normalizedSvg,
    scale: 1,
  };
  if (normalizedSvg && typeof document !== "undefined") {
    try {
      cropped = tightlyCropSvg(
        normalizedSvg,
        getContainer(options),
        isGantt ? false : options.targetFontSize,
      );
    } catch (cropErr) {
      console.warn(
        "[handleSvg] tightlyCropSvg failed, falling back to raw SVG:",
        cropErr,
      );
      cropped = { svg: normalizedSvg, scale: 1 };
    }
  }

  const effectiveScale = isGantt ? Math.max(options.scale, 2) : options.scale;
  const { data, width, height } = await rasterizeSvg(
    cropped.svg,
    options,
    effectiveScale,
  );

  const idealW = width * cropped.scale;
  const idealH = height * cropped.scale;
  const fitScale = Math.min(
    (options.maxW * options.dpi) / idealW,
    (options.maxH * options.dpi) / idealH,
    1,
  );

  return {
    type: options.fallbackImageType,
    data,
    transformation: {
      width: idealW * fitScale,
      height: idealH * fitScale,
    },
    naturalTransformation: {
      width: idealW,
      height: idealH,
    },
  } as IImageOptions;
};
