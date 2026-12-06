import type { IPlugin, SVG } from "@m2d/core";
import { warnOnce } from "@m2d/core/utils";
import {
  type IImagePluginOptions,
  type ImageErrorData,
  imagePlugin,
  type SvgRasterizer,
} from "@m2d/image";
import { getImageMimeType } from "@m2d/image/utils";
import type { IImageOptions } from "docx";
import { decodeBase64DataUrl, parseRasterDimensions } from "./raster-utils";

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
export interface ResvgWasmModule {
  initWasm: (moduleOrUrl?: unknown) => Promise<void>;
  Resvg: new (
    svg: string,
    options?: Record<string, unknown>,
  ) => {
    render: () => {
      asPng: () => Uint8Array;
      width?: number;
      height?: number;
      free?: () => void;
    };
    width?: number;
    height?: number;
    free?: () => void;
  };
}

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

const DEFAULT_WASM_CDN_URL =
  "https://unpkg.com/@resvg/resvg-wasm@2.6.2/index_bg.wasm";

const DEFAULT_FONT_CDN_URL =
  "https://cdn.jsdelivr.net/npm/roboto-font@0.1.0/fonts/Roboto/roboto-regular-webfont.ttf";

let cachedInitPromise: Promise<ResvgWasmModule> | null = null;
let cachedDefaultFontPromise: Promise<Uint8Array[]> | null = null;

const getDefaultFontBuffers = async (
  options: IImageWasmPluginOptions,
): Promise<Uint8Array[] | undefined> => {
  if (options.fontBuffers) return options.fontBuffers;
  if (options.skipDefaultFont || options.resvg || typeof fetch !== "function") {
    return undefined;
  }
  if (!cachedDefaultFontPromise) {
    cachedDefaultFontPromise = fetch(DEFAULT_FONT_CDN_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => [new Uint8Array(buf)])
      .catch(() => []);
  }
  const buffers = await cachedDefaultFontPromise;
  return buffers.length > 0 ? buffers : undefined;
};

const getInitializedResvg = (
  options: IImageWasmPluginOptions,
): Promise<ResvgWasmModule> => {
  if (options.resvg) {
    if (options.skipInit) return Promise.resolve(options.resvg);
    return options.resvg
      .initWasm(options.wasm)
      .catch((err) => {
        if (!String(err).toLowerCase().includes("already initialized")) {
          throw err;
        }
      })
      .then(() => options.resvg as ResvgWasmModule);
  }

  if (!cachedInitPromise) {
    cachedInitPromise = (async () => {
      const mod = (await import(
        "@resvg/resvg-wasm"
      )) as unknown as ResvgWasmModule;
      if (!options.skipInit) {
        const wasmInput =
          options.wasm ??
          (typeof fetch === "function"
            ? fetch(DEFAULT_WASM_CDN_URL)
            : undefined);
        try {
          await mod.initWasm(wasmInput);
        } catch (err) {
          if (!String(err).toLowerCase().includes("already initialized")) {
            cachedInitPromise = null;
            throw err;
          }
        }
      }
      return mod;
    })();
  }
  return cachedInitPromise;
};

/**
 * Creates a reusable `SvgRasterizer` powered by `@resvg/resvg-wasm`.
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

    const [{ Resvg }, fontBuffers] = await Promise.all([
      getInitializedResvg(options),
      getDefaultFontBuffers(options),
    ]);
    const instance = new Resvg(svg, {
      fitTo: { mode: "zoom", value: scale },
      font: {
        loadSystemFonts: options.loadSystemFonts ?? false,
        ...(fontBuffers ? { fontBuffers } : {}),
        ...(options.defaultFontFamily
          ? { defaultFontFamily: options.defaultFontFamily }
          : fontBuffers
            ? { defaultFontFamily: "Roboto", sansSerifFamily: "Roboto" }
            : {}),
      },
      ...options.resvgOptions,
    });

    let rendered: ReturnType<typeof instance.render> | undefined;
    try {
      rendered = instance.render();
      const png = rendered.asPng();
      const data = png.buffer.slice(
        png.byteOffset,
        png.byteOffset + png.byteLength,
      ) as ArrayBuffer;
      const rawW =
        instance.width ??
        (rendered.width ? Math.round(rendered.width / scale) : 300);
      const rawH =
        instance.height ??
        (rendered.height ? Math.round(rendered.height / scale) : 150);
      const width = Math.max(1, rawW);
      const height = Math.max(1, rawH);

      return { data, width, height };
    } finally {
      rendered?.free?.();
      instance.free?.();
    }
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
          return {
            type: "png",
            data,
            transformation: { width, height },
          };
        }

        if (src.startsWith("data:")) {
          const decoded = decodeBase64DataUrl(src);
          if (!decoded) throw new Error("Unsupported data URL format");
          if (decoded.mimeType === "svg") {
            const svgText = new TextDecoder().decode(decoded.bytes);
            const { data, width, height } = await svgRasterizer(svgText, {
              format: "png",
              scale: resolvedOpts.scale,
              quality: resolvedOpts.quality,
            });
            return { type: "png", data, transformation: { width, height } };
          }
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
          return {
            type: docxType,
            data: arrayBuffer,
            transformation: dims,
          };
        }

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
          return { type: "png", data, transformation: { width, height } };
        }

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
        return {
          type: detected,
          data: arrayBuffer,
          transformation: dims,
        } satisfies IImageOptions;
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
