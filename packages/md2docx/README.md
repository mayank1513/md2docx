# @m2d/md2docx <img src="https://raw.githubusercontent.com/mayank1513/mayank1513/main/popper.png" style="height: 40px"/>

<p className="flex gap-2">
  <a href="https://github.com/md2docx/md2docx/actions/workflows/ci.yml" rel="noopener noreferrer">
    <img alt="CI" src="https://github.com/md2docx/md2docx/actions/workflows/ci.yml/badge.svg" />
  </a>
  <a href="https://codecov.io/gh/md2docx/md2docx/tree/main/packages/@m2d/md2docx" rel="noopener noreferrer">
    <img alt="codecov" src="https://codecov.io/gh/md2docx/md2docx/graph/badge.svg?flag=@m2d/md2docx" />
  </a> 
  <a href="https://npmjs.com/package/@m2d/md2docx" rel="noopener noreferrer">
    <img alt="npm version" src="https://img.shields.io/npm/v/@m2d/md2docx" />
  </a>
  <a href="https://npmjs.com/package/@m2d/md2docx" rel="noopener noreferrer">
    <img alt="npm downloads" src="https://img.shields.io/npm/d18m/@m2d/md2docx" />
  </a>
  <a href="https://npmjs.com/package/@m2d/md2docx" rel="noopener noreferrer">
    <img alt="npm bundle size" src="https://img.shields.io/bundlephobia/minzip/@m2d/md2docx" />
  </a>
  <img alt="license" src="https://img.shields.io/npm/l/@m2d/md2docx" />
</p>

> **The simplest way to convert Markdown → DOCX (Word).**
> Batteries-included wrapper around all `@m2d/*` plugins and Unified — just **one import, one call**.

---

## ✨ Features

- ✅ Supports **GFM**, **HTML**, **tables**, **images**, **emoji**, **math (LaTeX)**, **Mermaid diagrams**, **frontmatter**, and more.
- ✅ Works in **Node.js & browser environments** (auto-skips unsupported plugins on server).
- ✅ Built on top of `@m2d/core` → produces real `.docx` files using `docx`.

---

## 📦 Installation

```bash
# with pnpm
pnpm add @m2d/md2docx
```

```bash
# or npm
npm install @m2d/md2docx
```

```bash
# or yarn
yarn add @m2d/md2docx
```

> **Peer Dependencies Note:** `@m2d/md2docx` includes [`@m2d/remark-docx`](https://www.npmjs.com/package/@m2d/remark-docx) and [`@m2d/mermaid`](https://www.npmjs.com/package/@m2d/mermaid), which declare [`mermaid`](https://www.npmjs.com/package/mermaid) as a `peerDependency` for independent upgrades. Install `mermaid` if your app renders Mermaid diagrams.

---

## 🚀 Quick Start

```ts
import { md2docx } from "@m2d/md2docx";
import { writeFileSync } from "node:fs";

const markdown = `
# Hello World 👋

- Supports **Markdown**
- Tables, math ($E = mc^2$), images, and more
`;

const docxBlob = await md2docx(markdown); // default outputType = 'blob'

// In Node: save to file
writeFileSync("output.docx", Buffer.from(await docxBlob.arrayBuffer()));
```

---

## 📖 API

```ts
md2docx(
  md: string,
  docxProps?: IDocxProps,
  defaultSectionProps?: ISectionProps,
  outputType?: OutputType, // "blob" | "buffer" | "base64" | "stream"
  pluginProps?: Mdast2DocxPluginProps,
): Promise<OutputTypeResult>;
```

| Param                 | Description                                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `md`                  | Markdown string input.                                                                                              |
| `docxProps`           | Passed directly to `@m2d/core` → pure `docx.Document` metadata (`title`, `creator`), `styles`, and `numbering`.     |
| `defaultSectionProps` | Defaults for sections — page size, margins, orientation, `headerAst` / `footerAst` (including `false` to suppress). |
| `outputType`          | `"blob"` (browser default) — or `"buffer"`, `"base64"`, `"stream"`.                                                 |
| `pluginProps`         | Optional config passed to specific `@m2d/*` plugins, plus custom `plugins` and `autoLayout`.                        |

---

## 🧩 Patching Existing `.docx` Templates

Use `patchDocx` (or `patch`) to inject Markdown strings, frontmatter metadata, or MDAST trees into `{{placeholders}}` inside a pre-designed `.docx` template:

```ts
import { patchDocx } from "@m2d/md2docx";

const patchedBlob = await patchDocx({
  data: templateBytes, // Blob | ArrayBuffer | Uint8Array | Buffer
  patches: {
    company_name: "**Acme Corp** :rocket:",
    report_body: "# Summary\n\n| Metric | Value |\n|---|---|\n| ARR | $1.2M |",
  },
  frontmatter: markdownWithFrontmatter, // optional: auto-fills matching placeholders
});
```

---

## 🧠 What’s Included Under the Hood

| Feature                   | Plugin                                             |
| ------------------------- | -------------------------------------------------- |
| Markdown parsing          | `remark-parse`, `remark-gfm`, `remark-frontmatter` |
| Math (inline & block)     | `remark-math`, `@m2d/math`                         |
| HTML inside Markdown      | `@m2d/html` _(client-only)_                        |
| Emoji support             | `@m2d/emoji`                                       |
| Tables                    | `@m2d/table`                                       |
| Lists + task lists        | `@m2d/list`                                        |
| Images (URL, base64, SVG) | `@m2d/image` _(client-only)_                       |
| Mermaid diagrams          | `@m2d/mermaid`                                     |

---

## License

This library is licensed under the MIT open-source license.

<hr />

<p align="center">with 💖 by <a href="https://mayankchaudhari.com" target="_blank">Mayank Kumar Chaudhari</a></p>
