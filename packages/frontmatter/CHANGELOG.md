# @m2d/frontmatter

## 2.0.7

### Patch Changes

- [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42) Thanks [@mayank1513](https://github.com/mayank1513)! - Modularize `@m2d/core` section compilation, add configurable `thematicBreak` options, and fix frontmatter escape decoding:
  
  - `@m2d/core`:
    - Split `section.ts` into `block.ts`, `header-footer.ts`, `inline.ts`, `section.ts`, and `types.ts`.
    - Add `ThematicBreakConfig` (`"hr" | "pageBreak" | "sectionBreak"` plus paragraph/section overrides), `DEFAULT_HR_BORDER`, and `resolveThematicBreakConfig`.
    - Normalize `toSections` options with `DEFAULT_TO_DOCX_OPTIONS`, simplify `HeaderFooterStyleOptions`, remove `ExtendedRootContent`, and align heading `keepNext` and section inheritance.
  - `@m2d/frontmatter`: Decode `\t`, `\n`, and `\r` escape sequences in double-quoted YAML/TOML scalar strings.
- Updated dependencies [[`03ea1a1`](https://github.com/md2docx/md2docx/commit/03ea1a15ee1cded80430eefe0af0d5dd27c4cb02), [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303)]:
  - @m2d/core@2.5.0

## 2.0.6

### Patch Changes

- Updated dependencies []:
  - @m2d/core@2.4.1

## 2.0.5

### Patch Changes

- [#39](https://github.com/md2docx/md2docx/pull/39) [`cb68a74`](https://github.com/md2docx/md2docx/commit/cb68a74ef0b1fa410be136f20e6aa568c86dacd2) Thanks [@mayank1513](https://github.com/mayank1513)! - - Fix `@m2d/frontmatter` `extractFrontmatterNode` and `frontmatterPlugin` to locate and inject `coverPage` and `infoBox` nodes when frontmatter is nested inside a leading `section` node from `@m2d/remark-section`.
  - Lower `@m2d/image` default `maxW` from `6.3` to `6.2` inches to avoid A4 portrait overflow and run `expandInLandscape` unconditionally for landscape sections.
- Updated dependencies [[`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`942d60c`](https://github.com/md2docx/md2docx/commit/942d60c72dcc05aa7bfa8ac86b6fbc42a515f1d5), [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be)]:
  - @m2d/core@2.4.0

## 2.0.4

### Patch Changes

- Updated dependencies [[`49a38d9`](https://github.com/md2docx/md2docx/commit/49a38d99fce161e5a6d1b5b2fc320a719aeeadaa)]:
  - @m2d/core@2.3.1

## 2.0.3

### Patch Changes

- Updated dependencies [[`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d)]:
  - @m2d/core@2.3.0

## 2.0.2

### Patch Changes

- Updated dependencies [[`367f37d`](https://github.com/md2docx/md2docx/commit/367f37d9d807f7ef0742f230076abb739345f1f7)]:
  - @m2d/core@2.2.0

## 2.0.1

### Patch Changes

- Updated dependencies [[`7ba8b42`](https://github.com/md2docx/md2docx/commit/7ba8b4230035519233c6644e6ccdd69368886ea9)]:
  - @m2d/core@2.1.0

## 2.0.0

### Major Changes

- [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4) Thanks [@mayank1513](https://github.com/mayank1513)! - **Breaking Change (v2):** Align ecosystem wrapper, CLI, plugin, and utility packages with `@m2d/core` v2 (`IPlugin` signatures without `docx` first argument) and `docx@^9.15.3`.

### Patch Changes

- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0

## 1.0.0

### Major Changes

- [#25](https://github.com/md2docx/md2docx/pull/25) [`2d33aa4`](https://github.com/md2docx/md2docx/commit/2d33aa4570638ec573597e4110b5832c1670a069) Thanks [@mayank1513](https://github.com/mayank1513)! - **BREAKING CHANGE:** Fix `frontmatterPlugin` signature by removing the unused `_docx` first parameter.

  We apologize for the design mistake in earlier versions where `_docx` was accepted as a dummy first parameter `frontmatterPlugin(_docx, options)`.

  `frontmatterPlugin` now directly accepts options as its first argument: `frontmatterPlugin(options?: FrontmatterPluginOptions)`.

  ### Migration Guide

  Before:

  ```ts
  frontmatterPlugin(undefined, { coverPage: true });
  ```

  After:

  ```ts
  frontmatterPlugin({ coverPage: true });
  ```

## 0.1.1

### Patch Changes

- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0)]:
  - @m2d/core@1.10.0

## 0.1.0

### Minor Changes

- [`696b379`](https://github.com/md2docx/md2docx/commit/696b3791a4dd9fc21ae6cb9ba1d40d18f0a0a7c7) Thanks [@mayank1513](https://github.com/mayank1513)! - - Add automated Cover Page generation via `coverPage: true | CoverPageOptions` with title, subtitle, divider, metadata lines, and page break.
  - Add automated Metadata Info-Box callout / table banner via `infoBox: true | InfoBoxOptions`.
  - Export `CoverPageOptions` and `InfoBoxOptions` interfaces.

- [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0) Thanks [@mayank1513](https://github.com/mayank1513)! - - Add native front-matter metadata extraction to map Markdown YAML/TOML metadata directly to Word document properties (`title`, `creator`, `description`, `subject`, `keywords`).
  - Add dedicated zero-dependency `@m2d/frontmatter` plugin with quote-aware YAML and basic TOML parsing, prototype safety, and pluggable parser hooks.
  - Wire `@m2d/frontmatter` into `@m2d/remark-docx`, `@m2d/remark-docx-node`, and `mdast2docx/plugins`.
  - Deprecate `IPlugin.root`: Use `IPlugin.preprocess(tree, definitions, docxProps)` instead to inspect the AST and configure document-level properties.

### Patch Changes

- [`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8) Thanks [@mayank1513](https://github.com/mayank1513)! - - Share `DOCX_METADATA_MAP` between `@m2d/core` and `@m2d/frontmatter`.
  - Unify wrapper rendering in `@m2d/react-markdown` via `renderWithWrapper`.
  - Eliminate duplicate command options resolution in `@m2d/tiptap`.
- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0
