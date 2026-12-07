/** biome-ignore-all lint/suspicious/noExplicitAny: required for testing */
import { toDocx } from "@m2d/core";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { describe, expect, it, vi } from "vitest";
import {
  createWasmSvgRasterizer,
  decodeBase64DataUrl,
  imageWasmPlugin,
  parseRasterDimensions,
  type ResvgWasmModule,
  wasmImagePlugin,
} from "./index";
import { fitImageDimensions } from "./raster-utils";

const SAMPLE_PNG_BASE64 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFklEQVQYV2NkYGD4z0AEYBxVSFUwCgAA/gIBBf4V2aAAAAAASUVORK5CYII=";

describe("raster-utils", () => {
  it("parses PNG dimensions from binary header", () => {
    const decoded = decodeBase64DataUrl(SAMPLE_PNG_BASE64);
    expect(decoded?.mimeType).toBe("png");
    if (!decoded) throw new Error("Expected decoded data URL");
    const dims = parseRasterDimensions(decoded.bytes);
    expect(dims).toEqual({ width: 10, height: 10 });
  });

  it("parses GIF and BMP dimensions from binary headers", () => {
    const gif = new Uint8Array([
      0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x20, 0x00, 0x10, 0x00,
    ]);
    expect(parseRasterDimensions(gif)).toEqual({ width: 32, height: 16 });

    const bmp = new Uint8Array(26);
    bmp[0] = 0x42;
    bmp[1] = 0x4d;
    const view = new DataView(bmp.buffer);
    view.setInt32(18, 120, true);
    view.setInt32(22, 64, true);
    expect(parseRasterDimensions(bmp)).toEqual({ width: 120, height: 64 });
  });

  it("parses JPEG SOF0 dimensions", () => {
    const jpg = new Uint8Array([
      0xff, 0xd8, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x40, 0x00, 0x80,
    ]);
    expect(parseRasterDimensions(jpg)).toEqual({ width: 128, height: 64 });
  });

  it("returns undefined for unrecognized or short buffers", () => {
    expect(parseRasterDimensions(new Uint8Array([1, 2, 3]))).toBeUndefined();
    expect(parseRasterDimensions(new Uint8Array(32))).toBeUndefined();
  });
});

