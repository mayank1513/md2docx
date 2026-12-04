# @m2d/emoji <img src="https://raw.githubusercontent.com/mayank1513/mayank1513/main/popper.png" style="height: 40px"/>

<p className="flex gap-2">
  <a href="https://github.com/md2docx/md2docx/actions/workflows/ci.yml" rel="noopener noreferrer">
    <img alt="CI" src="https://github.com/md2docx/md2docx/actions/workflows/ci.yml/badge.svg" />
  </a>
  <a href="https://codecov.io/gh/md2docx/md2docx/tree/main/packages/emoji" rel="noopener noreferrer">
    <img alt="codecov" src="https://codecov.io/gh/md2docx/md2docx/graph/badge.svg?flag=@m2d/emoji" />
  </a>
  <a href="https://npmjs.com/package/@m2d/emoji" rel="noopener noreferrer">
    <img alt="npm version" src="https://img.shields.io/npm/v/@m2d/emoji" />
  </a>
  <a href="https://npmjs.com/package/@m2d/emoji" rel="noopener noreferrer">
    <img alt="npm downloads" src="https://img.shields.io/npm/d18m/@m2d/emoji" />
  </a>
  <a href="https://npmjs.com/package/@m2d/emoji" rel="noopener noreferrer">
    <img alt="npm bundle size" src="https://img.shields.io/bundlephobia/minzip/@m2d/emoji" />
  </a>
  <img alt="license" src="https://img.shields.io/npm/l/@m2d/emoji" />
</p>

> @m2d/emoji: Emoji shortcode support for `md2docx` (`@m2d/core`). Transforms `:shortcode:` tokens (such as `:smile:`, `:rocket:`, and `:tada:`) into Unicode emojis during MDAST-to-DOCX conversion.

---

## ✨ Why @m2d/emoji?

- 🚀 **GitHub-Style Shortcode Support**: Converts standard `:shortcode:` syntax into Unicode emojis using a built-in lookup table.
- 🎨 **Extensible & Overridable**: Pass custom `emojis` mappings to add domain-specific shortcodes or override defaults.
- 🛡️ **Safe In-Place AST Transform**: Only targets MDAST `text` nodes, leaving inline code and unrecognized shortcodes untouched.
- ⚡ **Zero-Config Integration**: Works seamlessly in browser, Node.js, and edge runtimes alongside `@m2d/core`.

---

## 📦 Installation

```bash
$ pnpm add @m2d/emoji @m2d/core docx
```

**_or_**

```bash
$ npm install @m2d/emoji @m2d/core docx
```

**_or_**

```bash
$ yarn add @m2d/emoji @m2d/core docx
```

---

## 🚀 Quick Start

```typescript
import { toDocx } from "@m2d/core";
import { emojiPlugin } from "@m2d/emoji";
import remarkParse from "remark-parse";
import { unified } from "unified";

const markdown = `
# Release Notes :rocket:

Shipped with zero-server AST compilation :tada: :sparkles:
`;

const mdast = unified().use(remarkParse).parse(markdown);

const docxBlob = await toDocx(mdast, {}, { plugins: [emojiPlugin()] });
```

### Custom Emoji Shortcodes

```typescript
const plugin = emojiPlugin({
  emojis: {
    custom_badge: "🏅",
    rocket: "🛸", // Override an existing shortcode
  },
});
```

---

## 🧠 How It Works

During `@m2d/core` inline node traversal, `emojiPlugin` scans MDAST `text` nodes for `:[a-z0-9_+-]+:` patterns and replaces recognized shortcodes with their corresponding Unicode characters from the consolidated emoji table. Unrecognized shortcodes remain unchanged.

---

## License

This library is licensed under the MIT open-source license.

<hr />

<p align="center">with 💖 by <a href="https://mayankchaudhari.com" target="_blank">Mayank Kumar Chaudhari</a></p>
