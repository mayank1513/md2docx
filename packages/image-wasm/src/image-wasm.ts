import type { IPlugin, SVG } from "@m2d/core";
import { warnOnce } from "@m2d/core/utils";
import {
  type IImagePluginOptions,
  type ImageErrorData,
  imagePlugin,
  type SvgRasterizer,
} from "@m2d/image";
import { getImageMimeType } from "@m2d/image/utils";
import { type ResvgWasmModule, svgToPngWasm } from "@svg-fns/resvg-wasm";
import type { IImageOptions } from "docx";
import {
  decodeBase64DataUrl,
  fitImageDimensions,
  parseRasterDimensions,
} from "./raster-utils";

export type { ResvgWasmModule };

const SUPPORTED_DOCX_RASTER_TYPES = new Set([
  "png",
  "jpg",
  "jpeg",
  "gif",
  "bmp",
]);

/**
 * Minimal structural interface for `@resvg/resvg-wasm` so custom or mocked
 * WASM instances can be injected without hard-bundling the `.wasm` binary.
 */

/**
 * Configuration options for `@m2d/image-wasm`.
 */
export interface IImageWasmPluginOptions extends IImagePluginOptions {
  /**
   * Optional `.wasm` binary, `WebAssembly.Module`, `Response`, or URL passed to `initWasm(...)`.
   * Omit if `initWasm` was already called by the host or if `@resvg/resvg-wasm` resolves its default WASM.
   */
  wasm?: unknown;

  /**
   * Skip calling `initWasm` automatically (use when the host app initializes `@resvg/resvg-wasm` itself).
   * @default false
   */
  skipInit?: boolean;

  /**
   * Font file buffers (`.ttf` / `.otf`) made available inside WASM for SVG `<text>` elements.
   */
  fontBuffers?: Uint8Array[];

  /**
   * Skip fetching the default CDN font when `fontBuffers` is omitted in browser environments.
   * @default false
   */
  skipDefaultFont?: boolean;

  /**
   * Whether `resvg` should attempt to load system fonts (only supported in Node.js, not browser/Edge WASM).
   * @default false
   */
  loadSystemFonts?: boolean;

  /** Default font family fallback passed to `resvg`. */
  defaultFontFamily?: string;

  /** Additional options forwarded to `new Resvg(svg, options)`. */
  resvgOptions?: Record<string, unknown>;

  /** Optional injected `@resvg/resvg-wasm` module (useful for testing or custom WASM builds). */
  resvg?: ResvgWasmModule;
}

/**
 * Creates a reusable `SvgRasterizer` powered by `@svg-fns/resvg-wasm`.
 */
export const createWasmSvgRasterizer = (
  options: IImageWasmPluginOptions = {},
): SvgRasterizer => {
  return async (svg, { scale }) => {
    if (/<foreignObject[\s>]/i.test(svg)) {
      warnOnce(
        "image-wasm-foreign-object",
        "[m2d/image-wasm] SVG contains <foreignObject> which resvg-wasm ignores. For Mermaid flowcharts, set mermaidConfig: { flowchart: { htmlLabels: false } }.",
      );
    }

    const {
      data: pngBytes,
      width: renderedW,
      height: renderedH,
    } = await svgToPngWasm(svg, {
      wasm: options.wasm,
      skipInit: options.skipInit,
      scale,
      fontBuffers: options.fontBuffers,
      skipDefaultFont: options.skipDefaultFont,
      loadSystemFonts: options.loadSystemFonts,
      defaultFontFamily: options.defaultFontFamily,
      resvg: options.resvg,
      resvgOptions: options.resvgOptions,
    });

    const data = pngBytes.buffer.slice(
      pngBytes.byteOffset,
      pngBytes.byteOffset + pngBytes.byteLength,
    ) as ArrayBuffer;
    const logicalScale = scale > 0 ? scale : 1;
    const width = Math.max(
      1,
      renderedW ? Math.round(renderedW / logicalScale) : 300,
    );
    const height = Math.max(
      1,
      renderedH ? Math.round(renderedH / logicalScale) : 150,
    );

    return { data, width, height };
  };
};

const toDocxType = (
  mimeType: string,
): "png" | "jpg" | "gif" | "bmp" | undefined => {
  const normalized = mimeType === "jpeg" ? "jpg" : mimeType;
  if (
    normalized === "png" ||
    normalized === "jpg" ||
    normalized === "gif" ||
    normalized === "bmp"
  ) {
    return normalized;
  }
  return undefined;
};

const extractInlineSvgDataUrl = (src: string): string | undefined => {
  const commaIdx = src.indexOf(",");
  if (commaIdx === -1) return undefined;
  const header = src.slice(0, commaIdx).toLowerCase();
  if (!header.startsWith("data:image/svg+xml") || header.includes(";base64")) {
    return undefined;
  }
  const payload = src.slice(commaIdx + 1);
  try {
    return decodeURIComponent(payload);
  } catch {
    return payload;
  }
};

