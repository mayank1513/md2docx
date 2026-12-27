# @m2d/image-wasm

## 0.1.8

### Patch Changes

- [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303) Thanks [@mayank1513](https://github.com/mayank1513)! - Eliminate duplicated utilities across core, image, and remark-docx packages:
  
  - `@m2d/image` & `@m2d/image-wasm`: Move `fitImageDimensions` (and `parseDimToken` / `parseImageSizeHints`) into `@m2d/image/utils`, reuse `isFetchableUrl` and `fitImageDimensions` in `@m2d/image-wasm/raster-utils`, and extract `rasterizeSvgText` inside `@m2d/image-wasm`.
  - `@m2d/core`, `@m2d/remark-docx`, & `@m2d/remark-docx-node`: Extract `HeaderFooterMarkdownOptions`, `HeaderMarkdown`, `FooterMarkdown`, `RemarkSectionProps`, and `resolveRemarkSectionProps` into `@m2d/core/utils` and reuse them across both `@m2d/remark-docx` and `@m2d/remark-docx-node`.
- Updated dependencies [[`6a87273`](https://github.com/md2docx/md2docx/commit/6a872730304c919a34357f7392a62e6f7c263c83), [`03ea1a1`](https://github.com/md2docx/md2docx/commit/03ea1a15ee1cded80430eefe0af0d5dd27c4cb02), [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303)]:
  - @m2d/image@2.1.6
  - @m2d/core@2.5.0

## 0.1.7

### Patch Changes

- Updated dependencies []:
  - @m2d/core@2.4.1
  - @m2d/image@2.1.5

## 0.1.6

### Patch Changes

- [#41](https://github.com/md2docx/md2docx/pull/41) [`bcfec2b`](https://github.com/md2docx/md2docx/commit/bcfec2b16810340c67d7891533e8d232735003aa) Thanks [@mayank1513](https://github.com/mayank1513)! - Validate fetchable URL schemes in `imagePlugin` and `wasmImagePlugin`, normalize `imageBuffer` via `toArrayBuffer()`, reject missing image URLs without buffers, and respect explicit `layout: false`.
- Updated dependencies [[`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`cb68a74`](https://github.com/md2docx/md2docx/commit/cb68a74ef0b1fa410be136f20e6aa568c86dacd2), [`bcfec2b`](https://github.com/md2docx/md2docx/commit/bcfec2b16810340c67d7891533e8d232735003aa), [`942d60c`](https://github.com/md2docx/md2docx/commit/942d60c72dcc05aa7bfa8ac86b6fbc42a515f1d5), [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be), [`b0c682d`](https://github.com/md2docx/md2docx/commit/b0c682d790c391805cb861cf3df6316db9b9d1ab)]:
  - @m2d/core@2.4.0
  - @m2d/image@2.1.4

## 0.1.5

### Patch Changes

- Updated dependencies [[`49a38d9`](https://github.com/md2docx/md2docx/commit/49a38d99fce161e5a6d1b5b2fc320a719aeeadaa)]:
  - @m2d/core@2.3.1
  - @m2d/image@2.1.3

## 0.1.4

### Patch Changes

- Updated dependencies [[`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d)]:
  - @m2d/core@2.3.0
  - @m2d/image@2.1.2

## 0.1.3

### Patch Changes

- [`0a98233`](https://github.com/md2docx/md2docx/commit/0a98233842f6990c360397496b51b541735be7cb) Thanks [@mayank1513](https://github.com/mayank1513)! - - `@m2d/image`: Log descriptive labels (`mermaid-svg`, `inline-svg`, or `unknown-source`) instead of `undefined` when resolving SVG/image nodes fails, and document browser canvas tainting (`SecurityError`) behavior.
  - `@m2d/image-wasm`: Document `<foreignObject>`/font rendering gotchas and WASM rasterization performance considerations.
- Updated dependencies [[`0a98233`](https://github.com/md2docx/md2docx/commit/0a98233842f6990c360397496b51b541735be7cb)]:
  - @m2d/image@2.1.1

## 0.1.2

### Patch Changes

- Updated dependencies [[`367f37d`](https://github.com/md2docx/md2docx/commit/367f37d9d807f7ef0742f230076abb739345f1f7)]:
  - @m2d/core@2.2.0
  - @m2d/image@2.1.0

## 0.1.1

### Patch Changes

- Updated dependencies [[`7ba8b42`](https://github.com/md2docx/md2docx/commit/7ba8b4230035519233c6644e6ccdd69368886ea9)]:
  - @m2d/core@2.1.0
  - @m2d/image@2.0.1

## 0.1.0

### Minor Changes

- [#30](https://github.com/md2docx/md2docx/pull/30) [`7a66043`](https://github.com/md2docx/md2docx/commit/7a66043c7ca1a1b376370a6b137712c93ed27ed8) Thanks [@mayank1513](https://github.com/mayank1513)! - Initial implementation of `@m2d/image-wasm` powered by `@resvg/resvg-wasm`.
  - Added `wasmImagePlugin` (alias `imageWasmPlugin`) and `createWasmSvgRasterizer` for deterministic SVG-to-PNG rasterization across browsers, Edge Workers, and Node.js.
  - Added zero-DOM `parseRasterDimensions` and `decodeBase64DataUrl` for headless PNG, JPEG, GIF, and BMP dimension extraction.
  - Added `<foreignObject>` `warnOnce` diagnostics, `fontBuffers` / `wasm` initialization options, README, and docs.

### Patch Changes

- [#30](https://github.com/md2docx/md2docx/pull/30) [`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a) Thanks [@mayank1513](https://github.com/mayank1513)! - - Add native OMML support for matrix (`pmatrix`, `bmatrix`, `Bmatrix`, `vmatrix`, `Vmatrix`, `matrix`, `smallmatrix`), `cases`, and `aligned`/`align`/`gather`/`split` math environments in `@m2d/math`
  - Support `==highlight==`, `~subscript~`, `^superscript^` inline formatting and GFM callouts (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`) in `@m2d/core`
  - Fix `@m2d/table` leaking cell borders/shading to inner cell paragraphs, `@m2d/html` `<mark>` dotted emphasisMark and `border-collapse` parsing, and `@m2d/list` multi-level ordered list hanging indents
  - Integrate `@svg-fns/*` across `@m2d/image` and `@m2d/image-wasm`, thin colliding Gantt X-axis ticks, refine panoramic `autoRotate`, and improve `@m2d/mermaid` Gantt defaults
- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`7e47db6`](https://github.com/md2docx/md2docx/commit/7e47db687a6e47fab8e892d6477ebbb04a4c8018), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0
  - @m2d/image@2.0.0
