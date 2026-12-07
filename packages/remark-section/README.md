# @m2d/remark-section <img src="https://raw.githubusercontent.com/mayank1513/mayank1513/main/popper.png" style="height: 40px"/>

<p className="flex gap-2">
  <a href="https://github.com/md2docx/md2docx/actions/workflows/ci.yml" rel="noopener noreferrer">
    <img alt="CI" src="https://github.com/md2docx/md2docx/actions/workflows/ci.yml/badge.svg" />
  </a>
  <a href="https://codecov.io/gh/md2docx/md2docx/tree/main/packages/@m2d/remark-section" rel="noopener noreferrer">
    <img alt="codecov" src="https://codecov.io/gh/md2docx/md2docx/graph/badge.svg?flag=@m2d/remark-section" />
  </a> 
  <a href="https://npmjs.com/package/@m2d/remark-section" rel="noopener noreferrer">
    <img alt="npm version" src="https://img.shields.io/npm/v/@m2d/remark-section" />
  </a>
  <a href="https://npmjs.com/package/@m2d/remark-section" rel="noopener noreferrer">
    <img alt="npm downloads" src="https://img.shields.io/npm/d18m/@m2d/remark-section" />
  </a>
  <a href="https://npmjs.com/package/@m2d/remark-section" rel="noopener noreferrer">
    <img alt="npm bundle size" src="https://img.shields.io/bundlephobia/minzip/@m2d/remark-section" />
  </a>
  <img alt="license" src="https://img.shields.io/npm/l/@m2d/remark-section" />
</p>

> `@m2d/remark-section` (alias `remark-layout`): Unified/Remark plugin to split MDAST trees into discrete DOCX `section` container nodes via `~~~section` or `~~~layout` fenced blocks.

---

## ✨ Why @m2d/remark-section?

- **Dual Fence Syntax (`section` & `layout`)**: Supports both `~~~section` / ` ```section ` and `~~~layout` / ` ```layout ` fenced blocks.
- **Simple YAML + JSON Support**: Parses simple YAML key-value pairs (zero external YAML deps) and JSON objects (ideal for nested margins and LLM-generated blocks), or accepts a custom `parser`.
- **Native `@m2d/core` Integration**: Emits `type: "section"` container nodes consumed directly by `toDocx` for per-section orientation, page size, margins, and headers/footers.

> **Note on YAML Support:** By default, `@m2d/remark-section` uses `@m2d/frontmatter`'s lightweight **simple YAML** parser (flat key-value pairs, numbers, booleans, quoted strings, and inline arrays). For nested structures without a custom `parser`, use **JSON** inside the fence (e.g. `{"orientation": "landscape", "margin": {"top": 720}}`) or pass `options.parser` (e.g. `YAML.parse`).

---

## 📦 Installation

```bash
$ pnpm add @m2d/remark-section
```

**_or_**

```bash
$ npm install @m2d/remark-section
```

**_or_**

```bash
$ yarn add @m2d/remark-section
```

---

## 🚀 Usage

```typescript
import { toDocx } from "@m2d/core";
import { remarkSection } from "@m2d/remark-section";
import remarkParse from "remark-parse";
import { unified } from "unified";

const markdown = `
# Portrait Introduction

Standard vertical page.

~~~layout
orientation: landscape
header: "Appendix — Wide Diagram"
footer: false
~~~

Wide tables or Mermaid diagrams go here.

~~~section
orientation: portrait
~~~

Back to portrait.
`;

const processor = unified().use(remarkParse).use(remarkSection);
const mdast = await processor.run(processor.parse(markdown));
const docxBlob = await toDocx(mdast);
```

---

## License

This library is licensed under the MIT open-source license.

<hr />

<p align="center">with 💖 by <a href="https://mayankchaudhari.com" target="_blank">Mayank Kumar Chaudhari</a></p>
