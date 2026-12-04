# @m2d/tiptap

## 0.3.1

### Patch Changes

- Updated dependencies []:
  - @m2d/md2docx@0.2.1

## 0.3.0

### Minor Changes

- [`56c5a33`](https://github.com/md2docx/md2docx/commit/56c5a335acffe4696ba19f9f48d20829772b5350) Thanks [@mayank1513](https://github.com/mayank1513)! - - `mdast2docx`: Re-export `@m2d/code` syntax highlighting plugin from `mdast2docx/plugins`
  - `@m2d/tiptap`: Support syntax-highlighted code blocks in DOCX exports via updated `@m2d/md2docx`

### Patch Changes

- Updated dependencies [[`6effeb9`](https://github.com/md2docx/md2docx/commit/6effeb979bcd0c459963e61917b86ef4c16157f7)]:
  - @m2d/md2docx@0.2.0

## 0.2.1

### Patch Changes

- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0)]:
  - @m2d/core@1.10.0
  - @m2d/md2docx@0.1.4

## 0.2.0

### Minor Changes

- [`4772ff7`](https://github.com/md2docx/md2docx/commit/4772ff79116aa815cb43c739f995ff9f565406f4) Thanks [@mayank1513](https://github.com/mayank1513)! - - Add automated YAML/TOML frontmatter delimiter preservation and recovery to `DocxExtension`
  - Configure `DocxExtension` at `priority: 1000` to intercept and isolate frontmatter before ProseMirror or Markdown parsers
  - Split and preserve frontmatter during editor initialization (`onBeforeCreate`) and via `setDocxContent`
  - Add `repairFrontmatter` and `splitFrontmatter` utilities to recover unclosed frontmatter
  - Add `getDocxMarkdown`, `getFrontmatter`, and `setFrontmatter` commands and helpers
  - Automatically reattach preserved frontmatter during DOCX generation (`getDocxBlob`, `downloadDocx`)

### Patch Changes

- Updated dependencies []:
  - @m2d/md2docx@0.1.3

## 0.1.0

### Minor Changes

- [`8ff8579`](https://github.com/md2docx/md2docx/commit/8ff857969fa9ab98e5f1bf2e5c7f6a62a5938058) Thanks [@mayank1513](https://github.com/mayank1513)! - - Implement `@m2d/tiptap` Tiptap extension to export rich-text editor content directly to Word (`.docx`) documents on client and server.
  - Add `editor.commands.getDocxBlob()` and `editor.commands.downloadDocx()` commands.

### Patch Changes

- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0
  - @m2d/md2docx@0.1.2
