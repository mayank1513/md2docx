# @m2d/html-node

## 2.0.0

### Major Changes

- [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4) Thanks [@mayank1513](https://github.com/mayank1513)! - **Breaking Change (v2):** Align ecosystem wrapper, CLI, plugin, and utility packages with `@m2d/core` v2 (`IPlugin` signatures without `docx` first argument) and `docx@^9.15.3`.

### Patch Changes

- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0
  - @m2d/html@2.0.0

## 0.2.1

### Patch Changes

- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0)]:
  - @m2d/core@1.10.0
  - @m2d/html@1.3.1

## 0.2.0

### Minor Changes

- [`657e9e3`](https://github.com/md2docx/md2docx/commit/657e9e319a2dcd72abb35ed99ec8e539ff93372f) Thanks [@mayank1513](https://github.com/mayank1513)! - - Support HTML `<style>` blocks in Markdown and HTML fragments, extracting CSS rules and stripping raw style elements from document flow
  - Cascade CSS rules across document AST nodes: `table`, `th`, `td`, `tr`, `h1`–`h6`, `p`, `blockquote`, `code`, `hr`, and lists
  - Support `background-color` extraction into docx shading fills and cell margins/padding
  - Full compatibility across browser DOM and server-side LinkeDOM (`@m2d/html-node`)
  - Deduplicate four-sided border mapping and rule style merging logic

### Patch Changes

- Updated dependencies [[`657e9e3`](https://github.com/md2docx/md2docx/commit/657e9e319a2dcd72abb35ed99ec8e539ff93372f)]:
  - @m2d/html@1.3.0

## 0.1.1

### Patch Changes

- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0
  - @m2d/html@1.2.1

## 0.1.0

### Minor Changes

- [`692eb67`](https://github.com/md2docx/md2docx/commit/692eb67792c9af1b2e86c25e4df73ba04b8b5ab7) Thanks [@mayank1513](https://github.com/mayank1513)! - Implement `@m2d/html-node` with linkedom for server-side HTML-in-Markdown conversion, extract `createHtmlPlugin` in `@m2d/html`, and wire `nodeHtmlPlugin` into `@m2d/remark-docx-node`.

### Patch Changes

- Updated dependencies [[`692eb67`](https://github.com/md2docx/md2docx/commit/692eb67792c9af1b2e86c25e4df73ba04b8b5ab7)]:
  - @m2d/html@1.2.0
