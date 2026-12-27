# @m2d/chartjs

## 0.1.2

### Patch Changes

- Updated dependencies [[`03ea1a1`](https://github.com/md2docx/md2docx/commit/03ea1a15ee1cded80430eefe0af0d5dd27c4cb02), [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303)]:
  - @m2d/core@2.5.0

## 0.1.1

### Patch Changes

- Updated dependencies []:
  - @m2d/core@2.4.1

## 0.1.0

### Minor Changes

- [#39](https://github.com/md2docx/md2docx/pull/39) [`39d720d`](https://github.com/md2docx/md2docx/commit/39d720dc4df6533e1fd79aa84b938204e4924abd) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `@m2d/chartjs` and `@m2d/chartjs-node` plugins for rendering JSON/TOML Chart.js visualizations with adaptive auto-layout and wire them across `mdast2docx`, `@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/cli`, `@m2d/md2docx`, and the web demo.

### Patch Changes

- [#39](https://github.com/md2docx/md2docx/pull/39) [`c875478`](https://github.com/md2docx/md2docx/commit/c8754782706ed9b8f19bbafa49ea7aa06dd627c6) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `align` option (`"center" | "left" | "right"`, default `"center"`) to `@m2d/chartjs` and `@m2d/mermaid`.

- [#41](https://github.com/md2docx/md2docx/pull/41) [`3fe2c32`](https://github.com/md2docx/md2docx/commit/3fe2c3285943833409326258dc0a1732e99b59fe) Thanks [@mayank1513](https://github.com/mayank1513)! - Emit empty `url` with `imageBuffer` in `@m2d/chartjs` and `@m2d/code-to-image`, keep `autoRotate`/`autoResize` opt-in in `@m2d/code`, center display math paragraphs in `@m2d/math`, and use `mermaidPelePlugin` by default in `@m2d/md2docx` `patchDocx`.

- [#39](https://github.com/md2docx/md2docx/pull/39) [`b0c682d`](https://github.com/md2docx/md2docx/commit/b0c682d790c391805cb861cf3df6316db9b9d1ab) Thanks [@mayank1513](https://github.com/mayank1513)! - Pass pre-rendered Chart.js PNG bytes directly from `@m2d/chartjs` to `@m2d/image` and `@m2d/image-node` via `node.data.imageBuffer` (`Uint8Array`), eliminating base64 `data:` URL encoding and decoding overhead.
- Updated dependencies [[`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`942d60c`](https://github.com/md2docx/md2docx/commit/942d60c72dcc05aa7bfa8ac86b6fbc42a515f1d5), [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be)]:
  - @m2d/cache@2.0.1
  - @m2d/core@2.4.0
