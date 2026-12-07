# @m2d/core <img src="https://raw.githubusercontent.com/mayank1513/mayank1513/main/popper.png" style="height: 40px"/>

<p className="flex gap-2">
  <a href="https://github.com/md2docx/md2docx/actions/workflows/ci.yml" rel="noopener noreferrer">
    <img alt="CI" src="https://github.com/md2docx/md2docx/actions/workflows/ci.yml/badge.svg" />
  </a>
  <a href="https://codecov.io/gh/md2docx/md2docx/tree/main/packages/@m2d/core" rel="noopener noreferrer">
    <img alt="codecov" src="https://codecov.io/gh/md2docx/md2docx/graph/badge.svg?flag=@m2d/core" />
  </a> 
  <a href="https://npmjs.com/package/@m2d/core" rel="noopener noreferrer">
    <img alt="npm version" src="https://img.shields.io/npm/v/@m2d/core" />
  </a>
  <a href="https://npmjs.com/package/@m2d/core" rel="noopener noreferrer">
    <img alt="npm downloads" src="https://img.shields.io/npm/d18m/@m2d/core" />
  </a>
  <a href="https://npmjs.com/package/@m2d/core" rel="noopener noreferrer">
    <img alt="npm bundle size" src="https://img.shields.io/bundlephobia/minzip/@m2d/core" />
  </a>
  <img alt="license" src="https://img.shields.io/npm/l/@m2d/core" />
</p>

> @m2d/core: Core engine to convert extended MDAST to DOCX. Supports plugins for footnotes, images, lists, tables, and more. Designed for seamless Markdown-to-DOCX conversion.

---

## ✨ Features

- ⚡ **Lightweight & Fast**: Direct conversion from Markdown Abstract Syntax Trees (MDAST) into native OpenXML Word structures.
- 🌐 **Dual-Runtime Compatibility**: Runs 100% in-browser (`Blob`, zero server required) and on server runtimes (`Buffer`, `Uint8Array` in Node.js, Next.js, Cloudflare Workers).
- 📑 **Section & Layout Control**: Multi-section documents with individual page sizes, orientation (Portrait/Landscape), margins, headers, and footers.
- 🔌 **Extensible Plugin Pipeline**: Rich lifecycle hooks (`preprocess`, `inline`, `block`, `postprocess`) for images, diagrams, math equations, and HTML.
- 🛡️ **Defensive & Resilient**: Built-in warning deduplication (`warnOnce`), safe error fallbacks, and non-mutating option handling.
- 💾 **Persistent Caching Engine**: Multi-tiered cache (`@m2d/cache`) using IndexedDB and in-memory caches with timestamped TTL and lock-free concurrency.

---

## 📦 Installation

```bash
$ pnpm add @m2d/core docx
```

**_or_**

```bash
$ npm install @m2d/core docx
```

**_or_**

```bash
$ yarn add @m2d/core docx
```

---

## 🚀 Quick Start

Convert a Markdown string to a Word `.docx` file in just a few lines:

```typescript
import { toDocx } from "@m2d/core";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import { unified } from "unified";

// 1. Parse Markdown into an MDAST tree
const markdown = "# Project Overview\n\nGenerated with **@m2d/core**.";
const mdast = unified().use(remarkParse).use(remarkGfm).parse(markdown);

// 2. Convert MDAST to a DOCX Blob (or 'buffer' on server)
const docxBlob = await toDocx(mdast, {
  docxProps: {
    title: "Project Overview",
    creator: "md2docx",
  },
});

// 3. In the browser, trigger download or save
const url = URL.createObjectURL(docxBlob as Blob);
const a = document.createElement("a");
a.href = url;
a.download = "document.docx";
a.click();
```

---

## 🔌 Official Plugins Ecosystem

`@m2d/core` stays lean by delegating domain-specific nodes to modular plugins. Install only what you need:

