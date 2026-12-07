# @m2d/image-wasm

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
