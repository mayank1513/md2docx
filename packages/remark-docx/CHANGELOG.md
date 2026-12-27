# @m2d/remark-docx

## 2.2.0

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

- [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303) Thanks [@mayank1513](https://github.com/mayank1513)! - Eliminate duplicated utilities across core, image, and remark-docx packages:
  
  - `@m2d/image` & `@m2d/image-wasm`: Move `fitImageDimensions` (and `parseDimToken` / `parseImageSizeHints`) into `@m2d/image/utils`, reuse `isFetchableUrl` and `fitImageDimensions` in `@m2d/image-wasm/raster-utils`, and extract `rasterizeSvgText` inside `@m2d/image-wasm`.
  - `@m2d/core`, `@m2d/remark-docx`, & `@m2d/remark-docx-node`: Extract `HeaderFooterMarkdownOptions`, `HeaderMarkdown`, `FooterMarkdown`, `RemarkSectionProps`, and `resolveRemarkSectionProps` into `@m2d/core/utils` and reuse them across both `@m2d/remark-docx` and `@m2d/remark-docx-node`.
- Updated dependencies [[`6a87273`](https://github.com/md2docx/md2docx/commit/6a872730304c919a34357f7392a62e6f7c263c83), [`03ea1a1`](https://github.com/md2docx/md2docx/commit/03ea1a15ee1cded80430eefe0af0d5dd27c4cb02), [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303)]:
  - @m2d/image@2.1.6
  - @m2d/core@2.5.0
  - @m2d/frontmatter@2.0.7
  - @m2d/chartjs@0.1.2
  - @m2d/code@2.1.6
  - @m2d/emoji@2.0.7
  - @m2d/html@2.0.7
  - @m2d/list@2.0.7
  - @m2d/math@2.0.7
  - @m2d/mermaid-pele@0.1.2
  - @m2d/table@2.0.7

## 2.1.1

### Patch Changes

- Updated dependencies []:
  - @m2d/core@2.4.1
  - @m2d/mermaid-pele@0.1.1
  - @m2d/image@2.1.5
  - @m2d/chartjs@0.1.1
  - @m2d/code@2.1.5
  - @m2d/emoji@2.0.6
  - @m2d/frontmatter@2.0.6
  - @m2d/html@2.0.6
  - @m2d/list@2.0.6
  - @m2d/math@2.0.6
  - @m2d/table@2.0.6

## 2.1.0

### Minor Changes

- [#39](https://github.com/md2docx/md2docx/pull/39) [`39d720d`](https://github.com/md2docx/md2docx/commit/39d720dc4df6533e1fd79aa84b938204e4924abd) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `@m2d/chartjs` and `@m2d/chartjs-node` plugins for rendering JSON/TOML Chart.js visualizations with adaptive auto-layout and wire them across `mdast2docx`, `@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/cli`, `@m2d/md2docx`, and the web demo.

- [#41](https://github.com/md2docx/md2docx/pull/41) [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be) Thanks [@mayank1513](https://github.com/mayank1513)! - Audit and upgrade `@m2d/*` packages with ergonomics inspired by `inokawa/remark-docx`:
  
  - Add `@m2d/code-to-image` generic `codeToImagePlugin` with fallthrough on `null`/`undefined`.
  - Add `@m2d/mermaid-pele` isomorphic zero-DOM Mermaid plugin (33 diagram types) and default `@m2d/remark-docx` and `@m2d/remark-docx-node` to it.
  - Standardize default `outputType` to `"uint8array"` across `@m2d/core`, `mdast2docx`, `@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/patch`, and `@m2d/md2docx`.
  - Add `thematicBreak` modes (`"hr" | "pageBreak" | "sectionBreak"`), `<!-- pagebreak -->`, `rtl`/`direction`/`columns`, native `toc`, `github-slugger` bookmarks, and `onWarn` / `VFile` (`file.extname`, `file.dirname`, `file.messages`) integration.
  - Extend `@m2d/remark-section` with HTML comment directives (`<!-- section: ... -->`).
  - Add `visitAst` and `parseCodeFenceMeta` in `@m2d/mdast`, and align `maxWidth`, `maxHeight`, `fallbackMode`, `layout`, and fence metadata overrides across `@m2d/mermaid`, `@m2d/mermaid-pele`, and `@m2d/mermaid-node`.
  - Fix `autoRotate` section breaks (`NEXT_PAGE`), nested blockquote table rendering, nested HTML table bottom borders (`@m2d/table` + `@m2d/html` `px` border scaling), and per-node `fallbackMode` in `@m2d/image`.

### Patch Changes

- Updated dependencies [[`39d720d`](https://github.com/md2docx/md2docx/commit/39d720dc4df6533e1fd79aa84b938204e4924abd), [`c875478`](https://github.com/md2docx/md2docx/commit/c8754782706ed9b8f19bbafa49ea7aa06dd627c6), [`6039c8b`](https://github.com/md2docx/md2docx/commit/6039c8bd67f2eed7af03dc9a3c9ff7f5d3914a1c), [`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`cb68a74`](https://github.com/md2docx/md2docx/commit/cb68a74ef0b1fa410be136f20e6aa568c86dacd2), [`bcfec2b`](https://github.com/md2docx/md2docx/commit/bcfec2b16810340c67d7891533e8d232735003aa), [`b3d8a98`](https://github.com/md2docx/md2docx/commit/b3d8a98f661afbaa930ce860c7c9a64e713e1576), [`942d60c`](https://github.com/md2docx/md2docx/commit/942d60c72dcc05aa7bfa8ac86b6fbc42a515f1d5), [`3fe2c32`](https://github.com/md2docx/md2docx/commit/3fe2c3285943833409326258dc0a1732e99b59fe), [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be), [`b0c682d`](https://github.com/md2docx/md2docx/commit/b0c682d790c391805cb861cf3df6316db9b9d1ab)]:
  - @m2d/chartjs@0.1.0
  - @m2d/code@2.1.4
  - @m2d/core@2.4.0
  - @m2d/frontmatter@2.0.5
  - @m2d/image@2.1.4
  - @m2d/mermaid-pele@0.1.0
  - @m2d/math@2.0.5
  - @m2d/table@2.0.5
  - @m2d/html@2.0.5
  - @m2d/emoji@2.0.5
  - @m2d/list@2.0.5

## 2.0.5

### Patch Changes

- Updated dependencies [[`49a38d9`](https://github.com/md2docx/md2docx/commit/49a38d99fce161e5a6d1b5b2fc320a719aeeadaa)]:
  - @m2d/core@2.3.1
  - @m2d/code@2.1.3
  - @m2d/emoji@2.0.4
  - @m2d/frontmatter@2.0.4
  - @m2d/html@2.0.4
  - @m2d/image@2.1.3
  - @m2d/list@2.0.4
  - @m2d/math@2.0.4
  - @m2d/mermaid@2.1.3
  - @m2d/table@2.0.4

## 2.0.4

### Patch Changes

- [#36](https://github.com/md2docx/md2docx/pull/36) [`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d) Thanks [@mayank1513](https://github.com/mayank1513)! - Add shared auto-layout grouping helpers (`groupAutoLayoutItems`) in `@m2d/mdast`, `autoLayout` presets (`"rotate" | "fit" | "full"`), `keepWithPrevious` heading/intro grouping, `mergeAdjacent` section merging, default `keepNext` on headings and nested list parents, nested 1-cell `Table` blockquotes with `blockquoteStyle` in `@m2d/core`, and `cantSplit` + `keepTogetherMaxLines` (`25`) for `@m2d/code`.
- Updated dependencies [[`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d)]:
  - @m2d/core@2.3.0
  - @m2d/table@2.0.3
  - @m2d/image@2.1.2
  - @m2d/code@2.1.2
  - @m2d/emoji@2.0.3
  - @m2d/frontmatter@2.0.3
  - @m2d/html@2.0.3
  - @m2d/list@2.0.3
  - @m2d/math@2.0.3
  - @m2d/mermaid@2.1.2

## 2.0.3

### Patch Changes

- Updated dependencies [[`0a98233`](https://github.com/md2docx/md2docx/commit/0a98233842f6990c360397496b51b541735be7cb)]:
  - @m2d/image@2.1.1

## 2.0.2

### Patch Changes

- Updated dependencies [[`367f37d`](https://github.com/md2docx/md2docx/commit/367f37d9d807f7ef0742f230076abb739345f1f7)]:
  - @m2d/core@2.2.0
  - @m2d/image@2.1.0
  - @m2d/html@2.0.2
  - @m2d/code@2.1.1
  - @m2d/emoji@2.0.2
  - @m2d/frontmatter@2.0.2
  - @m2d/list@2.0.2
  - @m2d/math@2.0.2
  - @m2d/mermaid@2.1.1
  - @m2d/table@2.0.2

## 2.0.1

### Patch Changes

- Updated dependencies [[`384c999`](https://github.com/md2docx/md2docx/commit/384c999f56b9bca9099f21ecc42b42d2ffdd7155), [`7ba8b42`](https://github.com/md2docx/md2docx/commit/7ba8b4230035519233c6644e6ccdd69368886ea9), [`c02f258`](https://github.com/md2docx/md2docx/commit/c02f2588383a2516c07c865d22ec42884ad5258a), [`0733137`](https://github.com/md2docx/md2docx/commit/07331376ff91801699467ccf842d1905fdffb934)]:
  - @m2d/code@2.1.0
  - @m2d/core@2.1.0
  - @m2d/mermaid@2.1.0
  - @m2d/emoji@2.0.1
  - @m2d/frontmatter@2.0.1
  - @m2d/html@2.0.1
  - @m2d/image@2.0.1
  - @m2d/list@2.0.1
  - @m2d/math@2.0.1
  - @m2d/table@2.0.1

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

- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`7e47db6`](https://github.com/md2docx/md2docx/commit/7e47db687a6e47fab8e892d6477ebbb04a4c8018), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`f5758f3`](https://github.com/md2docx/md2docx/commit/f5758f351ac2fe79fa6d0d1bc5cb89703de8883a), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0
  - @m2d/math@2.0.0
  - @m2d/html@2.0.0
  - @m2d/image@2.0.0
  - @m2d/list@2.0.0
  - @m2d/mermaid@2.0.0
  - @m2d/table@2.0.0
  - @m2d/frontmatter@2.0.0
  - @m2d/code@2.0.0
  - @m2d/emoji@2.0.0

## 1.6.1

### Patch Changes

- Updated dependencies [[`f028c68`](https://github.com/md2docx/md2docx/commit/f028c684d2226628cb162478314ff4fc6f749ab9), [`bb24211`](https://github.com/md2docx/md2docx/commit/bb24211c7ea624e21f3a37c9b057fe6cab1b1b39)]:
  - @m2d/emoji@0.1.4
  - @m2d/math@0.1.4

## 1.6.0

### Minor Changes

- [#25](https://github.com/md2docx/md2docx/pull/25) [`6effeb9`](https://github.com/md2docx/md2docx/commit/6effeb979bcd0c459963e61917b86ef4c16157f7) Thanks [@mayank1513](https://github.com/mayank1513)! - - Wire `@m2d/code` syntax highlighting plugin by default into `remark-docx` and `remark-docx-node`
  - Support passing `false` in `pluginProps` (e.g. `code: false`, `mermaid: false`, `table: false`) to cleanly disable any default plugin
  - Support seamless custom plugin substitution by passing `pluginProps: { [pluginName]: false }` alongside `sectionProps: { plugins: [...] }`
  - Remove legacy `undefined` argument when invoking `frontmatterPlugin` and align `Mdast2DocxPluginProps['frontmatter']` type to `Parameters<typeof frontmatterPlugin>[0]`
  - Simplify default plugin instantiation into a declarative iteration loop

### Patch Changes

- Updated dependencies [[`6a895fe`](https://github.com/md2docx/md2docx/commit/6a895fe59cec069d45e1fe13776a3817cb9e47fd), [`2d33aa4`](https://github.com/md2docx/md2docx/commit/2d33aa4570638ec573597e4110b5832c1670a069), [`9947530`](https://github.com/md2docx/md2docx/commit/9947530c1c279e90bfb3f64b59bab2ef119795e8)]:
  - @m2d/code@0.1.0
  - @m2d/frontmatter@1.0.0

## 1.5.2

### Patch Changes

- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0), [`331ac49`](https://github.com/md2docx/md2docx/commit/331ac493bf049063935579cb9d872d4cf0c31943)]:
  - @m2d/core@1.10.0
  - @m2d/math@0.1.3
  - @m2d/frontmatter@0.1.1
  - @m2d/html@1.3.1
  - @m2d/image@1.6.2
  - @m2d/list@0.0.13
  - @m2d/mermaid@1.3.3
  - @m2d/table@0.2.1

## 1.5.1

### Patch Changes

- Updated dependencies [[`657e9e3`](https://github.com/md2docx/md2docx/commit/657e9e319a2dcd72abb35ed99ec8e539ff93372f), [`7ed174f`](https://github.com/md2docx/md2docx/commit/7ed174fad69db7458b7bd59f2a926432146e7433)]:
  - @m2d/html@1.3.0
  - @m2d/table@0.2.0
  - @m2d/image@1.6.1

## 1.5.0

### Minor Changes

- [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0) Thanks [@mayank1513](https://github.com/mayank1513)! - - Add native front-matter metadata extraction to map Markdown YAML/TOML metadata directly to Word document properties (`title`, `creator`, `description`, `subject`, `keywords`).
  - Add dedicated zero-dependency `@m2d/frontmatter` plugin with quote-aware YAML and basic TOML parsing, prototype safety, and pluggable parser hooks.
  - Wire `@m2d/frontmatter` into `@m2d/remark-docx`, `@m2d/remark-docx-node`, and `mdast2docx/plugins`.
  - Deprecate `IPlugin.root`: Use `IPlugin.preprocess(tree, definitions, docxProps)` instead to inspect the AST and configure document-level properties.

- [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8) Thanks [@mayank1513](https://github.com/mayank1513)! - - Support section-level `headerAst` and `footerAst` in `@m2d/core` compiled recursively into native Word `Header` and `Footer` instances using `toSection`.
  - Support `headerMarkdown` and `footerMarkdown` in `@m2d/remark-docx` and `@m2d/remark-docx-node` compiling Markdown headers/footers into MDAST for native Word section headers and footers.

### Patch Changes

- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`696b379`](https://github.com/md2docx/md2docx/commit/696b3791a4dd9fc21ae6cb9ba1d40d18f0a0a7c7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0
  - @m2d/frontmatter@0.1.0
  - @m2d/html@1.2.1
  - @m2d/image@1.6.1
  - @m2d/list@0.0.12
  - @m2d/math@0.1.2
  - @m2d/mermaid@1.3.2
  - @m2d/table@0.1.4

## 1.4.0

### Minor Changes

- [`327f0e9`](https://github.com/md2docx/md2docx/commit/327f0e940566bd04fcd9035a7b3d2673729c6e77) Thanks [@mayank1513](https://github.com/mayank1513)! - Decouple `@m2d/remark-docx` and `@m2d/remark-docx-node` from `mdast2docx` to eliminate transitive native/Node dependencies (`sharp`, `linkedom`) in browser environments. Move Node-side plugins in `mdast2docx` to optional `peerDependencies`. Add FAQ and diagram limitations for `@m2d/mermaid-node`.

### Patch Changes

- Updated dependencies [[`692eb67`](https://github.com/md2docx/md2docx/commit/692eb67792c9af1b2e86c25e4df73ba04b8b5ab7), [`3c13b5c`](https://github.com/md2docx/md2docx/commit/3c13b5c081d49989d229afdc762e924c77c2101c)]:
  - @m2d/html@1.2.0
  - @m2d/image@1.6.0
  - @m2d/table@0.1.3

## 1.3.0

### Minor Changes

- [`a8966a0`](https://github.com/md2docx/md2docx/commit/a8966a02d2e7afb9900e12c7c03ae528667391e9) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `@m2d/remark-docx/node` export wiring native server-side image resolution (`@m2d/image-node`) and Mermaid diagram rendering (`@m2d/mermaid-node`).

### Patch Changes

- [`d33226e`](https://github.com/md2docx/md2docx/commit/d33226ef580341accbd98277b6c5a84aebff5c51) Thanks [@mayank1513](https://github.com/mayank1513)! - Create dedicated `@m2d/remark-docx-node` package for Node.js environments and add warning in `@m2d/remark-docx` when client plugin is run on Node.
- Updated dependencies [[`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f)]:
  - mdast2docx@1.6.3

## 1.2.3

### Patch Changes

- [`d2954cd`](https://github.com/md2docx/md2docx/commit/d2954cda0cf0a86cbbf466124cf038ebdd385d93) Thanks [@mayank1513](https://github.com/mayank1513)! - Import default plugins from the clean subpath export `mdast2docx/plugins` instead of internal `mdast2docx/dist/plugins`.
- Updated dependencies [[`8456f9d`](https://github.com/md2docx/md2docx/commit/8456f9d12d822c457030c0c009cb9c45168460fc), [`f84b3eb`](https://github.com/md2docx/md2docx/commit/f84b3eb912c6d162ab3fd8775fb64be21a86edf5)]:
  - mdast2docx@1.6.2

## 1.2.2

### Patch Changes

- 6f99c68: Fix typescript types

## 1.2.1

### Patch Changes

- 999ae78: Export Mdast2DocxPluginProps and use DEFAULT_SECTION_PROPS from deps

## 1.2.0

### Minor Changes

- 0f25ee5: Support configuring default plugins

## 1.1.0

### Minor Changes

- The following dependencies were upgraded:

  ### mdast2docx: 1.4.1 → 1.6.1

  **Minor Changes**
  - The following @m2d/\* dependencies were upgraded:
  - ✨ Added `quality` option for image conversion.
  - Defaults to **0.92**.
  - Used only when conversion is required **and** the output format is lossy (e.g., JPEG).
  - Improve SVG → image conversion by preferring **OffscreenCanvas** over `<canvas>` when available.
  - OffscreenCanvas advantages:
  - Runs in worker contexts → avoids blocking the main thread during rasterization.
  - Provides more consistent and reliable Blob generation compared to `HTMLCanvasElement.toBlob`.
  - Better performance for large or complex SVGs.
  - Fallback to `<canvas>` remains for browsers without OffscreenCanvas support (e.g., Safari).
  - The following @m2d/\* dependencies were upgraded:
  - Add footnoteProps to ISectionProps for custom footnote styling
  - Add blockquote styling with left indent and border.
  - Indent: left `720`, hanging `360`
  - Border: inset left border (`size: 20`, `space: 14`, `color: aaaaaa`)
  - Produces visually distinct blockquotes with proper formatting
  - Fix stableSerialize to properly pass ignoreKeys parameter to getSerializableKeys function. Possibly leading to minor performance enhancement
  - Fixes issue parsing markdown with multiple footnotes
  - Remove `bmp` and `gif` fallback formats. These formats are not well supported on canvas, causing issues with our Canvas-based fallback conversion.
  - Enhanced cell styling API with full docx.js integration and comprehensive formatting options
  - Added `IFirstRowCellProps` and `ICellProps` interfaces with complete docx.js styling support
  - Introduced `data` property providing full access to docx.js `IParagraphOptions` and `IRunOptions`
  - Support for comprehensive text formatting: fonts, colors, sizes, bold, italics, underline, etc.
  - Advanced paragraph styling: alignment, spacing, indentation, numbering, bullets
  - Code block support with `pre` property for monospace formatting
  - Deprecated direct `alignment` property in favor of `data.alignment`
  - Enhanced documentation with detailed styling examples and docx.js integration guide
  - Maintained backward compatibility with existing configurations
  - Remove deprecated alignment property from default firstRowCellProps
  - fix: prevent variable reuse in table cell traversal
  - Fixes [#14](https://github.com/md2docx/core/issues/14)
  - Root cause: typo + missing `const` in `for (...)` loop caused accidental reuse of function arg (`node`).
  - Fix: added `const` keyword and renamed the inner loop variable to avoid scope collision.

  **Patch Changes**
  - The following @m2d/\* dependencies were upgraded:
  - Fix potential crash when footnote definition is undefined
  - Prevent hard failure when parsing content with invalid html tags
  - fix(list): restart ordered lists at `1.` instead of continuing numbering across lists
  - Fix exports
  - The following @m2d/\* dependencies were upgraded:
  - fix text alignment
  - Fix: fix an edge case where build might fail if the mermaid or similar plugin comes before htmlPlugin

## 1.0.0

### Major Changes

- The following dependencies were upgraded:

  ### mdast2docx: 0.4.1 → 1.4.1

  **Minor Changes**
  - The following @m2d/\* dependencies were upgraded:
  - feat: add trimInnerSpaces option to section processing for whitespace normalization
  - Attempt to keep entire code block on same page.
  - feat/utils: add mergeOptions function for deep merging user and default options
  - Support block elements inside table cell, e.g., table inside table
  - refactor: enhance table plugin options merging and alignment handling - headers can now be aligned independent of rest of table
  - Update types
  - The following @m2d/\* dependencies were upgraded:
  - Refactored `createPersistentCache` to accept a `config` object for optional settings.
  - **In-memory cache sharing**: Pass a shared cache object to coordinate between modules or tabs.
  - **Configurable cache strategies**:
  - `cacheTarget`: choose where data is stored — RAM, IndexedDB, or both.
  - `parallel`: race compute and read to optimize latency.
  - Update types to ensure sufficient data for converting to jsx
  - refactor plugin interface to update postprocess hook. Since there is very limited scope for utilizing the document object once creted, we are moving the postprocess hook to be called just before creating the document object. It gets list of sections which can be finished up just before converting to docx.
  - Better type safety and minor rename cacheTarget to cacheMode
  - fix: Bring back the Extended Node support and default to EmptyNode
  - Simplify types.
  - fix: Update types for supporting HTML and advanced tables
  - fix tag types in node data
  - Support block node inside table cells. Add tag to data for easy JSX creation
  - fix advanced table handling
  - fix: empty HTML table cells
  - Added support for optimized in-memory caching of resolved image data.
  - Introduced `cacheConfig.cache` option to share or inject a memory cache instance across multiple plugin invocations.
  - Consumers can now fine-tune cache behavior using `cacheConfig.parallel` (to avoid redundant parallel resolutions) and `cacheConfig.cacheMode` (choose between `"memory"`, `"idb"`, or `"both"`).
  - Enhances image resolution performance in multi-page or repeated image scenarios, especially when used across sessions or documents.
  - provide cache field to avoid entire cacheConfig option for simple cache sharing optimizations.
  - Store type in \_type for conversion to JSX
  - Ensure enough data is available on node after processing to convert to JSX.
  - Added support for optimized in-memory caching of resolved mermaid data.
  - Introduced `cacheConfig.cache` option to share or inject a memory cache instance across multiple plugin invocations.
  - Consumers can now fine-tune cache behavior using `cacheConfig.parallel` (to avoid redundant parallel resolutions) and `cacheConfig.cacheMode` (choose between `"memory"`, `"idb"`, or `"both"`).
  - Enhances mermaid resolution performance in multi-page or repeated mermaid scenarios, especially when used across sessions or documents.
  - fix: handle edgecase when cache is deleberately set to null.
  - provide cache field to avoid entire cacheConfig option for simple cache sharing optimizations.
  - Update types to be competible with the rest of the ecosystem.
  - The following @m2d/\* dependencies were upgraded:
  - Add configurable SVG rendering fixes to improve diagram rendering, particularly for Mermaid pie charts. Extract SVG fixes into a separate exportable function that can be customized through plugin options.
  - fix: Mermaid title alignment in pie chart
  - Add caching to indexeddb

  **Major Changes**
  - Upgrade to V1 - @see - https://github.com/md2docx/mdast2docx/discussions/15

  **Patch Changes**
  - The following @m2d/\* dependencies were upgraded:
  - Fix HTML parsing issues in case of empty tags.
  - The following @m2d/\* dependencies were upgraded:
  - Keep enough metadata for JSX creation.
  - Upgrade core package to v1
  - The following @m2d/\* dependencies were upgraded:
  - fix: td or th tags should be lowercase
  - The following @m2d/\* dependencies were upgraded:
  - Fix tags
  - The following @m2d/\* dependencies were upgraded:
  - fix: INPUT element style parsing
  - fix: Extract styles in createFragmentWithParentNodes as well to avoid misleading data.
  - The following @m2d/\* dependencies were upgraded:
  - Expand data type to handle more of HTML Input element data.
  - fix: Improve HTML Input element handling
  - Update types
  - Update image plugin
  - Do cache cleanup in postprocess hook
  - Update types and add image placeholder option
  - Enhance: Allow to provide placeholder image when not able to fetch image or some error.

## 0.1.0

### Minor Changes

- 8868e3a: Add support for mermaid, improve image handling,...
