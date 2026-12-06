import type { SVG } from "@m2d/core";
import { parseSvg } from "@svg-fns/io";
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
 * Crops an SVG to tightly fit its contents by adjusting viewBox and dimensions.
 * Avoids `requestAnimationFrame` stalls by measuring synchronously inside the hidden container.
 *
 * @param svgRaw - Raw SVG string
 * @param container - Hidden container for DOM measurement
 * @returns Serialized cropped SVG and a relative scale factor
 */
/**
 * Measures median `<text>` font size in an SVG and returns a downscale factor
 * to keep diagram typography closer to the surrounding Word body font size.
 */
const measureSvgFontScale = (
  svgEl: SVGSVGElement,
  targetFontPx: number,
): number => {
  const nodes = svgEl.querySelectorAll(
    "text, foreignObject span, foreignObject div, foreignObject p",
  );
  if (!nodes.length) return 1;
  const sizes: number[] = [];
  const limit = Math.min(nodes.length, 60);
  for (let i = 0; i < limit; i++) {
    const el = nodes[i];
    if (!el.textContent?.trim()) continue;
    const px = Number.parseFloat(getComputedStyle(el).fontSize);
    if (!Number.isNaN(px) && px > 0) sizes.push(px);
  }
  if (!sizes.length) return 1;
  sizes.sort((a, b) => a - b);
  const medianPx = sizes[Math.floor(sizes.length / 2)];
  if (medianPx <= targetFontPx) return 1;
  return Math.max(0.55, Math.min(1, targetFontPx / medianPx));
};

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

    const bbox = svgEl.getBBox();
    const margin = 4;
    const croppedW = bbox.width + margin * 2;
    const croppedH = bbox.height + margin * 2;

    const fontScale =
      targetFontSizePt === false
        ? 1
        : measureSvgFontScale(svgEl, targetFontSizePt * (96 / 72));

    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute(
      "viewBox",
      `${bbox.x - margin} ${bbox.y - margin} ${croppedW} ${croppedH}`,
    );
    // Keep width/height proportional to viewBox so preserveAspectRatio never adds letterbox padding
    clone.setAttribute("width", `${croppedW}`);
    clone.setAttribute("height", `${croppedH}`);
    clone.removeAttribute("style");

    const serialized = new XMLSerializer().serializeToString(clone);

    return { svg: serialized, scale: fontScale };
  } finally {
    svgEl.remove();
  }
};

/**
 * Fixes known quirks in generated SVGs (e.g., Mermaid pie chart title alignment).
 * Override or extend this function for tool-specific handling.
 *
 * @param svg - Raw SVG string to transform.
 * @returns Modified SVG string.
 */
export const fixGeneratedSvg = (
  svg: string,
  metadata: { diagramType: string },
): string => {
  return metadata.diagramType === "pie"
    ? svg
        .replace(".pieTitleText{text-anchor:middle;", ".pieTitleText{")
        .replace(
          /<text[^>]*class="pieTitleText"[^>]*>(.*?)<\/text>/,
          (match, m1) =>
            match
              .replace(m1, m1.replace(/^"|"$/g, ""))
              .replace(/ x=".*?"/, ' x="-20%"'),
        )
    : svg;
};

const MAX_CANVAS_DIM = 4096;

const WORKER_SCRIPT = `
const MAX_CANVAS_DIM = ${MAX_CANVAS_DIM};
self.onmessage = async (e) => {
  const { id, svg, format, scale, quality } = e.data;
  let bitmap;
  try {
    const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    bitmap = await createImageBitmap(svgBlob);
    const origW = bitmap.width;
    const origH = bitmap.height;
    if (!origW || !origH) throw new Error("Invalid SVG dimensions");
    const safeScale = Math.min(
      scale,
      MAX_CANVAS_DIM / origW,
      MAX_CANVAS_DIM / origH,
    );
    const width = Math.max(1, Math.round(origW * safeScale));
    const height = Math.max(1, Math.round(origH * safeScale));
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("OffscreenCanvas 2d context unavailable");
    ctx.drawImage(bitmap, 0, 0, width, height);
    const mime = format === "jpg" ? "image/jpeg" : "image/png";
    const outBlob = await canvas.convertToBlob({ type: mime, quality });
    if (!outBlob || outBlob.size === 0) {
      throw new Error("OffscreenCanvas produced empty blob");
    }
    const buffer = await outBlob.arrayBuffer();
    self.postMessage({ id, buffer, width: origW, height: origH }, [buffer]);
  } catch (err) {
    self.postMessage({ id, error: err instanceof Error ? err.message : String(err) });
  } finally {
    bitmap?.close?.();
  }
};
`;