/**
 * Universal WebAssembly image & SVG plugin for `@m2d/core` powered by `@resvg/resvg-wasm`.
 * Works across browsers, Edge Workers (Cloudflare, Vercel, Deno), and Node.js without `sharp` or DOM Canvas.
 */
export const wasmImagePlugin: (options?: IImageWasmPluginOptions) => IPlugin = (
  options = {},
) => {
  const svgRasterizer =
    options.svgRasterizer ?? createWasmSvgRasterizer(options);

  // In browser environments, delegate to @m2d/image with resvg-wasm as the SVG rasterizer
  if (typeof document !== "undefined") {
    return imagePlugin({
      ...options,
      svgRasterizer,
      useWorker: false,
    });
  }

  // Headless / Edge / Node environment: resolve SVGs via resvg-wasm and raster images via binary header parsing
  return imagePlugin({
    ...options,
    svgRasterizer,
    useWorker: false,
    imageResolver: async (src, resolvedOpts, node) => {
      try {
        let imgOptions: IImageOptions;

        if (node?.type === "svg") {
          const svgNode = node as SVG;
          const raw =
            typeof svgNode.value === "string"
              ? svgNode.value
              : (await svgNode.value)?.svg;
          if (!raw) throw new Error("Empty SVG render result");
          const { data, width, height } = await svgRasterizer(raw, {
            format: "png",
            scale: resolvedOpts.scale,
            quality: resolvedOpts.quality,
          });
          imgOptions = {
            type: "png",
            data,
            transformation: { width, height },
          };
        } else if (src.startsWith("data:")) {
          const inlineSvg = extractInlineSvgDataUrl(src);
          if (inlineSvg !== undefined) {
            const { data, width, height } = await svgRasterizer(inlineSvg, {
              format: "png",
              scale: resolvedOpts.scale,
              quality: resolvedOpts.quality,
            });
            imgOptions = {
              type: "png",
              data,
              transformation: { width, height },
            };
          } else {
            const decoded = decodeBase64DataUrl(src);
            if (!decoded) throw new Error("Unsupported data URL format");
            if (decoded.mimeType === "svg") {
              const svgText = new TextDecoder().decode(decoded.bytes);
              const { data, width, height } = await svgRasterizer(svgText, {
                format: "png",
                scale: resolvedOpts.scale,
                quality: resolvedOpts.quality,
              });
              imgOptions = {
                type: "png",
                data,
                transformation: { width, height },
              };
            } else {
              const docxType = toDocxType(decoded.mimeType);
              if (!docxType) {
                throw new Error(
                  `Unsupported raster format "${decoded.mimeType}" in headless WASM mode`,
                );
              }
              const dims = parseRasterDimensions(decoded.bytes) ?? {
                width: 300,
                height: 150,
              };
              const arrayBuffer = decoded.bytes.buffer.slice(
                decoded.bytes.byteOffset,
                decoded.bytes.byteOffset + decoded.bytes.byteLength,
              ) as ArrayBuffer;
              imgOptions = {
                type: docxType,
                data: arrayBuffer,
                transformation: dims,
              };
            }
          }
        } else {
          const response = await fetch(src);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status} fetching image: ${src}`);
          }
          if (
            /(svg|xml)/.test(response.headers.get("content-type") ?? "") ||
            src.endsWith(".svg")
          ) {
            const svgText = await response.text();
            const { data, width, height } = await svgRasterizer(svgText, {
              format: "png",
              scale: resolvedOpts.scale,
              quality: resolvedOpts.quality,
            });
            imgOptions = {
              type: "png",
              data,
              transformation: { width, height },
            };
          } else {
            const arrayBuffer = await response.arrayBuffer();
            const detected = getImageMimeType(arrayBuffer) ?? "png";
            if (!SUPPORTED_DOCX_RASTER_TYPES.has(detected)) {
              throw new Error(
                `Unsupported raster format "${detected}" in headless WASM mode`,
              );
            }
            const dims = parseRasterDimensions(arrayBuffer) ?? {
              width: 300,
              height: 150,
            };
            imgOptions = {
              type: detected,
              data: arrayBuffer,
              transformation: dims,
            } satisfies IImageOptions;
          }
        }

        return fitImageDimensions(imgOptions, resolvedOpts, node);
      } catch (error) {
        if (resolvedOpts.errorMode === "throw") throw error;
        const errData: ImageErrorData = {
          isError: true,
          error: error as Error,
          data: new ArrayBuffer(0),
          type: "png",
          transformation: { width: 1, height: 1 },
        };
        return errData;
      }
    },
  });
};

/** Alias for `wasmImagePlugin` */
export const imageWasmPlugin = wasmImagePlugin;
