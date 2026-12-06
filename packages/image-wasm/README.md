# @m2d/image-wasm <img src="https://raw.githubusercontent.com/mayank1513/mayank1513/main/popper.png" style="height: 40px"/>

<p className="flex gap-2">
  <a href="https://github.com/md2docx/md2docx/actions/workflows/ci.yml" rel="noopener noreferrer">
    <img alt="CI" src="https://github.com/md2docx/md2docx/actions/workflows/ci.yml/badge.svg" />
  </a>
  <a href="https://codecov.io/gh/md2docx/md2docx/tree/main/packages/@m2d/image-wasm" rel="noopener noreferrer">
    <img alt="codecov" src="https://codecov.io/gh/md2docx/md2docx/graph/badge.svg?flag=@m2d/image-wasm" />
  </a> 
  <a href="https://npmjs.com/package/@m2d/image-wasm" rel="noopener noreferrer">
    <img alt="npm version" src="https://img.shields.io/npm/v/@m2d/image-wasm" />
  </a>
  <a href="https://npmjs.com/package/@m2d/image-wasm" rel="noopener noreferrer">
    <img alt="npm downloads" src="https://img.shields.io/npm/d18m/@m2d/image-wasm" />
  </a>
  <a href="https://npmjs.com/package/@m2d/image-wasm" rel="noopener noreferrer">
    <img alt="npm bundle size" src="https://img.shields.io/bundlephobia/minzip/@m2d/image-wasm" />
  </a>
  <img alt="license" src="https://img.shields.io/npm/l/@m2d/image-wasm" />
</p>

> Universal WebAssembly image and SVG rasterization plugin for `@m2d/core` powered by `@resvg/resvg-wasm`. Works across browsers, Edge Workers (Cloudflare, Vercel Edge, Deno), and Node.js without native `sharp` binaries or DOM Canvas.

---

## ✨ Features

- ⚡ **Deterministic Rust/WASM SVG Rasterization**: Converts raw SVGs and Mermaid diagrams to crisp PNGs via `@resvg/resvg-wasm`.
- 🌐 **Edge & Browser Compatible**: Runs in Cloudflare Workers, Vercel Edge, Deno, Node.js, and browsers. In headless runtimes without `document` or `createImageBitmap`, PNG/JPEG/GIF/BMP dimensions are parsed directly from binary headers.
- 💾 **Shared `@m2d/image` Pipeline**: Reuses `@m2d/image`'s caching, error policies (`"warn"`, `"silent"`, `"throw"`, `"placeholder"`), collapsible diagram fallbacks, and adaptive `layout` (`AutoLayoutOptions`).
- 🔤 **Custom Font Support**: Pass `fontBuffers` (`.ttf` / `.otf` / `.woff2`) for reliable `<text>` rendering inside WASM.

> 💡 **Using Node.js with native binaries?** Use [`@m2d/image-node`](https://www.npmjs.com/package/@m2d/image-node) (`sharp`) for native WebP/AVIF transcoding and local filesystem resolution.

---

## 📦 Installation

```bash
$ pnpm add @m2d/image-wasm @m2d/core docx @resvg/resvg-wasm
```

**_or_**

```bash
$ npm install @m2d/image-wasm @m2d/core docx @resvg/resvg-wasm
```

---

## 🚀 Quick Start

```typescript
import { toDocx } from "@m2d/core";
import { wasmImagePlugin } from "@m2d/image-wasm";
import { mermaidPlugin } from "@m2d/mermaid";
import remarkParse from "remark-parse";
import { unified } from "unified";

const markdown = `
# Edge-Compiled Report

\`\`\`mermaid
graph LR
  Markdown --> WASM --> DOCX
\`\`\`
`;

const mdast = unified().use(remarkParse).parse(markdown);

const docxBuffer = await toDocx(mdast, {
  plugins: [
    mermaidPlugin({
      // Required for resvg-wasm so Mermaid emits SVG <text> instead of HTML <foreignObject>
      mermaidConfig: { flowchart: { htmlLabels: false } },
    }),
    wasmImagePlugin({
      // Provide at least one font buffer in WASM/Edge runtimes for SVG <text> labels
      fontBuffers: [fontUint8Array],
    }),
  ],
  outputType: "uint8array",
});
```

---

## ⚙️ Plugin Options

`IImageWasmPluginOptions` extends `IImagePluginOptions` from `@m2d/image` with:

| Option              | Type              | Default     | Description                                                                                  |
| :------------------ | :---------------- | :---------- | :------------------------------------------------------------------------------------------- |
| `wasm`              | `unknown`         | CDN         | Optional `.wasm` binary, `WebAssembly.Module`, `Response`, or URL passed to `initWasm(...)`. |
| `skipInit`          | `boolean`         | `false`     | Skip calling `initWasm(...)` when the host initializes `@resvg/resvg-wasm` itself.           |
| `fontBuffers`       | `Uint8Array[]`    | `undefined` | Font buffers loaded into WASM for SVG `<text>` elements.                                     |
| `loadSystemFonts`   | `boolean`         | `false`     | Enable system font loading (Node.js only; keep `false` in browser/Edge WASM).                |
| `defaultFontFamily` | `string`          | `undefined` | Default font family fallback passed to `Resvg`.                                              |
| `resvgOptions`      | `object`          | `undefined` | Extra options forwarded to `new Resvg(svg, options)`.                                        |
| `resvg`             | `ResvgWasmModule` | `undefined` | Optional injected `@resvg/resvg-wasm` module (for custom builds or tests).                   |

---

## ⚠️ Important Notes for `resvg-wasm`

1. **Mermaid `htmlLabels: false`:** `resvg-wasm` ignores HTML `<foreignObject>` nodes. When using Mermaid flowcharts, set `mermaidConfig: { flowchart: { htmlLabels: false } }` (or `mermaidNodePlugin`).
2. **Font Buffers in WASM:** Browser/Edge WASM cannot read OS fonts; pass `fontBuffers` when rendering SVGs with `<text>` labels.
3. **Raster Formats in Headless Edge:** PNG, JPEG, GIF, and BMP work with zero DOM/WASM via binary header inspection. Formats unsupported by `docx` (e.g., WebP/AVIF) require a browser Canvas or `@m2d/image-node`.

---

## 📚 Documentation

- 📖 **[Overview & Architecture](./docs/overview.mdx)**
- 📜 **[API Reference](./docs/api.mdx)**

---

## License

This library is licensed under the MIT open-source license.

<hr />

<p align="center">with 💖 by <a href="https://mayankchaudhari.com" target="_blank">Mayank Kumar Chaudhari</a></p>
