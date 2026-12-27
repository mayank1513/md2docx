# @m2d/image

## 2.1.6

### Patch Changes

- [`6a87273`](https://github.com/md2docx/md2docx/commit/6a872730304c919a34357f7392a62e6f7c263c83) Thanks [@mayank1513](https://github.com/mayank1513)! - Align image defaults/landscape expansion between browser and Node/CLI, and fix frontmatter header/footer resolution with `@m2d/remark-section`:
  
  - `@m2d/image`: Export `DEFAULT_IMAGE_DIMENSIONS` (`maxW: 6.2`, `maxH: 9.7`, `dpi: 96`) and shared `expandInLandscape` helper from `@m2d/image/utils`.
  - `@m2d/image-node`: Align default `maxW`/`maxH` to `6.2`/`9.7`, record `naturalTransformation`, and apply `expandInLandscape` so charts/images in landscape sections expand to full printable width in CLI/Node exports.
  - `@m2d/remark-docx` & `@m2d/remark-docx-node`: Unwrap leading `SectionNode` when reading `yaml`/`toml` frontmatter `header` and `footer` fields after `@m2d/remark-section`.
  - `@m2d/cli`: Enable `["yaml", "toml"]` in `remarkFrontmatter`.

- [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303) Thanks [@mayank1513](https://github.com/mayank1513)! - Eliminate duplicated utilities across core, image, and remark-docx packages:
  
  - `@m2d/image` & `@m2d/image-wasm`: Move `fitImageDimensions` (and `parseDimToken` / `parseImageSizeHints`) into `@m2d/image/utils`, reuse `isFetchableUrl` and `fitImageDimensions` in `@m2d/image-wasm/raster-utils`, and extract `rasterizeSvgText` inside `@m2d/image-wasm`.
  - `@m2d/core`, `@m2d/remark-docx`, & `@m2d/remark-docx-node`: Extract `HeaderFooterMarkdownOptions`, `HeaderMarkdown`, `FooterMarkdown`, `RemarkSectionProps`, and `resolveRemarkSectionProps` into `@m2d/core/utils` and reuse them across both `@m2d/remark-docx` and `@m2d/remark-docx-node`.
- Updated dependencies [[`03ea1a1`](https://github.com/md2docx/md2docx/commit/03ea1a15ee1cded80430eefe0af0d5dd27c4cb02), [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303)]:
  - @m2d/core@2.5.0

## 2.1.5

### Patch Changes

- Updated dependencies []:
  - @m2d/core@2.4.1

## 2.1.4

### Patch Changes

- [#39](https://github.com/md2docx/md2docx/pull/39) [`cb68a74`](https://github.com/md2docx/md2docx/commit/cb68a74ef0b1fa410be136f20e6aa568c86dacd2) Thanks [@mayank1513](https://github.com/mayank1513)! - - Fix `@m2d/frontmatter` `extractFrontmatterNode` and `frontmatterPlugin` to locate and inject `coverPage` and `infoBox` nodes when frontmatter is nested inside a leading `section` node from `@m2d/remark-section`.
  - Lower `@m2d/image` default `maxW` from `6.3` to `6.2` inches to avoid A4 portrait overflow and run `expandInLandscape` unconditionally for landscape sections.

- [#41](https://github.com/md2docx/md2docx/pull/41) [`bcfec2b`](https://github.com/md2docx/md2docx/commit/bcfec2b16810340c67d7891533e8d232735003aa) Thanks [@mayank1513](https://github.com/mayank1513)! - Validate fetchable URL schemes in `imagePlugin` and `wasmImagePlugin`, normalize `imageBuffer` via `toArrayBuffer()`, reject missing image URLs without buffers, and respect explicit `layout: false`.

- [#41](https://github.com/md2docx/md2docx/pull/41) [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be) Thanks [@mayank1513](https://github.com/mayank1513)! - Audit and upgrade `@m2d/*` packages with ergonomics inspired by `inokawa/remark-docx`:
  
  - Add `@m2d/code-to-image` generic `codeToImagePlugin` with fallthrough on `null`/`undefined`.
  - Add `@m2d/mermaid-pele` isomorphic zero-DOM Mermaid plugin (33 diagram types) and default `@m2d/remark-docx` and `@m2d/remark-docx-node` to it.
  - Standardize default `outputType` to `"uint8array"` across `@m2d/core`, `mdast2docx`, `@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/patch`, and `@m2d/md2docx`.
  - Add `thematicBreak` modes (`"hr" | "pageBreak" | "sectionBreak"`), `<!-- pagebreak -->`, `rtl`/`direction`/`columns`, native `toc`, `github-slugger` bookmarks, and `onWarn` / `VFile` (`file.extname`, `file.dirname`, `file.messages`) integration.
  - Extend `@m2d/remark-section` with HTML comment directives (`<!-- section: ... -->`).
  - Add `visitAst` and `parseCodeFenceMeta` in `@m2d/mdast`, and align `maxWidth`, `maxHeight`, `fallbackMode`, `layout`, and fence metadata overrides across `@m2d/mermaid`, `@m2d/mermaid-pele`, and `@m2d/mermaid-node`.
  - Fix `autoRotate` section breaks (`NEXT_PAGE`), nested blockquote table rendering, nested HTML table bottom borders (`@m2d/table` + `@m2d/html` `px` border scaling), and per-node `fallbackMode` in `@m2d/image`.

- [#39](https://github.com/md2docx/md2docx/pull/39) [`b0c682d`](https://github.com/md2docx/md2docx/commit/b0c682d790c391805cb861cf3df6316db9b9d1ab) Thanks [@mayank1513](https://github.com/mayank1513)! - Pass pre-rendered Chart.js PNG bytes directly from `@m2d/chartjs` to `@m2d/image` and `@m2d/image-node` via `node.data.imageBuffer` (`Uint8Array`), eliminating base64 `data:` URL encoding and decoding overhead.
- Updated dependencies [[`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`942d60c`](https://github.com/md2docx/md2docx/commit/942d60c72dcc05aa7bfa8ac86b6fbc42a515f1d5), [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be)]:
  - @m2d/cache@2.0.1
  - @m2d/core@2.4.0

## 2.1.3

### Patch Changes

- Updated dependencies [[`49a38d9`](https://github.com/md2docx/md2docx/commit/49a38d99fce161e5a6d1b5b2fc320a719aeeadaa)]:
  - @m2d/core@2.3.1

## 2.1.2

### Patch Changes

- [#36](https://github.com/md2docx/md2docx/pull/36) [`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d) Thanks [@mayank1513](https://github.com/mayank1513)! - Add shared auto-layout grouping helpers (`groupAutoLayoutItems`) in `@m2d/mdast`, `autoLayout` presets (`"rotate" | "fit" | "full"`), `keepWithPrevious` heading/intro grouping, `mergeAdjacent` section merging, default `keepNext` on headings and nested list parents, nested 1-cell `Table` blockquotes with `blockquoteStyle` in `@m2d/core`, and `cantSplit` + `keepTogetherMaxLines` (`25`) for `@m2d/code`.
- Updated dependencies [[`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d)]:
  - @m2d/core@2.3.0

## 2.1.1

### Patch Changes

- [`0a98233`](https://github.com/md2docx/md2docx/commit/0a98233842f6990c360397496b51b541735be7cb) Thanks [@mayank1513](https://github.com/mayank1513)! - - `@m2d/image`: Log descriptive labels (`mermaid-svg`, `inline-svg`, or `unknown-source`) instead of `undefined` when resolving SVG/image nodes fails, and document browser canvas tainting (`SecurityError`) behavior.
  - `@m2d/image-wasm`: Document `<foreignObject>`/font rendering gotchas and WASM rasterization performance considerations.

## 2.1.0

### Minor Changes

- [`367f37d`](https://github.com/md2docx/md2docx/commit/367f37d9d807f7ef0742f230076abb739345f1f7) Thanks [@mayank1513](https://github.com/mayank1513)! - - `@m2d/core`: Run `plugin.preprocess` on `headerAst` and `footerAst`, expand `%page%` / `%pages%` to Word `PAGE` / `NUMPAGES` fields, convert `\t` to `<w:tab/>` with automatic right/center tab stops, and add configurable `headerStyle` / `footerStyle` (`spacing`, `borderColor`, `borderSize`, `textOffset`, or `false`).
  - `@m2d/md2docx`: Update `sectionProps` type to `RemarkSectionProps` to support `headerMarkdown` and `footerMarkdown` strings.
  - `@m2d/image`: Support Web Worker raster decoding via `createImageBitmap` / `OffscreenCanvas`, resolve root-relative URLs against `self.location.origin`, and auto-cap unhinted header/footer images to `0.3 in` height.
  - `@m2d/html`: Remove redundant `emphasisMark` on `<mark>` highlight runs.

### Patch Changes

- Updated dependencies [[`367f37d`](https://github.com/md2docx/md2docx/commit/367f37d9d807f7ef0742f230076abb739345f1f7)]:
  - @m2d/core@2.2.0

## 2.0.1

### Patch Changes

- Updated dependencies [[`7ba8b42`](https://github.com/md2docx/md2docx/commit/7ba8b4230035519233c6644e6ccdd69368886ea9)]:
  - @m2d/core@2.1.0

## 2.0.0

### Major Changes

- [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9) Thanks [@mayank1513](https://github.com/mayank1513)! - **Breaking Change (v2):** Decouple `docx` from `IPlugin.block` and `IPlugin.inline` method signatures.
  - Removed the `docx` first argument from `IPlugin["block"]` and `IPlugin["inline"]` in `@m2d/core` (and all official plugins).
  - Plugins now import `docx` primitives directly, leveraging `docx@9.15.3+` cross-copy component serialization support (`dolanmiu/docx` [#2988](https://github.com/md2docx/md2docx/issues/2988)) for cleaner module boundaries and better tree-shaking.
  - Bumped `docx` peerDependency minimum to `^9.15.3` across workspace packages.

### Minor Changes

- [#30](https://github.com/md2docx/md2docx/pull/30) [`7e47db6`](https://github.com/md2docx/md2docx/commit/7e47db687a6e47fab8e892d6477ebbb04a4c8018) Thanks [@mayank1513](https://github.com/mayank1513)! - Improve browser SVG & image rasterization performance and add Web Worker offloading.
  - Removed per-SVG `requestAnimationFrame` stalls and redundant `getComputedStyle` calls in `tightlyCropSvg`.
  - Added lazy singleton `OffscreenCanvas` Web Worker SVG rasterizer (`useWorker`, default `true`) with automatic main-thread fallback, `4096px` canvas dimension clamping for large images, and pluggable `svgRasterizer` hook (e.g. for `@resvg/resvg-wasm`).
  - Fixed Gantt `options.scale` mutation and closed decoded `ImageBitmap` instances immediately after dimension inspection.

- [#30](https://github.com/md2docx/md2docx/pull/30) [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969) Thanks [@mayank1513](https://github.com/mayank1513)! - Add adaptive page layout (`AutoLayoutOptions`) across `@m2d/core`, `@m2d/table`, and `@m2d/image`.
  - Added `AutoLayoutOptions`, `ContentLayoutMetrics`, `getSectionPrintableWidth`, `resolveAutoLayout`, and `applyAutoLayout` (with `SectionNode` splitting) in `@m2d/core/utils`.
  - Wired `layout?: AutoLayoutOptions` into `tablePlugin` and `imagePlugin`, merging plugin overrides over root `autoLayout` via `mergeOptions`.

### Patch Changes

- [#30](https://github.com/md2docx/md2docx/pull/30) [`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a) Thanks [@mayank1513](https://github.com/mayank1513)! - - Add native OMML support for matrix (`pmatrix`, `bmatrix`, `Bmatrix`, `vmatrix`, `Vmatrix`, `matrix`, `smallmatrix`), `cases`, and `aligned`/`align`/`gather`/`split` math environments in `@m2d/math`
  - Support `==highlight==`, `~subscript~`, `^superscript^` inline formatting and GFM callouts (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`) in `@m2d/core`
  - Fix `@m2d/table` leaking cell borders/shading to inner cell paragraphs, `@m2d/html` `<mark>` dotted emphasisMark and `border-collapse` parsing, and `@m2d/list` multi-level ordered list hanging indents
  - Integrate `@svg-fns/*` across `@m2d/image` and `@m2d/image-wasm`, thin colliding Gantt X-axis ticks, refine panoramic `autoRotate`, and improve `@m2d/mermaid` Gantt defaults
- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0
  - @m2d/cache@2.0.0

## 1.6.2

### Patch Changes

- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0)]:
  - @m2d/core@1.10.0

## 1.6.1

### Patch Changes

- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0

## 1.6.0

### Minor Changes

- [`3c13b5c`](https://github.com/md2docx/md2docx/commit/3c13b5c081d49989d229afdc762e924c77c2101c) Thanks [@mayank1513](https://github.com/mayank1513)! - Export `@m2d/image/utils` subpath and share fallback run generation across `@m2d/image` and `@m2d/image-node`.

## 1.5.1

### Patch Changes

- [`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f) Thanks [@mayank1513](https://github.com/mayank1513)! - Extract persistent caching engine into `@m2d/cache` and re-export from `@m2d/core/cache` with deprecation notice for non-breaking backward compatibility.

- [`26e9209`](https://github.com/md2docx/md2docx/commit/26e9209d72fcb6ad24ddaaed64808ba17533add9) Thanks [@mayank1513](https://github.com/mayank1513)! - Ensure `altText.name` fallback defaults to empty string instead of undefined to satisfy `docx.DocPropertiesOptions` type requirements.
- Updated dependencies [[`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f), [`0dcccbf`](https://github.com/md2docx/md2docx/commit/0dcccbf511b31f717f694a38666c62a8aeb69db7), [`c1d2a1f`](https://github.com/md2docx/md2docx/commit/c1d2a1fb4713a7f29b6fbf099daf1fe2e94cf9bd), [`d4468e2`](https://github.com/md2docx/md2docx/commit/d4468e252b27042551924197d7a9286d94ad1e73)]:
  - @m2d/cache@0.1.0
  - @m2d/core@1.8.1

## 1.5.0

### Minor Changes

- [`3440941`](https://github.com/md2docx/md2docx/commit/34409418fb76ce9d9e74daf82356489f3d62fe78) Thanks [@mayank1513](https://github.com/mayank1513)! - feat: add configurable error modes (`warn`, `silent`, `throw`, `placeholder`) and mermaid diagram code fallbacks

- [`041e825`](https://github.com/md2docx/md2docx/commit/041e825d170832d27dfdeddc816b4d791533f8db) Thanks [@mayank1513](https://github.com/mayank1513)! - feat: add `svgFallback` and `collapsibleHeading` options with AST preprocess block replacement for failed diagrams and SVGs

### Patch Changes

- [`eafade1`](https://github.com/md2docx/md2docx/commit/eafade19075419aeb9a01a9d95d636e800a77e03) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `shouldCache` predicate to `createPersistentCache` to allow consumers to prevent caching invalid, empty, or placeholder results.

- [`9318c34`](https://github.com/md2docx/md2docx/commit/9318c34ee45a974c09390ef103607b9204aa6b61) Thanks [@mayank1513](https://github.com/mayank1513)! - Escape `{alt || "SVG unavailable"}` in JSDoc comments to prevent MDX parser ReferenceErrors during documentation builds.

- [`8456f9d`](https://github.com/md2docx/md2docx/commit/8456f9d12d822c457030c0c009cb9c45168460fc) Thanks [@mayank1513](https://github.com/mayank1513)! - Use valid 1x1 transparent GIF buffer for placeholder images instead of empty string to prevent DOCX corruption in Microsoft Word, and gracefully fallback to raw SVG if `tightlyCropSvg` encounters parsing errors.
- Updated dependencies [[`98b766d`](https://github.com/md2docx/md2docx/commit/98b766de14a9150bdd4524c0bd18c3b849347187), [`c0a19a9`](https://github.com/md2docx/md2docx/commit/c0a19a95bff499fbfd9275df0d3f9efac99abf80), [`eafade1`](https://github.com/md2docx/md2docx/commit/eafade19075419aeb9a01a9d95d636e800a77e03), [`e5858a2`](https://github.com/md2docx/md2docx/commit/e5858a235b61ffc8e5b9d3b375115373633cf3e7), [`325ee92`](https://github.com/md2docx/md2docx/commit/325ee92ee600c29340898b52a70bb78a3b08a3cb), [`bcac5c4`](https://github.com/md2docx/md2docx/commit/bcac5c463cb3b44116cbf4a553162dd08197ad5a)]:
  - @m2d/core@1.8.0

## 1.4.0

### Minor Changes

- 27a9793: ✨ Added `quality` option for image conversion.
  - Defaults to **0.92**.
  - Used only when conversion is required **and** the output format is lossy (e.g., JPEG).

### Patch Changes

- c57114b: Improve SVG → image conversion by preferring **OffscreenCanvas** over `<canvas>` when available.
  - OffscreenCanvas advantages:
    - Runs in worker contexts → avoids blocking the main thread during rasterization.
    - Provides more consistent and reliable Blob generation compared to `HTMLCanvasElement.toBlob`.
    - Better performance for large or complex SVGs.

  - Fallback to `<canvas>` remains for browsers without OffscreenCanvas support (e.g., Safari).

## 1.3.2

### Patch Changes

- 59b1107: Remove `bmp` and `gif` fallback formats. These formats are not well supported on canvas, causing issues with our Canvas-based fallback conversion.

## 1.3.1

### Patch Changes

- 6c56799: provide cache field to avoid entire cacheConfig option for simple cache sharing optimizations.

## 1.3.0

### Minor Changes

- c2945bc: Added support for optimized in-memory caching of resolved image data.
  - Introduced `cacheConfig.cache` option to share or inject a memory cache instance across multiple plugin invocations.
  - Consumers can now fine-tune cache behavior using `cacheConfig.parallel` (to avoid redundant parallel resolutions) and `cacheConfig.cacheMode` (choose between `"memory"`, `"idb"`, or `"both"`).
  - Enhances image resolution performance in multi-page or repeated image scenarios, especially when used across sessions or documents.

## 1.2.1

### Patch Changes

- 4764975: Store type in \_type for conversion to JSX

## 1.2.0

### Minor Changes

- c0f8772: Add configurable SVG rendering fixes to improve diagram rendering, particularly for Mermaid pie charts. Extract SVG fixes into a separate exportable function that can be customized through plugin options.

## 1.1.3

### Patch Changes

- d02c5b4: fix: Mermaid title alignment in pie chart

## 1.1.2

### Patch Changes

- cb672c4: Update readme

## 1.1.1

### Patch Changes

- d260e28: Update mermaid plugin to use the diagramType infered by the mermaid library itself.
- 0998cd8: refactor: simplify URL handling in image resolver and update TypeScript target to ES2021
- acef6ad: fix the placeholder typo
- 42c9527: Use shared caching mechanism from @m2d/core

## 1.1.0

### Minor Changes

- c0ccdda: Rewrite image resolver to handle svg as well - prelude for cutom caching
- 3c2a0d7: Add IndexedDB image caching
  - Implement persistent image caching using IndexedDB
  - Add idb dependency for IndexedDB operations
  - Create cache get/set/clear operations
  - Integrate with image resolution pipeline
  - Improve performance for repeated image rendering

- 47c16c5: Enhanced image caching system with improved performance and reliability:
  - Replaced basic IndexedDB utilities with comprehensive caching system
  - Added deterministic hash-based cache keys using xxhash-wasm
  - Implemented in-memory cache to deduplicate parallel requests
  - Added salt option for cache key differentiation
  - Improved documentation with JSDoc comments
- a31621c: Make IndexedDB caching truly optional:
  - Only apply caching wrapper when idb option is enabled
  - Set default idb value to true for backward compatibility

### Patch Changes

- 3add133: Remove idb dependency and implement native IndexedDB API:
  - Replace idb library with native IndexedDB API to reduce bundle size
  - Fix SSR compatibility issues with Next.js
  - Improve object store configuration with keyPath for better data structure

## 1.0.1

### Patch Changes

- ecc0afa: fix image data types

## 1.0.0

### Major Changes

- 553a654: Changing the plugin signature in accordace with this discussion - https://github.com/md2docx/mdast2docx/discussions/15

### Minor Changes

- 9d1f896: Use caching

## 0.2.4

### Patch Changes

- a9f8cb3: limit scaling Gantt chart to avoid painting issues

## 0.2.3

### Patch Changes

- 5c0e37c: Fix: Improve error handling

## 0.2.2

### Patch Changes

- 43aeaf2: Fix placeholder image.

## 0.2.1

### Patch Changes

- c75c66d: fix: Update Readme

## 0.2.0

### Minor Changes

- d6d07b7: Add option to provide placeholder image

## 0.1.2

### Patch Changes

- dfddd4d: Add placeholder image option

## 0.1.1

### Patch Changes

- 25bf5f0: fix: avoid enlargement in tightlyCropSvg to avoid issues with gantt charts, etc.
- 6ee90b2: enhance: scale images appropreately to avoid extra enlargement after cropping.
- a0d6990: Do not tight crop Gantt charts.

## 0.1.0

### Minor Changes

- 299306f: Support svg node, handle urls returning svg and more...

### Patch Changes

- dd80547: refactor: prep for handling svg
- d8383f3: Apply data props, i.e., support html styling.
- 173f22c: Fix missing svg images

## 0.0.4

### Patch Changes

- 4dc7964: Do not use svg/fallback. Instead always convert to PNG as svg rendering in docx is inconsistent, e.g., image with data url within svg is ignored.
