# @m2d/mermaid

## 2.2.2

### Patch Changes

- Updated dependencies [[`03ea1a1`](https://github.com/md2docx/md2docx/commit/03ea1a15ee1cded80430eefe0af0d5dd27c4cb02), [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303)]:
  - @m2d/core@2.5.0

## 2.2.1

### Patch Changes

- [`ab29027`](https://github.com/md2docx/md2docx/commit/ab29027632ef52a49fa9674f78775eacf4aeca6a) Thanks [@mayank1513](https://github.com/mayank1513)! - Update type definitions and runtime compatibility for `mermaid@13` and `docx@9.17`:
  
  - `@m2d/mdast`: Add `SvgRenderResult` on `SVG.value` so `mermaid@13` `RenderResult` and lightweight renderers (`@m2d/mermaid-node`, `@m2d/mermaid-pele`) remain compatible.
  - `@m2d/mermaid`: Preserve `htmlLabels: false` and `flowchart.htmlLabels: false` for Mermaid v10–v12 backward compatibility while compiling cleanly against Mermaid v13 types.
  - `@m2d/patch`: Return `PatchType.SECTIONS` from `compileDocumentPatch` when `docx` supports it and multiple or custom sections are present, preserving `createSectionBreakParagraph` fallback for older `docx` versions.
- Updated dependencies [[`ab29027`](https://github.com/md2docx/md2docx/commit/ab29027632ef52a49fa9674f78775eacf4aeca6a)]:
  - @m2d/mdast@2.2.1
  - @m2d/core@2.4.1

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

- [#39](https://github.com/md2docx/md2docx/pull/39) [`c875478`](https://github.com/md2docx/md2docx/commit/c8754782706ed9b8f19bbafa49ea7aa06dd627c6) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `align` option (`"center" | "left" | "right"`, default `"center"`) to `@m2d/chartjs` and `@m2d/mermaid`.

- [#41](https://github.com/md2docx/md2docx/pull/41) [`b3d8a98`](https://github.com/md2docx/md2docx/commit/b3d8a98f661afbaa930ce860c7c9a64e713e1576) Thanks [@mayank1513](https://github.com/mayank1513)! - Lazily import `mermaid` in `@m2d/mermaid` for Web Worker safety, include plugin theme/render options in `@m2d/mermaid-node` cache keys, inject `--pele-bg` background rect in `@m2d/mermaid-pele`, and propagate `effectiveTheme` on rendered SVG nodes.
- Updated dependencies [[`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`942d60c`](https://github.com/md2docx/md2docx/commit/942d60c72dcc05aa7bfa8ac86b6fbc42a515f1d5), [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be)]:
  - @m2d/cache@2.0.1
  - @m2d/core@2.4.0
  - @m2d/mdast@2.2.0

## 2.1.3

### Patch Changes

- Updated dependencies [[`49a38d9`](https://github.com/md2docx/md2docx/commit/49a38d99fce161e5a6d1b5b2fc320a719aeeadaa)]:
  - @m2d/core@2.3.1

## 2.1.2

### Patch Changes

- Updated dependencies [[`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d)]:
  - @m2d/core@2.3.0

## 2.1.1

### Patch Changes

- Updated dependencies [[`367f37d`](https://github.com/md2docx/md2docx/commit/367f37d9d807f7ef0742f230076abb739345f1f7)]:
  - @m2d/core@2.2.0

## 2.1.0

### Minor Changes

- [`c02f258`](https://github.com/md2docx/md2docx/commit/c02f2588383a2516c07c865d22ec42884ad5258a) Thanks [@mayank1513](https://github.com/mayank1513)! - Bound concurrent Mermaid diagram rendering (`concurrency` option, default `4`), cache plugin-level helpers, and gate intermediate recovery warnings behind `debug?: boolean`.

### Patch Changes

- [`0733137`](https://github.com/md2docx/md2docx/commit/07331376ff91801699467ccf842d1905fdffb934) Thanks [@mayank1513](https://github.com/mayank1513)! - Reuse `createConcurrencyLimiter` from `@m2d/core/utils`.
- Updated dependencies [[`7ba8b42`](https://github.com/md2docx/md2docx/commit/7ba8b4230035519233c6644e6ccdd69368886ea9)]:
  - @m2d/core@2.1.0

## 2.0.0

### Major Changes

- [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4) Thanks [@mayank1513](https://github.com/mayank1513)! - **Breaking Change (v2):** Align ecosystem wrapper, CLI, plugin, and utility packages with `@m2d/core` v2 (`IPlugin` signatures without `docx` first argument) and `docx@^9.15.3`.

- [#30](https://github.com/md2docx/md2docx/pull/30) [`f5758f3`](https://github.com/md2docx/md2docx/commit/f5758f351ac2fe79fa6d0d1bc5cb89703de8883a) Thanks [@mayank1513](https://github.com/mayank1513)! - Move heavy/native plugin engines (`shiki`, `mermaid`, `sharp`) to `peerDependencies` and clean up `@m2d/remark-docx-node` peers.
  - Moved `shiki` (`^4.6.0`) in `@m2d/code-shiki`, `mermaid` (`^12.4.1`) in `@m2d/mermaid`, and `sharp` (`^0.35.6`) in `@m2d/image-node` from `dependencies` to `peerDependencies` so consumers can upgrade them independently and avoid duplicate bundles/native binaries.
  - Removed redundant `docx` from `peerDependencies` in `@m2d/remark-docx-node` (already declared in `dependencies`, matching `@m2d/remark-docx`).

### Patch Changes

- [#30](https://github.com/md2docx/md2docx/pull/30) [`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a) Thanks [@mayank1513](https://github.com/mayank1513)! - - Add native OMML support for matrix (`pmatrix`, `bmatrix`, `Bmatrix`, `vmatrix`, `Vmatrix`, `matrix`, `smallmatrix`), `cases`, and `aligned`/`align`/`gather`/`split` math environments in `@m2d/math`
  - Support `==highlight==`, `~subscript~`, `^superscript^` inline formatting and GFM callouts (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`) in `@m2d/core`
  - Fix `@m2d/table` leaking cell borders/shading to inner cell paragraphs, `@m2d/html` `<mark>` dotted emphasisMark and `border-collapse` parsing, and `@m2d/list` multi-level ordered list hanging indents
  - Integrate `@svg-fns/*` across `@m2d/image` and `@m2d/image-wasm`, thin colliding Gantt X-axis ticks, refine panoramic `autoRotate`, and improve `@m2d/mermaid` Gantt defaults
- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0
  - @m2d/cache@2.0.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0)]:
  - @m2d/core@1.10.0

## 1.3.2

### Patch Changes

- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0

## 1.3.1

### Patch Changes

- [`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f) Thanks [@mayank1513](https://github.com/mayank1513)! - Extract persistent caching engine into `@m2d/cache` and re-export from `@m2d/core/cache` with deprecation notice for non-breaking backward compatibility.
- Updated dependencies [[`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f), [`0dcccbf`](https://github.com/md2docx/md2docx/commit/0dcccbf511b31f717f694a38666c62a8aeb69db7), [`c1d2a1f`](https://github.com/md2docx/md2docx/commit/c1d2a1fb4713a7f29b6fbf099daf1fe2e94cf9bd), [`d4468e2`](https://github.com/md2docx/md2docx/commit/d4468e252b27042551924197d7a9286d94ad1e73)]:
  - @m2d/cache@0.1.0
  - @m2d/core@1.8.1

## 1.3.0

### Minor Changes

- [`1dab971`](https://github.com/md2docx/md2docx/commit/1dab971b8f05d71ef87de9f8a93f89af9b7f2a37) Thanks [@mayank1513](https://github.com/mayank1513)! - Add built-in best-effort `defaultMermaidFixer` and `autoFix` option to automatically repair unquoted flowchart syntax and special characters.

### Patch Changes

- [`eafade1`](https://github.com/md2docx/md2docx/commit/eafade19075419aeb9a01a9d95d636e800a77e03) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `shouldCache` predicate to `createPersistentCache` to allow consumers to prevent caching invalid, empty, or placeholder results.

- [`8456f9d`](https://github.com/md2docx/md2docx/commit/8456f9d12d822c457030c0c009cb9c45168460fc) Thanks [@mayank1513](https://github.com/mayank1513)! - Disable `htmlLabels` in global and flowchart Mermaid configuration to generate native SVG `<text>` elements instead of HTML `<foreignObject>` tags, resolving unrenderable images in Microsoft Word ("the picture can't be displayed").

- [`c145283`](https://github.com/md2docx/md2docx/commit/c1452834d617640a36915cb32087c7dfd70b5918) Thanks [@mayank1513](https://github.com/mayank1513)! - feat: preserve AST node data and raw diagram source for diagram error fallbacks
- Updated dependencies [[`98b766d`](https://github.com/md2docx/md2docx/commit/98b766de14a9150bdd4524c0bd18c3b849347187), [`c0a19a9`](https://github.com/md2docx/md2docx/commit/c0a19a95bff499fbfd9275df0d3f9efac99abf80), [`eafade1`](https://github.com/md2docx/md2docx/commit/eafade19075419aeb9a01a9d95d636e800a77e03), [`e5858a2`](https://github.com/md2docx/md2docx/commit/e5858a235b61ffc8e5b9d3b375115373633cf3e7), [`325ee92`](https://github.com/md2docx/md2docx/commit/325ee92ee600c29340898b52a70bb78a3b08a3cb), [`bcac5c4`](https://github.com/md2docx/md2docx/commit/bcac5c463cb3b44116cbf4a553162dd08197ad5a)]:
  - @m2d/core@1.8.0

## 1.2.2

### Patch Changes

- fdf4851: fix: handle edgecase when cache is deleberately set to null.

## 1.2.1

### Patch Changes

- 07ab8ba: provide cache field to avoid entire cacheConfig option for simple cache sharing optimizations.

## 1.2.0

### Minor Changes

- 439b541: Added support for optimized in-memory caching of resolved mermaid data.
  - Introduced `cacheConfig.cache` option to share or inject a memory cache instance across multiple plugin invocations.
  - Consumers can now fine-tune cache behavior using `cacheConfig.parallel` (to avoid redundant parallel resolutions) and `cacheConfig.cacheMode` (choose between `"memory"`, `"idb"`, or `"both"`).
  - Enhances mermaid resolution performance in multi-page or repeated mermaid scenarios, especially when used across sessions or documents.

## 1.1.5

### Patch Changes

- 165b4b1: Update types to be competible with the rest of the ecosystem.

## 1.1.4

### Patch Changes

- 84bc24b: Optimize cache cleanup by moving it to postprocess hook
  - Move cache cleanup from initialization to postprocess hook
  - Only run cleanup once per session with cleanupDone flag
  - Prevent unnecessary cleanups on multiple renders

- 8d0c585: Update Readme

## 1.1.3

### Patch Changes

- 55c8df9: fix: make idb optional parameter

## 1.1.2

### Patch Changes

- 39d2fb7: Move clean up function to initializer to avoid blocking the mermaid or image processing. Update core package to race promises to get the generated or cached data whichever is faster.

## 1.1.1

### Patch Changes

- 13df583: fix: account for mermaid config in the cache-key
  - moving low cost mermaid clean up outside cache, avoiding duplicate data caching to IndexedDB

## 1.1.0

### Minor Changes

- 90dd5a0: Implement caching using indexdb

## 1.0.1

### Patch Changes

- 028630d: feat: trim mermaid code lines only for diagram types where it is not critical.
- be458aa: fix: Do not trim mermaid charts

## 1.0.0

### Major Changes

- bb6c7fe: Plugin signature is upgraded as described here - https://github.com/md2docx/mdast2docx/discussions/15

### Patch Changes

- d135082: Add caching
- 01c9a9f: Use svg promises for optimization

## 0.0.3

### Patch Changes

- 0d972bf: suppressErrorRendering true by default

## 0.0.2

### Patch Changes

- 89ea8b4: Update Readme
- 16adc1f: Update metadata

## 0.0.1

### Patch Changes

- 98da0fb: Create only svg nodes. The actual rendering will be handled by the image plugin.