let workerInstance: Worker | null = null;
let workerFailed = false;
let nextWorkerReqId = 1;
const pendingWorkerReqs = new Map<
  number,
  {
    resolve: (res: {
      data: ArrayBuffer;
      width: number;
      height: number;
    }) => void;
    reject: (err: Error) => void;
  }
>();

const getSvgWorker = (): Worker | null => {
  if (workerFailed) return null;
  if (workerInstance) return workerInstance;
  if (
    typeof Worker === "undefined" ||
    typeof OffscreenCanvas === "undefined" ||
    typeof createImageBitmap === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    return null;
  }
  try {
    const blob = new Blob([WORKER_SCRIPT], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    workerInstance = new Worker(url);
    URL.revokeObjectURL(url);
    workerInstance.onmessage = (e) => {
      const { id, buffer, width, height, error } = e.data ?? {};
      const entry = pendingWorkerReqs.get(id);
      if (!entry) return;
      pendingWorkerReqs.delete(id);
      if (error || !buffer) {
        entry.reject(new Error(error ?? "Worker rasterization failed"));
      } else {
        entry.resolve({ data: buffer, width, height });
      }
    };
    workerInstance.onerror = () => {
      workerFailed = true;
      for (const [, entry] of pendingWorkerReqs) {
        entry.reject(new Error("SVG Worker failed"));
      }
      pendingWorkerReqs.clear();
      workerInstance?.terminate();
      workerInstance = null;
    };
    return workerInstance;
  } catch {
    workerFailed = true;
    return null;
  }
};

const rasterizeWithWorker = (
  svg: string,
  opts: { format: "png" | "jpg"; scale: number; quality: number },
): Promise<{ data: ArrayBuffer; width: number; height: number }> => {
  const worker = getSvgWorker();
  if (!worker) {
    return Promise.reject(new Error("SVG Worker unavailable"));
  }
  const id = nextWorkerReqId++;
  return new Promise((resolve, reject) => {
    pendingWorkerReqs.set(id, { resolve, reject });
    worker.postMessage({ id, svg, ...opts });
  });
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

  if (options.useWorker !== false) {
    try {
      return await rasterizeWithWorker(svg, rasterOpts);
    } catch {
      // Fallback to main-thread svgToBlob when OffscreenCanvas/Worker SVG decode is unsupported
    }
  }

  const { blob, width, height } = await svgToBlob(svg, rasterOpts);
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
const ensureSvgPixelDimensions = (svg: string): string => {
  const vbMatch =
    /viewBox=["']\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i.exec(svg);
  if (!vbMatch) return svg;
  const [, vbW, vbH] = vbMatch;
  return svg.replace(/<svg\b([^>]*)>/i, (_full, attrs: string) => {
    let next = attrs;
    if (/\bwidth=["'][^"']*%["']/i.test(next)) {
      next = next.replace(/\bwidth=["'][^"']*["']/i, `width="${vbW}"`);
    } else if (!/\bwidth=/i.test(next)) {
      next += ` width="${vbW}"`;
    }
    if (/\bheight=["'][^"']*%["']/i.test(next)) {
      next = next.replace(/\bheight=["'][^"']*["']/i, `height="${vbH}"`);
    } else if (!/\bheight=/i.test(next)) {
      next += ` height="${vbH}"`;
    }
    return `<svg${next}>`;
  });
};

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
