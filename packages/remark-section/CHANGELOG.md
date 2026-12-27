# @m2d/remark-section

## 2.3.0

### Minor Changes

- [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `preferFrontmatter` option and default section support from frontmatter and `default` directives:
  
  - `@m2d/core`: Add `preferFrontmatter?: boolean` to `ToDocxOptions` and merge `root.data.defaultSectionProps` into `sectionProps` in `toSections`.
  - `@m2d/remark-section`: Extract leading YAML/TOML frontmatter section properties into `tree.data.defaultSectionProps` and add `default` keyword support (`~~~section default`, `<!-- section default: ... -->`, `default: true`) without emitting an empty leading section.
  - `@m2d/remark-docx` & `@m2d/remark-docx-node`: Add `preferFrontmatter?: boolean` to plugin options so frontmatter metadata and headers/footers can override caller `docxProps` / `sectionProps`.
  - `@m2d/cli`: Add `--prefer-frontmatter` CLI flag and `ToDocxFileOptions.preferFrontmatter`.

### Patch Changes

- Updated dependencies [[`03ea1a1`](https://github.com/md2docx/md2docx/commit/03ea1a15ee1cded80430eefe0af0d5dd27c4cb02), [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303)]:
  - @m2d/core@2.5.0
  - @m2d/frontmatter@2.0.7

## 2.2.1

### Patch Changes

- Updated dependencies []:
  - @m2d/core@2.4.1
  - @m2d/frontmatter@2.0.6

## 2.2.0

### Minor Changes

- [#41](https://github.com/md2docx/md2docx/pull/41) [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be) Thanks [@mayank1513](https://github.com/mayank1513)! - Audit and upgrade `@m2d/*` packages with ergonomics inspired by `inokawa/remark-docx`:
  
  - Add `@m2d/code-to-image` generic `codeToImagePlugin` with fallthrough on `null`/`undefined`.
  - Add `@m2d/mermaid-pele` isomorphic zero-DOM Mermaid plugin (33 diagram types) and default `@m2d/remark-docx` and `@m2d/remark-docx-node` to it.
  - Standardize default `outputType` to `"uint8array"` across `@m2d/core`, `mdast2docx`, `@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/patch`, and `@m2d/md2docx`.
  - Add `thematicBreak` modes (`"hr" | "pageBreak" | "sectionBreak"`), `<!-- pagebreak -->`, `rtl`/`direction`/`columns`, native `toc`, `github-slugger` bookmarks, and `onWarn` / `VFile` (`file.extname`, `file.dirname`, `file.messages`) integration.
  - Extend `@m2d/remark-section` with HTML comment directives (`<!-- section: ... -->`).
  - Add `visitAst` and `parseCodeFenceMeta` in `@m2d/mdast`, and align `maxWidth`, `maxHeight`, `fallbackMode`, `layout`, and fence metadata overrides across `@m2d/mermaid`, `@m2d/mermaid-pele`, and `@m2d/mermaid-node`.
  - Fix `autoRotate` section breaks (`NEXT_PAGE`), nested blockquote table rendering, nested HTML table bottom borders (`@m2d/table` + `@m2d/html` `px` border scaling), and per-node `fallbackMode` in `@m2d/image`.

### Patch Changes

- Updated dependencies [[`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`cb68a74`](https://github.com/md2docx/md2docx/commit/cb68a74ef0b1fa410be136f20e6aa568c86dacd2), [`942d60c`](https://github.com/md2docx/md2docx/commit/942d60c72dcc05aa7bfa8ac86b6fbc42a515f1d5), [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be)]:
  - @m2d/core@2.4.0
  - @m2d/frontmatter@2.0.5

## 2.1.3

### Patch Changes

- Updated dependencies [[`49a38d9`](https://github.com/md2docx/md2docx/commit/49a38d99fce161e5a6d1b5b2fc320a719aeeadaa)]:
  - @m2d/core@2.3.1
  - @m2d/frontmatter@2.0.4

## 2.1.2

### Patch Changes

- Updated dependencies [[`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d)]:
  - @m2d/core@2.3.0
  - @m2d/frontmatter@2.0.3

## 2.1.1

### Patch Changes

- Updated dependencies [[`367f37d`](https://github.com/md2docx/md2docx/commit/367f37d9d807f7ef0742f230076abb739345f1f7)]:
  - @m2d/core@2.2.0
  - @m2d/frontmatter@2.0.2

## 2.1.0

### Minor Changes

- [`60950ee`](https://github.com/md2docx/md2docx/commit/60950ee10d3a8f3ed512bdb12e91edf1863e4ad2) Thanks [@mayank1513](https://github.com/mayank1513)! - Add explicit `end` (`~~~section end` / `end: true`) and `reset` (`~~~section reset` / `reset: true`) syntax to revert to default section properties and break Word header/footer inheritance.

### Patch Changes

- Updated dependencies [[`7ba8b42`](https://github.com/md2docx/md2docx/commit/7ba8b4230035519233c6644e6ccdd69368886ea9)]:
  - @m2d/core@2.1.0
  - @m2d/frontmatter@2.0.1

## 2.0.0

### Major Changes

- [#30](https://github.com/md2docx/md2docx/pull/30) [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3) Thanks [@mayank1513](https://github.com/mayank1513)! - **Section-Native Multi-Section Compilation & Document-Level Plugins**
  - **`@m2d/mdast`**: Added `SectionNode` (`type: "section"`) and `SectionData`, and augmented `mdast` `RootContentMap` (disallowing nested `SectionNode`s).
  - **`@m2d/core`**:
    - **Breaking**: Removed `toSection`, the deprecated `{ ast, props }[]` array input, and `definitionsScope`. `toDocx` now accepts a single `Root` tree containing `SectionNode`s and delegates to `toSections(root, docxProps, sectionProps, footnotes)`, which returns `IPropertiesOptions` (`{ ...docProps, footnotes, sections }`) ready for `new Document(...)` (with `headerAst`/`footerAst: false` suppression).
    - **Breaking**: Moved `plugins` from `ISectionProps` to `IDocxProps` and renamed `defaultSectionProps` to `sectionProps`.
    - Added `mergeSections` (`toMultiSectionAst`) in `@m2d/core/utils` for migrating `{ ast, props }[]` arrays, and collision-free footnote offsetting across sequential `toSections` calls sharing a `footnotes` map.
  - **`@m2d/remark-section`**: Initial release of the `remarkSection` (`remarkLayout`) plugin supporting `~~~section` and `~~~layout` fences with simple YAML, JSON, custom `parser`, `onError` diagnostics, and normalized landscape dimensions for `docx`.
  - **`@m2d/patch`**: **Breaking**: Moved `plugins` from `sectionProps` to `docxProps`; added `<w:sectPr>` section-break support for `SectionNode`s inside `PatchType.DOCUMENT` and exported shared `patchMarkdownDocx`.
  - **`@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/md2docx`, `@m2d/cli`**: **Breaking**: Moved `plugins` from `sectionProps` to `docxProps`; wired `@m2d/remark-section` (`~~~section` / `~~~layout`) into `@m2d/md2docx` and `@m2d/cli`.

### Patch Changes

- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0
  - @m2d/frontmatter@2.0.0
