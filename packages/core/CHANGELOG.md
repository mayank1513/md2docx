# @m2d/core

## 2.5.0

### Minor Changes

- [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `preferFrontmatter` option and default section support from frontmatter and `default` directives:
  
  - `@m2d/core`: Add `preferFrontmatter?: boolean` to `ToDocxOptions` and merge `root.data.defaultSectionProps` into `sectionProps` in `toSections`.
  - `@m2d/remark-section`: Extract leading YAML/TOML frontmatter section properties into `tree.data.defaultSectionProps` and add `default` keyword support (`~~~section default`, `<!-- section default: ... -->`, `default: true`) without emitting an empty leading section.
  - `@m2d/remark-docx` & `@m2d/remark-docx-node`: Add `preferFrontmatter?: boolean` to plugin options so frontmatter metadata and headers/footers can override caller `docxProps` / `sectionProps`.
  - `@m2d/cli`: Add `--prefer-frontmatter` CLI flag and `ToDocxFileOptions.preferFrontmatter`.

### Patch Changes

- [`03ea1a1`](https://github.com/md2docx/md2docx/commit/03ea1a15ee1cded80430eefe0af0d5dd27c4cb02) Thanks [@mayank1513](https://github.com/mayank1513)! - Optimize header/footer compilation, fix section-width tab stops, and isolate header/footer RTL:
  
  - Cache preprocessed `headerAst` / `footerAst` per `toSections` call while shallow-cloning AST nodes per section so each `Header` / `Footer` instance owns its own XML relationships and never mutates shared ASTs.
  - Compute header/footer `\t` tab stops from `getSectionPrintableWidth(sectionProps)` instead of `TabStopPosition.MAX` so right/center alignment matches landscape, A3, Letter, and custom-margin sections.
  - Add `rtl?: boolean` (`@default false`) to `HeaderFooterStyleOptions` so RTL body sections keep LTR headers/footers unless explicitly opted in.

- [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42) Thanks [@mayank1513](https://github.com/mayank1513)! - Modularize `@m2d/core` section compilation, add configurable `thematicBreak` options, and fix frontmatter escape decoding:
  
  - `@m2d/core`:
    - Split `section.ts` into `block.ts`, `header-footer.ts`, `inline.ts`, `section.ts`, and `types.ts`.
    - Add `ThematicBreakConfig` (`"hr" | "pageBreak" | "sectionBreak"` plus paragraph/section overrides), `DEFAULT_HR_BORDER`, and `resolveThematicBreakConfig`.
    - Normalize `toSections` options with `DEFAULT_TO_DOCX_OPTIONS`, simplify `HeaderFooterStyleOptions`, remove `ExtendedRootContent`, and align heading `keepNext` and section inheritance.
  - `@m2d/frontmatter`: Decode `\t`, `\n`, and `\r` escape sequences in double-quoted YAML/TOML scalar strings.

- [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303) Thanks [@mayank1513](https://github.com/mayank1513)! - Eliminate duplicated utilities across core, image, and remark-docx packages:
  
  - `@m2d/image` & `@m2d/image-wasm`: Move `fitImageDimensions` (and `parseDimToken` / `parseImageSizeHints`) into `@m2d/image/utils`, reuse `isFetchableUrl` and `fitImageDimensions` in `@m2d/image-wasm/raster-utils`, and extract `rasterizeSvgText` inside `@m2d/image-wasm`.
  - `@m2d/core`, `@m2d/remark-docx`, & `@m2d/remark-docx-node`: Extract `HeaderFooterMarkdownOptions`, `HeaderMarkdown`, `FooterMarkdown`, `RemarkSectionProps`, and `resolveRemarkSectionProps` into `@m2d/core/utils` and reuse them across both `@m2d/remark-docx` and `@m2d/remark-docx-node`.

## 2.4.1

### Patch Changes

- Updated dependencies [[`ab29027`](https://github.com/md2docx/md2docx/commit/ab29027632ef52a49fa9674f78775eacf4aeca6a)]:
  - @m2d/mdast@2.2.1

## 2.4.0

### Minor Changes

- [#41](https://github.com/md2docx/md2docx/pull/41) [`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a) Thanks [@mayank1513](https://github.com/mayank1513)! - Insert a spacer paragraph between adjacent `Table` nodes so Word does not merge consecutive tables, balance default paragraph spacing, and default `normalizeAutoLayoutOptions(undefined)` to `"fit"` mode.

- [`942d60c`](https://github.com/md2docx/md2docx/commit/942d60c72dcc05aa7bfa8ac86b6fbc42a515f1d5) Thanks [@mayank1513](https://github.com/mayank1513)! - Add first-class template style inheritance (`inheritStyles` / `templateMode` and `styleMap`) to `@m2d/core` and `@m2d/patch`, inspect `word/styles.xml` via `inspectTemplateStyles()`, skip `DEFAULT_DOCX_PROPS` and inline `Consolas` overrides in template mode, and guard section-break paragraphs on `PatchType.SECTIONS`.

- [#41](https://github.com/md2docx/md2docx/pull/41) [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be) Thanks [@mayank1513](https://github.com/mayank1513)! - Audit and upgrade `@m2d/*` packages with ergonomics inspired by `inokawa/remark-docx`:
  
  - Add `@m2d/code-to-image` generic `codeToImagePlugin` with fallthrough on `null`/`undefined`.
  - Add `@m2d/mermaid-pele` isomorphic zero-DOM Mermaid plugin (33 diagram types) and default `@m2d/remark-docx` and `@m2d/remark-docx-node` to it.
  - Standardize default `outputType` to `"uint8array"` across `@m2d/core`, `mdast2docx`, `@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/patch`, and `@m2d/md2docx`.
  - Add `thematicBreak` modes (`"hr" | "pageBreak" | "sectionBreak"`), `<!-- pagebreak -->`, `rtl`/`direction`/`columns`, native `toc`, `github-slugger` bookmarks, and `onWarn` / `VFile` (`file.extname`, `file.dirname`, `file.messages`) integration.
  - Extend `@m2d/remark-section` with HTML comment directives (`<!-- section: ... -->`).
  - Add `visitAst` and `parseCodeFenceMeta` in `@m2d/mdast`, and align `maxWidth`, `maxHeight`, `fallbackMode`, `layout`, and fence metadata overrides across `@m2d/mermaid`, `@m2d/mermaid-pele`, and `@m2d/mermaid-node`.
  - Fix `autoRotate` section breaks (`NEXT_PAGE`), nested blockquote table rendering, nested HTML table bottom borders (`@m2d/table` + `@m2d/html` `px` border scaling), and per-node `fallbackMode` in `@m2d/image`.

### Patch Changes

- Updated dependencies [[`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be)]:
  - @m2d/cache@2.0.1
  - @m2d/mdast@2.2.0

## 2.3.1

### Patch Changes

- [`49a38d9`](https://github.com/md2docx/md2docx/commit/49a38d99fce161e5a6d1b5b2fc320a719aeeadaa) Thanks [@mayank1513](https://github.com/mayank1513)! - Allow configuring `mergeAdjacent` trailing caption character limit via `{ maxCaptionChars?: number }` and increase default limit from 160 to 280.
- Updated dependencies [[`49a38d9`](https://github.com/md2docx/md2docx/commit/49a38d99fce161e5a6d1b5b2fc320a719aeeadaa)]:
  - @m2d/mdast@2.1.1

## 2.3.0

### Minor Changes

- [#36](https://github.com/md2docx/md2docx/pull/36) [`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d) Thanks [@mayank1513](https://github.com/mayank1513)! - Add shared auto-layout grouping helpers (`groupAutoLayoutItems`) in `@m2d/mdast`, `autoLayout` presets (`"rotate" | "fit" | "full"`), `keepWithPrevious` heading/intro grouping, `mergeAdjacent` section merging, default `keepNext` on headings and nested list parents, nested 1-cell `Table` blockquotes with `blockquoteStyle` in `@m2d/core`, and `cantSplit` + `keepTogetherMaxLines` (`25`) for `@m2d/code`.

### Patch Changes

- Updated dependencies [[`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d)]:
  - @m2d/mdast@2.1.0

## 2.2.0

### Minor Changes

- [`367f37d`](https://github.com/md2docx/md2docx/commit/367f37d9d807f7ef0742f230076abb739345f1f7) Thanks [@mayank1513](https://github.com/mayank1513)! - - `@m2d/core`: Run `plugin.preprocess` on `headerAst` and `footerAst`, expand `%page%` / `%pages%` to Word `PAGE` / `NUMPAGES` fields, convert `\t` to `<w:tab/>` with automatic right/center tab stops, and add configurable `headerStyle` / `footerStyle` (`spacing`, `borderColor`, `borderSize`, `textOffset`, or `false`).
  - `@m2d/md2docx`: Update `sectionProps` type to `RemarkSectionProps` to support `headerMarkdown` and `footerMarkdown` strings.
  - `@m2d/image`: Support Web Worker raster decoding via `createImageBitmap` / `OffscreenCanvas`, resolve root-relative URLs against `self.location.origin`, and auto-cap unhinted header/footer images to `0.3 in` height.
  - `@m2d/html`: Remove redundant `emphasisMark` on `<mark>` highlight runs.

## 2.1.0

### Minor Changes

- [`7ba8b42`](https://github.com/md2docx/md2docx/commit/7ba8b4230035519233c6644e6ccdd69368886ea9) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `createConcurrencyLimiter` utility for bounded-concurrency async task execution.

## 2.0.0

### Major Changes

- [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9) Thanks [@mayank1513](https://github.com/mayank1513)! - **Breaking Change (v2):** Decouple `docx` from `IPlugin.block` and `IPlugin.inline` method signatures.
  - Removed the `docx` first argument from `IPlugin["block"]` and `IPlugin["inline"]` in `@m2d/core` (and all official plugins).
  - Plugins now import `docx` primitives directly, leveraging `docx@9.15.3+` cross-copy component serialization support (`dolanmiu/docx` [#2988](https://github.com/md2docx/md2docx/issues/2988)) for cleaner module boundaries and better tree-shaking.
  - Bumped `docx` peerDependency minimum to `^9.15.3` across workspace packages.

- [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2) Thanks [@mayank1513](https://github.com/mayank1513)! - - **Breaking (`@m2d/core`)**: Remove deprecated `IPlugin.root` lifecycle hook (use `preprocess(tree, definitions, docxProps)` instead).
  - **Feature (`@m2d/core`)**: Export `createInlineProcessor` from `@m2d/core/section`.
  - **Refactor (`@m2d/list`)**: Migrate numbering/bullet registration from `root` to `preprocess` with reference deduplication.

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

### Minor Changes

- [#30](https://github.com/md2docx/md2docx/pull/30) [`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a) Thanks [@mayank1513](https://github.com/mayank1513)! - - Add native OMML support for matrix (`pmatrix`, `bmatrix`, `Bmatrix`, `vmatrix`, `Vmatrix`, `matrix`, `smallmatrix`), `cases`, and `aligned`/`align`/`gather`/`split` math environments in `@m2d/math`
  - Support `==highlight==`, `~subscript~`, `^superscript^` inline formatting and GFM callouts (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`) in `@m2d/core`
  - Fix `@m2d/table` leaking cell borders/shading to inner cell paragraphs, `@m2d/html` `<mark>` dotted emphasisMark and `border-collapse` parsing, and `@m2d/list` multi-level ordered list hanging indents
  - Integrate `@svg-fns/*` across `@m2d/image` and `@m2d/image-wasm`, thin colliding Gantt X-axis ticks, refine panoramic `autoRotate`, and improve `@m2d/mermaid` Gantt defaults

- [#30](https://github.com/md2docx/md2docx/pull/30) [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969) Thanks [@mayank1513](https://github.com/mayank1513)! - Add adaptive page layout (`AutoLayoutOptions`) across `@m2d/core`, `@m2d/table`, and `@m2d/image`.
  - Added `AutoLayoutOptions`, `ContentLayoutMetrics`, `getSectionPrintableWidth`, `resolveAutoLayout`, and `applyAutoLayout` (with `SectionNode` splitting) in `@m2d/core/utils`.
  - Wired `layout?: AutoLayoutOptions` into `tablePlugin` and `imagePlugin`, merging plugin overrides over root `autoLayout` via `mergeOptions`.

### Patch Changes

- [#30](https://github.com/md2docx/md2docx/pull/30) [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969) Thanks [@mayank1513](https://github.com/mayank1513)! - Fix heading bookmark collisions, concurrent `warnOnce` resets, and table font scaling precedence.
  - `@m2d/core`: Move `warnOnce.reset()` to `toSections`, deduplicate heading bookmark IDs across sections, and preserve empty-string metadata in `applyYamlMetadata`.
  - `@m2d/table`: Store computed font scales in a per-plugin `WeakMap` instead of mutating AST `node.data`, and scale merged cell run options.
- Updated dependencies [[`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3)]:
  - @m2d/mdast@2.0.0
  - @m2d/cache@2.0.0

## 1.10.0

### Minor Changes

- [#22](https://github.com/md2docx/md2docx/pull/22) [`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0) Thanks [@mayank1513](https://github.com/mayank1513)! - Support `definitionsScope` ("shared" | "section") in `IDocxProps` to enable cross-section reference link and footnote resolution across multi-section documents while preserving local section overrides.

## 1.9.0

### Minor Changes

- [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0) Thanks [@mayank1513](https://github.com/mayank1513)! - - Add native front-matter metadata extraction to map Markdown YAML/TOML metadata directly to Word document properties (`title`, `creator`, `description`, `subject`, `keywords`).
  - Add dedicated zero-dependency `@m2d/frontmatter` plugin with quote-aware YAML and basic TOML parsing, prototype safety, and pluggable parser hooks.
  - Wire `@m2d/frontmatter` into `@m2d/remark-docx`, `@m2d/remark-docx-node`, and `mdast2docx/plugins`.
  - Deprecate `IPlugin.root`: Use `IPlugin.preprocess(tree, definitions, docxProps)` instead to inspect the AST and configure document-level properties.

- [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8) Thanks [@mayank1513](https://github.com/mayank1513)! - - Support section-level `headerAst` and `footerAst` in `@m2d/core` compiled recursively into native Word `Header` and `Footer` instances using `toSection`.
  - Support `headerMarkdown` and `footerMarkdown` in `@m2d/remark-docx` and `@m2d/remark-docx-node` compiling Markdown headers/footers into MDAST for native Word section headers and footers.

### Patch Changes

- [`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8) Thanks [@mayank1513](https://github.com/mayank1513)! - - Share `DOCX_METADATA_MAP` between `@m2d/core` and `@m2d/frontmatter`.
  - Unify wrapper rendering in `@m2d/react-markdown` via `renderWithWrapper`.
  - Eliminate duplicate command options resolution in `@m2d/tiptap`.

- [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7) Thanks [@mayank1513](https://github.com/mayank1513)! - Include `CheckBox` and `FootnoteReferenceRun` in `InlineDocxNodes` type union to resolve assignment error during inline children processing

## 1.8.1

### Patch Changes

- [`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f) Thanks [@mayank1513](https://github.com/mayank1513)! - Extract persistent caching engine into `@m2d/cache` and re-export from `@m2d/core/cache` with deprecation notice for non-breaking backward compatibility.

- [`0dcccbf`](https://github.com/md2docx/md2docx/commit/0dcccbf511b31f717f694a38666c62a8aeb69db7) Thanks [@mayank1513](https://github.com/mayank1513)! - Export runtime values alongside types in `@m2d/core/cache` compatibility bridge.

- [`c1d2a1f`](https://github.com/md2docx/md2docx/commit/c1d2a1fb4713a7f29b6fbf099daf1fe2e94cf9bd) Thanks [@mayank1513](https://github.com/mayank1513)! - Standardize package.json export conditions to nested `import.types` (`.d.mts`) and `require.types` (`.d.ts`) for NodeNext and Bundler module resolution.

- [`d4468e2`](https://github.com/md2docx/md2docx/commit/d4468e252b27042551924197d7a9286d94ad1e73) Thanks [@mayank1513](https://github.com/mayank1513)! - Clean up obsolete `M2dRoot` type alias and casting in `@m2d/core`, and remove unused `hast.ts` file in `@m2d/mdast`.
- Updated dependencies [[`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f), [`c1d2a1f`](https://github.com/md2docx/md2docx/commit/c1d2a1fb4713a7f29b6fbf099daf1fe2e94cf9bd), [`d4468e2`](https://github.com/md2docx/md2docx/commit/d4468e252b27042551924197d7a9286d94ad1e73), [`ae692af`](https://github.com/md2docx/md2docx/commit/ae692afdbf6fff1efdd6f60e1a76b09209973336)]:
  - @m2d/cache@0.1.0
  - @m2d/mdast@0.2.5

## 1.8.0

### Minor Changes

- [`c0a19a9`](https://github.com/md2docx/md2docx/commit/c0a19a95bff499fbfd9275df0d3f9efac99abf80) Thanks [@mayank1513](https://github.com/mayank1513)! - Include `namespace` in `generateCacheKey` and `createPersistentCache` to ensure cross-plugin cache key isolation in shared persistent storage.

- [`eafade1`](https://github.com/md2docx/md2docx/commit/eafade19075419aeb9a01a9d95d636e800a77e03) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `shouldCache` predicate to `createPersistentCache` to allow consumers to prevent caching invalid, empty, or placeholder results.

### Patch Changes

- [`98b766d`](https://github.com/md2docx/md2docx/commit/98b766de14a9150bdd4524c0bd18c3b849347187) Thanks [@mayank1513](https://github.com/mayank1513)! - feat: add `warnOnce` utility to deduplicate unsupported AST node type warnings

- [`e5858a2`](https://github.com/md2docx/md2docx/commit/e5858a235b61ffc8e5b9d3b375115373633cf3e7) Thanks [@mayank1513](https://github.com/mayank1513)! - Preserve array element ordering in `stableSerialize` during cache key generation instead of sorting.

- [`325ee92`](https://github.com/md2docx/md2docx/commit/325ee92ee600c29340898b52a70bb78a3b08a3cb) Thanks [@mayank1513](https://github.com/mayank1513)! - Prevent in-place mutation of `defaultSectionProps.plugins` array when merging section plugins.

- [`bcac5c4`](https://github.com/md2docx/md2docx/commit/bcac5c463cb3b44116cbf4a553162dd08197ad5a) Thanks [@mayank1513](https://github.com/mayank1513)! - Reuse singleton `xxhash-wasm` instance to avoid redundant WebAssembly re-initialization during cache key generation.

## 1.7.1

### Patch Changes

- b186089: Fix potential crash when footnote definition is undefined

## 1.7.0

### Minor Changes

- 9302c0f: Add footnoteProps to ISectionProps for custom footnote styling

  Added `footnoteProps` property to `ISectionProps` interface that allows configuring paragraph and run styling options specifically for footnote content rendering. This enables fine-grained control over footnote appearance in generated DOCX documents.

### Patch Changes

- 5340741: Fix stableSerialize to properly pass ignoreKeys parameter to getSerializableKeys function. Possibly leading to minor performance enhancement

## 1.6.0

### Minor Changes

- c250ec4: Add blockquote styling with left indent and border.
  - Indent: left `720`, hanging `360`
  - Border: inset left border (`size: 20`, `space: 14`, `color: aaaaaa`)
  - Produces visually distinct blockquotes with proper formatting

### Patch Changes

- ab89cfb: Fixes issue parsing markdown with multiple footnotes

## 1.5.0

### Minor Changes

- fc9452c: feat: add trimInnerSpaces option to section processing for whitespace normalization

## 1.4.3

### Patch Changes

- 26199b2: Attempt to keep entire code block on same page.
- 4fbac23: feat/utils: add mergeOptions function for deep merging user and default options

## 1.4.2

### Patch Changes

- 45be2da: Expand data type to handle more of HTML Input element data.

## 1.4.1

### Patch Changes

- 502fd3e: Better type safety and minor rename cacheTarget to cacheMode

## 1.4.0

### Minor Changes

- 0a4b4b6: Refactored `createPersistentCache` to accept a `config` object for optional settings.

  **Before:**

  ```ts
  createPersistentCache(generator, namespace, ignoreKeys?, useIdb?)
  ```

  **Now:**

  ```ts
  createPersistentCache(generator, namespace, {
    ignoreKeys,
    cache, // optional in-memory cache object for cross-plugin sharing
    cacheTarget, // "memory" | "idb" | "both" (default: "both")
    parallel, // compute + read race (default: true)
  });
  ```

  - **In-memory cache sharing**: Pass a shared cache object to coordinate between modules or tabs.
  - **Configurable cache strategies**:
    - `cacheTarget`: choose where data is stored — RAM, IndexedDB, or both.
    - `parallel`: race compute and read to optimize latency.

  This is a **breaking change** for plugins that use caching due to the updated function signature.
  No changes for other users.

## 1.3.4

### Patch Changes

- 7bd97ca: fix: Bring back the Extended Node support and default to EmptyNode

## 1.3.3

### Patch Changes

- f091bdd: Simplify types.

## 1.3.2

### Patch Changes

- 56f6b67: fix: Update types for supporting HTML and advanced tables

## 1.3.1

### Patch Changes

- 2b67af0: fix tag types in node data

## 1.3.0

### Minor Changes

- 8d34bf3: Update types to ensure sufficient data for converting to jsx
- 8f9703a: refactor plugin interface to update postprocess hook. Since there is very limited scope for utilizing the document object once creted, we are moving the postprocess hook to be called just before creating the document object. It gets list of sections which can be finished up just before converting to docx.

## 1.2.0

### Minor Changes

- 8857587: Export docx object for advanced users
- bc0e116: Add postprocess hook to the plugins

## 1.1.6

### Patch Changes

- 96d0580: Use Promise.any to load the results as fast as possible either from cache or from directly generating using the generator function

## 1.1.5

### Patch Changes

- 500717b: fix: recursive serialization for objects

## 1.1.4

### Patch Changes

- 3731ab8: fix: handle case when generator return undefined or null

## 1.1.3

### Patch Changes

- 84d9dbd: fix SVG node value types

## 1.1.2

### Patch Changes

- 7dd01ca: Remove non-serializable fields from the generator result before caching

## 1.1.1

### Patch Changes

- f9dc971: fix: ignore promises in stableSerialize

## 1.1.0

### Minor Changes

- 56a8c29: Restructure utils and enhance caching system:
  - Move utils.ts to utils/index.ts for better organization
  - Replace cache-utils.ts with improved utils/cache.ts implementation
  - Add namespace support to cache entries for better management
  - Implement stale cache cleanup functionality
  - Enhance serialization with better handling of arrays and primitives
  - Update package.json exports to reflect new file structure
- 839e2e7: feat: add persistent caching utilities with IndexedDB support

  Implement a centralized caching mechanism that:
  - Provides both in-memory and persistent IndexedDB caching
  - Includes deterministic cache key generation with xxhash
  - Supports automatic timestamp tracking for cache entries
  - Prevents duplicate parallel processing with runtime cache
  - Adds xxhash-wasm dependency for efficient hashing

  This utility will improve performance by avoiding redundant
  expensive operations across the application.

## 1.0.2

### Patch Changes

- af4168a: fix image data types

## 1.0.1

### Patch Changes

- 6f7d1cb: Fix: fix type utils and update Plugin types to include definitions for preprocess.

## 1.0.1

### Patch Changes

- b0098bd: Update preprocess in plugin to include the definitions - required for rendering images.

## 1.0.0

### Major Changes

- a6643fe: Optimize plugin system by focusing promises only where needed. The `preprocess` method in the `IPlugin` interface now returns `void | Promise<void>` to allow plugins to perform asynchronous operations during the preprocessing phase, while removing promises from block and inline processors to improve performance. This change enables more flexible plugin implementations that can handle async tasks like fetching remote resources during preprocessing, while ensuring efficient synchronous rendering during the document generation phase. This change was announced here - https://github.com/md2docx/mdast2docx/discussions/15

### Minor Changes

- 194f266: Add Required types util

## 0.0.5

### Patch Changes

- aca557c: Update extended mdast types

## 0.0.4

### Patch Changes

- 075bdac: Update types to include svg
