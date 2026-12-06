---
"@m2d/image": minor
---

Improve browser SVG & image rasterization performance and add Web Worker offloading.

- Removed per-SVG `requestAnimationFrame` stalls and redundant `getComputedStyle` calls in `tightlyCropSvg`.
- Added lazy singleton `OffscreenCanvas` Web Worker SVG rasterizer (`useWorker`, default `true`) with automatic main-thread fallback, `4096px` canvas dimension clamping for large images, and pluggable `svgRasterizer` hook (e.g. for `@resvg/resvg-wasm`).
- Fixed Gantt `options.scale` mutation and closed decoded `ImageBitmap` instances immediately after dimension inspection.