describe("wasmImagePlugin", () => {
  const createMockResvg = (): ResvgWasmModule => {
    const initWasm = vi.fn(async () => {});
    class MockResvg {
      width: number;
      height: number;
      constructor(_svg: string, options?: { fitTo?: { value?: number } }) {
        const zoom = options?.fitTo?.value ?? 1;
        this.width = 240 * zoom;
        this.height = 120 * zoom;
      }
      render() {
        return {
          width: this.width,
          height: this.height,
          asPng: () => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]),
        };
      }
    }
    return { initWasm, Resvg: MockResvg as any };
  };

  it("exports imageWasmPlugin as alias", () => {
    expect(imageWasmPlugin).toBe(wasmImagePlugin);
  });

  it("rasterizes SVG via resvg-wasm and warns on foreignObject", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const resvg = createMockResvg();
    const rasterizer = createWasmSvgRasterizer({ resvg });

    const res1 = await rasterizer(
      "<svg><foreignObject><div>hi</div></foreignObject></svg>",
      { format: "png", scale: 2, quality: 0.9 },
    );
    const res2 = await rasterizer("<svg><rect/></svg>", {
      format: "png",
      scale: 2,
      quality: 0.9,
    });

    expect(res1.width).toBe(240);
    expect(res1.height).toBe(120);
    expect(res1.data.byteLength).toBe(8);
    expect(res2.data.byteLength).toBe(8);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    warnSpy.mockRestore();
  });

  it("compiles Markdown with base64 PNG and inline SVG into DOCX in headless mode", async () => {
    const resvg = createMockResvg();
    const mdast = unified()
      .use(remarkParse)
      .parse(`# WASM Images\n\n![Dot](${SAMPLE_PNG_BASE64})\n`);

    (mdast.children as any[]).push({
      type: "paragraph",
      children: [
        {
          type: "svg",
          value:
            '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="50"><rect/></svg>',
        },
      ],
    });

    const buffer = (await toDocx(mdast as any, {
      plugins: [
        wasmImagePlugin({
          resvg,
          cacheConfig: { cacheMode: "memory" },
        }),
      ],
      outputType: "uint8array",
    })) as Uint8Array;

    expect(buffer).toBeInstanceOf(Uint8Array);
    expect(buffer.byteLength).toBeGreaterThan(1000);
  });

  it("handles inline utf8 SVG data URLs and enforces maxW clamping and size hints in headless mode", async () => {
    const resvg = createMockResvg();
    const wideResvg: typeof resvg = {
      ...resvg,
      Resvg: class {
        width: number;
        height: number;
        constructor(_svg: string, options?: { fitTo?: { value?: number } }) {
          const zoom = options?.fitTo?.value ?? 1;
          this.width = 1600 * zoom;
          this.height = 400 * zoom;
        }
        render() {
          return {
            asPng: () => new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
            width: this.width,
            height: this.height,
            free: () => {},
          };
        }
        free() {}
      },
    };
    const svgDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="400"><rect/></svg>',
    )}`;
    const mdast = unified()
      .use(remarkParse)
      .parse(
        `![Wide SVG](${svgDataUrl})\n\n![Hinted|400x200](${SAMPLE_PNG_BASE64})\n`,
      );

    const plugin = wasmImagePlugin({
      resvg: wideResvg,
      maxW: 5,
      cacheConfig: { cacheMode: "memory" },
    });

    await plugin.preprocess?.(mdast as any, {});

    const svgImgNode = (mdast.children[0] as any).children[0];
    expect(svgImgNode.data.naturalTransformation).toEqual({
      width: 1600,
      height: 400,
    });
    expect(svgImgNode.data.transformation.width).toBeCloseTo(480, 1);
    expect(svgImgNode.data.transformation.height).toBeCloseTo(120, 1);

    const hintedNode = (mdast.children[1] as any).children[0];
    expect(hintedNode.data.transformation).toEqual({ width: 400, height: 200 });
  });

  it("handles base64 SVG data URLs, non-raster error modes, and raster-utils edge cases", async () => {
    expect(decodeBase64DataUrl("https://example.com/a.png")).toBeUndefined();
    expect(
      decodeBase64DataUrl("data:image/png;utf8,notbase64"),
    ).toBeUndefined();

    // fitImageDimensions clamping on maxH and single-axis size hints
    const tall = fitImageDimensions(
      { transformation: { width: 400, height: 800 } },
      { maxW: 6, maxH: 2, dpi: 96 },
    );
    expect(tall.transformation.height).toBeCloseTo(192, 1);
    expect(tall.transformation.width).toBeCloseTo(96, 1);

    const widthHinted = fitImageDimensions(
      {
        transformation: { width: 400, height: 200 },
        naturalTransformation: undefined as
          | { width: number; height: number }
          | undefined,
      },
      { maxW: 6, maxH: 6, dpi: 96 },
      { type: "image", alt: "photo|2in" },
    );
    expect(widthHinted.naturalTransformation).toEqual({
      width: 192,
      height: 96,
    });

    const heightHinted = fitImageDimensions(
      {
        transformation: { width: 400, height: 200 },
        naturalTransformation: undefined as
          | { width: number; height: number }
          | undefined,
      },
      { maxW: 6, maxH: 6, dpi: 96 },
      { type: "image", data: { height: 100 } },
    );
    expect(heightHinted.naturalTransformation).toEqual({
      width: 200,
      height: 100,
    });

    const resvg = createMockResvg();
    const b64Svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect/></svg>',
    ).toString("base64");
    const svgB64Url = `data:image/svg+xml;base64,${b64Svg}`;
    const mdast = unified()
      .use(remarkParse)
      .parse(
        `![B64 SVG](${svgB64Url})\n\n![Unsupported](data:image/tiff;base64,AAAA)\n`,
      );

    const plugin = wasmImagePlugin({
      resvg,
      errorMode: "warn",
      cacheConfig: { cacheMode: "memory" },
    });
    await plugin.preprocess?.(mdast as any, {});

    const b64Img = (mdast.children[0] as any).children[0];
    expect(b64Img.data.type).toBe("png");
    expect(b64Img.data.transformation.width).toBe(240);

    const errImg = (mdast.children[1] as any).children[0];
    expect(errImg.data.isError).toBe(true);
  });

  it("fetches remote raster images and handles non-OK fetch responses", async () => {
    const resvg = createMockResvg();
    const pngBytes = Buffer.from(
      SAMPLE_PNG_BASE64.split(",")[1] ?? "",
      "base64",
    );
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(pngBytes, {
          status: 200,
          headers: { "content-type": "image/png" },
        }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 404 }));

    try {
      const mdast = unified()
        .use(remarkParse)
        .parse(
          "![Remote OK](https://example.com/ok.png)\n\n![Remote 404](https://example.com/missing.png)\n",
        );

      const plugin = wasmImagePlugin({
        resvg,
        errorMode: "warn",
        cacheConfig: { cacheMode: "memory" },
      });
      await plugin.preprocess?.(mdast as any, {});

      const okImg = (mdast.children[0] as any).children[0];
      expect(okImg.data.type).toBe("png");
      expect(okImg.data.naturalTransformation).toEqual({
        width: 10,
        height: 10,
      });

      const missingImg = (mdast.children[1] as any).children[0];
      expect(missingImg.data.isError).toBe(true);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it("parses multi-segment JPEG dimensions and title size hints in raster-utils", () => {
    // JPEG with APP0 segment (0xFFE0) followed by SOF2 (0xFFC2)
    const jpegWithApp0 = new Uint8Array([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc2, 0x00, 0x0b,
      0x08, 0x00, 0x50, 0x00, 0xa0,
    ]);
    expect(parseRasterDimensions(jpegWithApp0)).toEqual({
      width: 160,
      height: 80,
    });

    const titleHinted = fitImageDimensions(
      {
        transformation: { width: 400, height: 200 },
        naturalTransformation: undefined as
          | { width: number; height: number }
          | undefined,
      },
      { maxW: 6, maxH: 6, dpi: 96 },
      { type: "image", title: "w=2in height=80px" },
    );
    expect(titleHinted.naturalTransformation).toEqual({
      width: 192,
      height: 80,
    });

    // JPEG with stray non-0xFF byte, stuffed 0xFF00, and RST0 (0xFFD0) before SOF0 (0xFFC0)
    const jpegWithPaddingAndRst = new Uint8Array([
      0xff, 0xd8, 0x00, 0xff, 0x00, 0xff, 0xd0, 0xff, 0xc0, 0x00, 0x0b, 0x08,
      0x00, 0x20, 0x00, 0x40,
    ]);
    expect(parseRasterDimensions(jpegWithPaddingAndRst)).toEqual({
      width: 64,
      height: 32,
    });
  });

  it("handles remote SVG fetch, malformed SVG data URL, unsupported raster, and browser delegation", async () => {
    const resvg = createMockResvg();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async (input) => {
        const url = String(input);
        if (url.endsWith("remote.svg")) {
          return new Response(
            '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="10"/></svg>',
            { status: 200, headers: { "content-type": "image/svg+xml" } },
          );
        }
        // WebP magic bytes: RIFF....WEBP
        const webpBytes = new Uint8Array([
          0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42,
          0x50,
        ]);
        return new Response(webpBytes, {
          status: 200,
          headers: { "content-type": "image/webp" },
        });
      });

    try {
      const mdast = {
        type: "root",
        children: [
          {
            type: "paragraph",
            children: [
              { type: "image", url: "https://example.com/remote.svg" },
            ],
          },
          {
            type: "paragraph",
            children: [
              {
                type: "image",
                url: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect/></svg>%E0%A4%A',
              },
            ],
          },
          {
            type: "paragraph",
            children: [
              { type: "image", url: "https://example.com/photo.webp" },
            ],
          },
        ],
      };

      const plugin = wasmImagePlugin({
        resvg,
        errorMode: "warn",
        cacheConfig: { cacheMode: "memory" },
      });
      await plugin.preprocess?.(mdast as any, {});

      const remoteSvgImg = (mdast.children[0] as any).children[0];
      expect(remoteSvgImg.data.type).toBe("png");

      const badPercentImg = (mdast.children[1] as any).children[0];
      expect(badPercentImg.data.type).toBe("png");

      const fallbackRasterImg = (mdast.children[2] as any).children[0];
      expect(fallbackRasterImg.data.type).toBe("png");

      // Cover browser delegation branch when globalThis.document is defined
      vi.stubGlobal("document", {});
      try {
        const browserPlugin = wasmImagePlugin({ resvg });
        expect(typeof browserPlugin.preprocess).toBe("function");
      } finally {
        vi.unstubAllGlobals();
      }
    } finally {
      fetchSpy.mockRestore();
    }
  });
});
