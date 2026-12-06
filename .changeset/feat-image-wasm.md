---
"@m2d/image-wasm": minor
---

Initial implementation of `@m2d/image-wasm` powered by `@resvg/resvg-wasm`.

- Added `wasmImagePlugin` (alias `imageWasmPlugin`) and `createWasmSvgRasterizer` for deterministic SVG-to-PNG rasterization across browsers, Edge Workers, and Node.js.
- Added zero-DOM `parseRasterDimensions` and `decodeBase64DataUrl` for headless PNG, JPEG, GIF, and BMP dimension extraction.
- Added `<foreignObject>` `warnOnce` diagnostics, `fontBuffers` / `wasm` initialization options, README, and docs.
