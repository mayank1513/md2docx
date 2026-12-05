# @m2d/patch <img src="https://raw.githubusercontent.com/mayank1513/mayank1513/main/popper.png" style="height: 40px"/>

<p className="flex gap-2">
  <a href="https://github.com/md2docx/md2docx/actions/workflows/ci.yml" rel="noopener noreferrer">
    <img alt="CI" src="https://github.com/md2docx/md2docx/actions/workflows/ci.yml/badge.svg" />
  </a>
  <a href="https://codecov.io/gh/md2docx/md2docx/tree/main/packages/@m2d/patch" rel="noopener noreferrer">
    <img alt="codecov" src="https://codecov.io/gh/md2docx/md2docx/graph/badge.svg?flag=@m2d/patch" />
  </a> 
  <a href="https://npmjs.com/package/@m2d/patch" rel="noopener noreferrer">
    <img alt="npm version" src="https://img.shields.io/npm/v/@m2d/patch" />
  </a>
  <a href="https://npmjs.com/package/@m2d/patch" rel="noopener noreferrer">
    <img alt="npm downloads" src="https://img.shields.io/npm/d18m/@m2d/patch" />
  </a>
  <a href="https://npmjs.com/package/@m2d/patch" rel="noopener noreferrer">
    <img alt="npm bundle size" src="https://img.shields.io/bundlephobia/minzip/@m2d/patch" />
  </a>
  <img alt="license" src="https://img.shields.io/npm/l/@m2d/patch" />
</p>

> `@m2d/patch`: AST-driven `.docx` template patching powered by `@m2d/core` and `docx` `patchDocument`.

---

## ✨ Why @m2d/patch?

- **AST-First & Zero Parser Overhead**: Accepts pre-parsed MDAST `Root` trees directly—no bundled Markdown parser.
- **Document & Inline Paragraph Patches**: Inject full block-level content (`PatchType.DOCUMENT`: headings, tables, lists, code, images) or inline runs (`PatchType.PARAGRAPH`: bold, italic, links, math) into `{{placeholder}}` slots.
- **Full `@m2d/*` Plugin Support**: Works seamlessly with `@m2d/table`, `@m2d/list`, `@m2d/math`, `@m2d/image`, `@m2d/mermaid`, and footnotes.
- **Native `docx` Pass-Through & Placeholder Detection**: Mix MDAST patches with native `docx` patches (`ImagePatch`, `TableRowsPatch`, `ChartDataPatch`) and scan templates with `detectPlaceholders`.

---

## 📦 Installation

```bash
$ pnpm add @m2d/patch docx
```

**_or_**

```bash
$ npm install @m2d/patch docx
```

**_or_**

```bash
$ yarn add @m2d/patch docx
```

---

## 🚀 Usage

```typescript
import { listPlugin } from "@m2d/list";
import { detectPlaceholders, patchDocx } from "@m2d/patch";
import { tablePlugin } from "@m2d/table";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

const parseMd = (md: string) =>
  unified().use(remarkParse).use(remarkGfm).parse(md);

// 1. Inspect placeholders in an existing .docx template
const placeholders = await detectPlaceholders({ data: templateBuffer });

// 2. Patch template with MDAST trees
const patched = await patchDocx({
  data: templateBuffer,
  outputType: "nodebuffer", // or "blob", "uint8array", "arraybuffer"
  sectionProps: {
    plugins: [tablePlugin(), listPlugin()],
  },
  patches: {
    // Inline paragraph replacement (preserves surrounding paragraph styles)
    company_name: {
      ast: parseMd("**Acme Corp**"),
      type: "paragraph",
    },
    // Block-level document replacement (default when passing a Root AST)
    report_body: parseMd(
      "# Summary\n\n| Metric | Value |\n|---|---|\n| ARR | $1.2M |",
    ),
  },
});
```

---

## License

This library is licensed under the MIT open-source license.

<hr />

<p align="center">with 💖 by <a href="https://mayankchaudhari.com" target="_blank">Mayank Kumar Chaudhari</a></p>
