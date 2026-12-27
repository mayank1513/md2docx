# @m2d/cli

## 2.1.0

### Minor Changes

- [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `preferFrontmatter` option and default section support from frontmatter and `default` directives:
  
  - `@m2d/core`: Add `preferFrontmatter?: boolean` to `ToDocxOptions` and merge `root.data.defaultSectionProps` into `sectionProps` in `toSections`.
  - `@m2d/remark-section`: Extract leading YAML/TOML frontmatter section properties into `tree.data.defaultSectionProps` and add `default` keyword support (`~~~section default`, `<!-- section default: ... -->`, `default: true`) without emitting an empty leading section.
  - `@m2d/remark-docx` & `@m2d/remark-docx-node`: Add `preferFrontmatter?: boolean` to plugin options so frontmatter metadata and headers/footers can override caller `docxProps` / `sectionProps`.
  - `@m2d/cli`: Add `--prefer-frontmatter` CLI flag and `ToDocxFileOptions.preferFrontmatter`.

### Patch Changes

- [`6a87273`](https://github.com/md2docx/md2docx/commit/6a872730304c919a34357f7392a62e6f7c263c83) Thanks [@mayank1513](https://github.com/mayank1513)! - Align image defaults/landscape expansion between browser and Node/CLI, and fix frontmatter header/footer resolution with `@m2d/remark-section`:
  
  - `@m2d/image`: Export `DEFAULT_IMAGE_DIMENSIONS` (`maxW: 6.2`, `maxH: 9.7`, `dpi: 96`) and shared `expandInLandscape` helper from `@m2d/image/utils`.
  - `@m2d/image-node`: Align default `maxW`/`maxH` to `6.2`/`9.7`, record `naturalTransformation`, and apply `expandInLandscape` so charts/images in landscape sections expand to full printable width in CLI/Node exports.
  - `@m2d/remark-docx` & `@m2d/remark-docx-node`: Unwrap leading `SectionNode` when reading `yaml`/`toml` frontmatter `header` and `footer` fields after `@m2d/remark-section`.
  - `@m2d/cli`: Enable `["yaml", "toml"]` in `remarkFrontmatter`.
- Updated dependencies [[`6a87273`](https://github.com/md2docx/md2docx/commit/6a872730304c919a34357f7392a62e6f7c263c83), [`03ea1a1`](https://github.com/md2docx/md2docx/commit/03ea1a15ee1cded80430eefe0af0d5dd27c4cb02), [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303)]:
  - @m2d/image-node@2.1.6
  - @m2d/remark-docx-node@2.2.0
  - @m2d/core@2.5.0
  - @m2d/frontmatter@2.0.7
  - @m2d/remark-section@2.3.0
  - mdast2docx@2.1.2
  - @m2d/chartjs-node@0.1.2
  - @m2d/html-node@2.0.7
  - @m2d/mermaid-pele@0.1.2
  - @m2d/patch@2.1.2

## 2.0.7

### Patch Changes

- [`ae3edc2`](https://github.com/md2docx/md2docx/commit/ae3edc29af2e3c9de70304c00f7bb90dbe86d7db) Thanks [@mayank1513](https://github.com/mayank1513)! - - Import `@m2d/chartjs-node`, `@m2d/html-node`, and `@m2d/image-node` directly in `@m2d/cli` and declare them in `dependencies` instead of importing `mdast2docx/plugins/node`, fixing `ERR_MODULE_NOT_FOUND` for optional `@m2d/mermaid-node` when running `npx @md2docx/cli`.
- Updated dependencies [[`ab29027`](https://github.com/md2docx/md2docx/commit/ab29027632ef52a49fa9674f78775eacf4aeca6a)]:
  - @m2d/patch@2.1.1
  - @m2d/core@2.4.1
  - @m2d/mermaid-pele@0.1.1
  - mdast2docx@2.1.1
  - @m2d/chartjs-node@0.1.1
  - @m2d/frontmatter@2.0.6
  - @m2d/html-node@2.0.6
  - @m2d/image-node@2.1.5
  - @m2d/remark-docx-node@2.1.1
  - @m2d/remark-section@2.2.1

## 2.0.6

### Patch Changes

- [#39](https://github.com/md2docx/md2docx/pull/39) [`39d720d`](https://github.com/md2docx/md2docx/commit/39d720dc4df6533e1fd79aa84b938204e4924abd) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `@m2d/chartjs` and `@m2d/chartjs-node` plugins for rendering JSON/TOML Chart.js visualizations with adaptive auto-layout and wire them across `mdast2docx`, `@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/cli`, `@m2d/md2docx`, and the web demo.

- [#41](https://github.com/md2docx/md2docx/pull/41) [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be) Thanks [@mayank1513](https://github.com/mayank1513)! - Audit and upgrade `@m2d/*` packages with ergonomics inspired by `inokawa/remark-docx`:
  
  - Add `@m2d/code-to-image` generic `codeToImagePlugin` with fallthrough on `null`/`undefined`.
  - Add `@m2d/mermaid-pele` isomorphic zero-DOM Mermaid plugin (33 diagram types) and default `@m2d/remark-docx` and `@m2d/remark-docx-node` to it.
  - Standardize default `outputType` to `"uint8array"` across `@m2d/core`, `mdast2docx`, `@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/patch`, and `@m2d/md2docx`.
  - Add `thematicBreak` modes (`"hr" | "pageBreak" | "sectionBreak"`), `<!-- pagebreak -->`, `rtl`/`direction`/`columns`, native `toc`, `github-slugger` bookmarks, and `onWarn` / `VFile` (`file.extname`, `file.dirname`, `file.messages`) integration.
  - Extend `@m2d/remark-section` with HTML comment directives (`<!-- section: ... -->`).
  - Add `visitAst` and `parseCodeFenceMeta` in `@m2d/mdast`, and align `maxWidth`, `maxHeight`, `fallbackMode`, `layout`, and fence metadata overrides across `@m2d/mermaid`, `@m2d/mermaid-pele`, and `@m2d/mermaid-node`.
  - Fix `autoRotate` section breaks (`NEXT_PAGE`), nested blockquote table rendering, nested HTML table bottom borders (`@m2d/table` + `@m2d/html` `px` border scaling), and per-node `fallbackMode` in `@m2d/image`.
- Updated dependencies [[`39d720d`](https://github.com/md2docx/md2docx/commit/39d720dc4df6533e1fd79aa84b938204e4924abd), [`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`cb68a74`](https://github.com/md2docx/md2docx/commit/cb68a74ef0b1fa410be136f20e6aa568c86dacd2), [`06f7b8b`](https://github.com/md2docx/md2docx/commit/06f7b8b4345d0b6bbc06ee58a9c1ac8458cfb7e1), [`b3d8a98`](https://github.com/md2docx/md2docx/commit/b3d8a98f661afbaa930ce860c7c9a64e713e1576), [`942d60c`](https://github.com/md2docx/md2docx/commit/942d60c72dcc05aa7bfa8ac86b6fbc42a515f1d5), [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be)]:
  - mdast2docx@2.1.0
  - @m2d/remark-docx-node@2.1.0
  - @m2d/core@2.4.0
  - @m2d/frontmatter@2.0.5
  - @m2d/mermaid-pele@0.1.0
  - @m2d/patch@2.1.0
  - @m2d/remark-section@2.2.0

## 2.0.5

### Patch Changes

- Updated dependencies [[`49a38d9`](https://github.com/md2docx/md2docx/commit/49a38d99fce161e5a6d1b5b2fc320a719aeeadaa)]:
  - @m2d/core@2.3.1
  - @m2d/frontmatter@2.0.4
  - mdast2docx@2.0.5
  - @m2d/patch@2.0.4
  - @m2d/remark-docx-node@2.0.5
  - @m2d/remark-section@2.1.3

## 2.0.4

### Patch Changes

- Updated dependencies [[`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d)]:
  - @m2d/core@2.3.0
  - @m2d/remark-docx-node@2.0.4
  - @m2d/frontmatter@2.0.3
  - mdast2docx@2.0.4
  - @m2d/patch@2.0.3
  - @m2d/remark-section@2.1.2

## 2.0.3

### Patch Changes

- Updated dependencies []:
  - mdast2docx@2.0.3
  - @m2d/remark-docx-node@2.0.3

## 2.0.2

### Patch Changes

- Updated dependencies [[`367f37d`](https://github.com/md2docx/md2docx/commit/367f37d9d807f7ef0742f230076abb739345f1f7)]:
  - @m2d/core@2.2.0
  - @m2d/frontmatter@2.0.2
  - mdast2docx@2.0.2
  - @m2d/patch@2.0.2
  - @m2d/remark-docx-node@2.0.2
  - @m2d/remark-section@2.1.1

## 2.0.1

### Patch Changes

- Updated dependencies [[`7ba8b42`](https://github.com/md2docx/md2docx/commit/7ba8b4230035519233c6644e6ccdd69368886ea9), [`60950ee`](https://github.com/md2docx/md2docx/commit/60950ee10d3a8f3ed512bdb12e91edf1863e4ad2)]:
  - @m2d/core@2.1.0
  - @m2d/remark-section@2.1.0
  - mdast2docx@2.0.1
  - @m2d/remark-docx-node@2.0.1
  - @m2d/frontmatter@2.0.1
  - @m2d/patch@2.0.1

## 2.0.0

### Major Changes

- [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4) Thanks [@mayank1513](https://github.com/mayank1513)! - **Breaking Change (v2):** Align ecosystem wrapper, CLI, plugin, and utility packages with `@m2d/core` v2 (`IPlugin` signatures without `docx` first argument) and `docx@^9.15.3`.

- [#30](https://github.com/md2docx/md2docx/pull/30) [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3) Thanks [@mayank1513](https://github.com/mayank1513)! - **Section-Native Multi-Section Compilation & Document-Level Plugins**
  - **`@m2d/mdast`**: Added `SectionNode` (`type: "section"`) and `SectionData`, and augmented `mdast` `RootContentMap` (disallowing nested `SectionNode`s).
  - **`@m2d/core`**:
    - **Breaking**: Removed `toSection`, the deprecated `{ ast, props }[]` array input, and `definitionsScope`. `toDocx` now accepts a single `Root` tree containing `SectionNode`s and delegates to `toSections(root, docxProps, sectionProps, footnotes)`, which returns `IPropertiesOptions` (`{ ...docProps, footnotes, sections }`) ready for `new Document(...)` (with `headerAst`/`footerAst: false` suppression).
    - **Breaking**: Moved `plugins` from `ISectionProps` to `IDocxProps` and renamed `defaultSectionProps` to `sectionProps`.
    - Added `mergeSections` (`toMultiSectionAst`) in `@m2d/core/utils` for migrating `{ ast, props }[]` arrays, and collision-free footnote offsetting across sequential `toSections` calls sharing a `footnotes` map.
  - **`@m2d/remark-section`**: Initial release of the `remarkSection` (`remarkLayout`) plugin supporting `~~~section` and `~~~layout` fences with simple YAML, JSON, custom `parser`, `onError` diagnostics, and normalized landscape dimensions for `docx`.
  - **`@m2d/patch`**: **Breaking**: Moved `plugins` from `sectionProps` to `docxProps`; added `<w:sectPr>` section-break support for `SectionNode`s inside `PatchType.DOCUMENT` and exported shared `patchMarkdownDocx`.
  - **`@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/md2docx`, `@m2d/cli`**: **Breaking**: Moved `plugins` from `sectionProps` to `docxProps`; wired `@m2d/remark-section` (`~~~section` / `~~~layout`) into `@m2d/md2docx` and `@m2d/cli`.

- [#30](https://github.com/md2docx/md2docx/pull/30) [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969) Thanks [@mayank1513](https://github.com/mayank1513)! - Adopt `ToDocxOptions`, keep `IDocxProps` pure, and remove `@m2d/core/cache` subpath.
  - Replaced the 4-argument positional `toDocx` / `toSections` signatures with `ToDocxOptions` (`{ plugins, docxProps, sectionProps, autoLayout, outputType }`).
  - Removed `plugins` and `autoLayout` from `IDocxProps` and `DEFAULT_DOCX_PROPS`; updated `IPlugin.preprocess` to pass `autoLayout` as its 4th argument.
  - Added `plugins` and `autoLayout` options to `PatchDocxOptions`, `Mdast2DocxPluginProps`, and `Mdast2DocxNodePluginProps`.
  - Flattened `@m2d/core/utils` (`utils/index.ts` → `utils.ts`), removed `@m2d/core/cache`, and migrated `@m2d/mermaid-node` to `@m2d/cache`.

### Patch Changes

- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`4d4ed8a`](https://github.com/md2docx/md2docx/commit/4d4ed8ad8eb19728771c03caba09268f6c235bd3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`f5758f3`](https://github.com/md2docx/md2docx/commit/f5758f351ac2fe79fa6d0d1bc5cb89703de8883a), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0
  - @m2d/patch@2.0.0
  - mdast2docx@2.0.0
  - @m2d/remark-docx-node@2.0.0
  - @m2d/frontmatter@2.0.0
  - @m2d/remark-section@2.0.0

## 1.1.1

### Patch Changes

- Updated dependencies []:
  - @m2d/remark-docx-node@0.3.1

## 1.1.0

### Minor Changes

- [#25](https://github.com/md2docx/md2docx/pull/25) [`9f36380`](https://github.com/md2docx/md2docx/commit/9f36380247a05c783e675bbe122898c9bdcdfa08) Thanks [@mayank1513](https://github.com/mayank1513)! - Enable syntax-highlighted code blocks out of the box for CLI markdown conversions via `@m2d/remark-docx-node`.

### Patch Changes

- Updated dependencies [[`6effeb9`](https://github.com/md2docx/md2docx/commit/6effeb979bcd0c459963e61917b86ef4c16157f7)]:
  - @m2d/remark-docx-node@0.3.0

## 1.0.2

### Patch Changes

- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0)]:
  - @m2d/core@1.10.0
  - @m2d/remark-docx-node@0.2.2

## 1.0.1

### Patch Changes

- Updated dependencies []:
  - @m2d/remark-docx-node@0.2.1

## 1.0.0

### Major Changes

- [`d4ce59b`](https://github.com/md2docx/md2docx/commit/d4ce59bf6c2b915c70c902d1122687d31ae5f7c7) Thanks [@mayank1513](https://github.com/mayank1513)! - - **BREAKING CHANGE**: Removed `shared` and `SharedOptions` from package exports.
  - Exported programmatic file runner as `toDocxFile` with `ToDocxFileOptions` interface.
  - Fix CLI binary execution when invoked via `pnpx`, `npx`, or binary shims.
  - Add `--debug` and `--log-level` flags with detailed diagnostics using `@turboforge/cli-kit` structured logger.
  - Add support for `--flag=value` parameter syntax.

### Patch Changes

- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0
  - @m2d/remark-docx-node@0.2.0

## 0.1.1

### Patch Changes

- Updated dependencies [[`692eb67`](https://github.com/md2docx/md2docx/commit/692eb67792c9af1b2e86c25e4df73ba04b8b5ab7), [`327f0e9`](https://github.com/md2docx/md2docx/commit/327f0e940566bd04fcd9035a7b3d2673729c6e77)]:
  - @m2d/remark-docx-node@0.1.1

## 0.1.0

### Minor Changes

- [`0dcccbf`](https://github.com/md2docx/md2docx/commit/0dcccbf511b31f717f694a38666c62a8aeb69db7) Thanks [@mayank1513](https://github.com/mayank1513)! - Scaffold dedicated `@m2d/cli` command line interface package.

### Patch Changes

- Updated dependencies [[`d33226e`](https://github.com/md2docx/md2docx/commit/d33226ef580341accbd98277b6c5a84aebff5c51), [`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f), [`0dcccbf`](https://github.com/md2docx/md2docx/commit/0dcccbf511b31f717f694a38666c62a8aeb69db7), [`c1d2a1f`](https://github.com/md2docx/md2docx/commit/c1d2a1fb4713a7f29b6fbf099daf1fe2e94cf9bd), [`d4468e2`](https://github.com/md2docx/md2docx/commit/d4468e252b27042551924197d7a9286d94ad1e73)]:
  - @m2d/remark-docx-node@0.1.0
  - @m2d/core@1.8.1