| Plugin             | Package                                                                    | Environment      | Purpose                                                                          |
| :----------------- | :------------------------------------------------------------------------- | :--------------- | :------------------------------------------------------------------------------- |
| **HTML**           | [`@m2d/html`](https://www.npmjs.com/package/@m2d/html)                     | Browser / Node   | Parses inline HTML styling, `<kbd>`, `<mark>`, badges, and embeds                |
| **Image**          | [`@m2d/image`](https://www.npmjs.com/package/@m2d/image)                   | Browser          | In-browser canvas rasterization for SVGs, URLs, and Base64 images                |
| **Image (Node)**   | [`@m2d/image-node`](https://www.npmjs.com/package/@m2d/image-node)         | Server (Node.js) | Server-side image and SVG rasterization via `sharp`                              |
| **Mermaid**        | [`@m2d/mermaid`](https://www.npmjs.com/package/@m2d/mermaid)               | Browser          | Renders client-side Mermaid diagrams into SVG/PNG with auto-fixer                |
| **Mermaid (Node)** | [`@m2d/mermaid-node`](https://www.npmjs.com/package/@m2d/mermaid-node)     | Server (Node.js) | Server-side DOM-less Mermaid diagrams via `beautiful-mermaid`                    |
| **Math**           | [`@m2d/math`](https://www.npmjs.com/package/@m2d/math)                     | Browser / Node   | Compiles LaTeX math formulas into native Word `<m:oMath>` equations              |
| **Table**          | [`@m2d/table`](https://www.npmjs.com/package/@m2d/table)                   | Browser / Node   | Renders GFM tables with column alignments, borders, and header fills             |
| **List**           | [`@m2d/list`](https://www.npmjs.com/package/@m2d/list)                     | Browser / Node   | Formats ordered, unordered, and nested hierarchical lists                        |
| **Section**        | [`@m2d/remark-section`](https://www.npmjs.com/package/@m2d/remark-section) | Browser / Node   | Splits Markdown into `type: "section"` layout nodes (`~~~section` / `~~~layout`) |
| **MDAST Types**    | [`@m2d/mdast`](https://www.npmjs.com/package/@m2d/mdast)                   | Browser / Node   | TypeScript types for extended MDAST AST nodes                                    |

### Using Plugins

```typescript
import { toDocx } from "@m2d/core";
import { tablePlugin } from "@m2d/table";
import { imagePlugin } from "@m2d/image";

const docxBlob = await toDocx(mdast, {
  plugins: [tablePlugin(), imagePlugin()],
});
```

---

## 📜 API Reference

### `toDocx(astInput, options?)`

```typescript
function toDocx(
  astInput: Root,
  options?: ToDocxOptions,
): Promise<Blob | Buffer | ArrayBuffer | Uint8Array>;
```

#### Parameters

- **`astInput`**: A single MDAST `Root` node (which may contain `type: "section"` [`SectionNode`] container children for multi-section layouts).
  > **Migrating from v1**: Passing `{ ast: Root, props?: ISectionProps }[]` directly to `toDocx` has been removed. Use `@m2d/remark-section` (`~~~section` / `~~~layout`) or `mergeSections` from `@m2d/core/utils` to build a single multi-section `Root`.
- **`options`** _(optional, `ToDocxOptions`)_:
  - **`plugins`** _(`IPlugin[]`)_: Array of conversion plugins applied across the document.
  - **`docxProps`** _(`IDocxProps`)_: Pure `docx.Document` options (`title`, `creator`, `description`, `subject`, `keywords`, `styles`, `numbering`, etc.).
  - **`sectionProps`** _(`ISectionProps`)_: Base layout and conversion configuration applied to sections (overridden by `SectionNode.data`):
    - `useTitle` _(boolean, default: `true`)_: Maps top-level `# Heading` to Word's `Title` style and demotes nested headings proportionally.
    - `trimInnerSpaces` _(boolean, default: `true`)_: Normalizes repeated whitespace in text runs.
    - `headerAst` / `footerAst` _(`HeaderAst` | `FooterAst`)_: Pre-parsed MDAST `Root`, per-page `{ default?, first?, even? }` object, or `false`. **Note:** In Word (`.docx`), sections inherit headers and footers from the previous section when omitted; to suppress a header or footer for a specific section, you **must** explicitly pass `false`.
    - Plus standard `docx` `ISectionOptions` (margins, paper size, orientation, headers, footers).
  - **`autoLayout`** _(`AutoLayoutOptions`)_: Opt-in adaptive layout configuration (`enabled`, `autoScaleFont`, `autoRotate`, `autoResize`, `headerAst`/`footerAst`, `computeSectionProps`) shared across plugins.
  - **`outputType`** _(default: `'blob'`)_: Target binary format (`"blob"`, `"buffer"`, `"arraybuffer"`, `"uint8array"`, etc.).

---

## 📑 Multi-Section Documents & Definitions Scope

`@m2d/core` natively compiles single-AST multi-section Word documents where `Root.children` contains `type: "section"` (`SectionNode`) containers — either authored in Markdown via `@m2d/remark-section` (`~~~section` / `~~~layout`) or assembled programmatically with `mergeSections` (`toMultiSectionAst`) from `@m2d/core/utils`:

> **Migrating from v1**: Passing an array of multiple AST inputs (`{ ast: Root, props?: ISectionProps }[]`) directly to `toDocx` has been removed. Wrap existing section arrays with `mergeSections([...])` from `@m2d/core/utils`.

```typescript
import { toDocx } from "@m2d/core";
import { mergeSections } from "@m2d/core/utils";
import { PageOrientation } from "docx";
import { tablePlugin } from "@m2d/table";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";

const parser = unified().use(remarkParse).use(remarkGfm);

// 1. Chapter 1: Standard Portrait Executive Summary
const chapter1Ast = parser.parse(`
# Executive Summary
Cross-section reference link to [Technical Architecture][arch-ref].
Footnote reference in chapter 1[^fn1].

[^fn1]: Executive overview footnote.
`);

// 2. Chapter 2: Landscape Data Matrix (Wide Table)
const chapter2Ast = parser.parse(`
# Benchmark Data Matrix
| Metric | Throughput | Latency | Status |
| :--- | :---: | :---: | :--- |
| Core Pipeline | 14,200 ops/s | 1.2 ms | Verified |

Footnote reference in chapter 2[^fn2].

[^fn2]: Benchmark performance telemetry.
`);

// 3. Chapter 3: Appendix with Shared Reference Definitions
const chapter3Ast = parser.parse(`
# Appendix & Reference Index
Additional notes and global resources.

[arch-ref]: https://md2docx.com/docs/architecture "Technical Architecture Reference"
`);

// 4. Merge into a single unified Root with SectionNode children
const unifiedAst = mergeSections([
  {
    ast: chapter1Ast,
    props: {
      properties: {
        page: { size: { orientation: PageOrientation.PORTRAIT } },
      },
    },
  },
  {
    ast: chapter2Ast,
    props: {
      headerAst: false, // suppress inherited header on landscape appendix
      properties: {
        page: { size: { orientation: PageOrientation.LANDSCAPE } },
      },
    },
  },
  {
    ast: chapter3Ast,
    props: {
      properties: {
        page: { size: { orientation: PageOrientation.PORTRAIT } },
      },
    },
  },
]);

// 5. Compile into a single unified Word document
const docxBlob = await toDocx(unifiedAst, {
  docxProps: { title: "System Evaluation" },
  plugins: [tablePlugin()],
});
```

### Definitions, Footnotes & Merging Independent Documents

1. **Single-AST Document Scope**: Within a single `Root` (including `SectionNode`s), link definitions (`[ref]: url`) and footnotes (`[^fn]: note`) resolve across the entire document per CommonMark/GFM rules, with case-insensitive identifier matching.
2. **Independent Documents via `toSections`**: If you need to combine separate Markdown documents with isolated `[ref]` definitions, call `toSections(doc, options, footnotes)` from `@m2d/core/section` for each document using a shared `footnotes = {}` map — `toSections` returns `IPropertiesOptions` (`{ ...docProps, footnotes, sections }`) ready for `new Document(...)`, and footnote IDs automatically increment from `Object.keys(footnotes).length` so they never collide.
3. **Defensive Reference Handling**: Dangling footnote references (`[^missing]`) and undefined reference links (`[missing][undef]`) render cleanly as text without throwing unhandled runtime exceptions.

---

## 📚 Deep Dive Guides & Architecture

Explore our dedicated documentation guides for advanced configurations and internal know-how:

- ⚡ **[Caching Architecture Guide](./docs/caching.mdx)**: Multi-tiered cache design, why TTL avoids write-amplification, lock-free IndexedDB concurrency, and `shouldCache` validation.
- 🔌 **[Plugin Authoring Guide](./docs/plugin-authoring.mdx)**: How to create custom plugins, hook into `preprocess`, `block`, `inline`, and `postprocess` lifecycles, and handle errors.
- 📑 **[Sections & Layout Guide](./docs/sections-and-layout.mdx)**: Crafting multi-section documents, landscape pages, adaptive `autoLayout`, custom margins, and heading hierarchy.
- 🚀 **[v2 Migration Guide](./docs/migration-v2.mdx)**: Step-by-step upgrade guide from `v1` (`ToDocxOptions`, `SectionNode`, `@m2d/cache`, `peerDependencies`, and `IPlugin` hooks).

---

## License

This library is licensed under the MIT open-source license.

<hr />

<p align="center">with 💖 by <a href="https://mayankchaudhari.com" target="_blank">Mayank Kumar Chaudhari</a></p>
