# @m2d/image-node

## 2.1.6

### Patch Changes

- [`6a87273`](https://github.com/md2docx/md2docx/commit/6a872730304c919a34357f7392a62e6f7c263c83) Thanks [@mayank1513](https://github.com/mayank1513)! - Align image defaults/landscape expansion between browser and Node/CLI, and fix frontmatter header/footer resolution with `@m2d/remark-section`:
  
  - `@m2d/image`: Export `DEFAULT_IMAGE_DIMENSIONS` (`maxW: 6.2`, `maxH: 9.7`, `dpi: 96`) and shared `expandInLandscape` helper from `@m2d/image/utils`.
  - `@m2d/image-node`: Align default `maxW`/`maxH` to `6.2`/`9.7`, record `naturalTransformation`, and apply `expandInLandscape` so charts/images in landscape sections expand to full printable width in CLI/Node exports.
  - `@m2d/remark-docx` & `@m2d/remark-docx-node`: Unwrap leading `SectionNode` when reading `yaml`/`toml` frontmatter `header` and `footer` fields after `@m2d/remark-section`.
  - `@m2d/cli`: Enable `["yaml", "toml"]` in `remarkFrontmatter`.
- Updated dependencies [[`6a87273`](https://github.com/md2docx/md2docx/commit/6a872730304c919a34357f7392a62e6f7c263c83), [`03ea1a1`](https://github.com/md2docx/md2docx/commit/03ea1a15ee1cded80430eefe0af0d5dd27c4cb02), [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303)]:
  - @m2d/image@2.1.6
  - @m2d/core@2.5.0

## 2.1.5

### Patch Changes

- Updated dependencies []:
  - @m2d/core@2.4.1
  - @m2d/image@2.1.5

## 2.1.4

### Patch Changes

- [#39](https://github.com/md2docx/md2docx/pull/39) [`b0c682d`](https://github.com/md2docx/md2docx/commit/b0c682d790c391805cb861cf3df6316db9b9d1ab) Thanks [@mayank1513](https://github.com/mayank1513)! - Pass pre-rendered Chart.js PNG bytes directly from `@m2d/chartjs` to `@m2d/image` and `@m2d/image-node` via `node.data.imageBuffer` (`Uint8Array`), eliminating base64 `data:` URL encoding and decoding overhead.
- Updated dependencies [[`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`cb68a74`](https://github.com/md2docx/md2docx/commit/cb68a74ef0b1fa410be136f20e6aa568c86dacd2), [`bcfec2b`](https://github.com/md2docx/md2docx/commit/bcfec2b16810340c67d7891533e8d232735003aa), [`942d60c`](https://github.com/md2docx/md2docx/commit/942d60c72dcc05aa7bfa8ac86b6fbc42a515f1d5), [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be), [`b0c682d`](https://github.com/md2docx/md2docx/commit/b0c682d790c391805cb861cf3df6316db9b9d1ab)]:
  - @m2d/core@2.4.0
  - @m2d/image@2.1.4

## 2.1.3

### Patch Changes

- Updated dependencies [[`49a38d9`](https://github.com/md2docx/md2docx/commit/49a38d99fce161e5a6d1b5b2fc320a719aeeadaa)]:
  - @m2d/core@2.3.1
  - @m2d/image@2.1.3

## 2.1.2

### Patch Changes

- Updated dependencies [[`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d)]:
  - @m2d/core@2.3.0
  - @m2d/image@2.1.2

## 2.1.1

### Patch Changes

- Updated dependencies [[`0a98233`](https://github.com/md2docx/md2docx/commit/0a98233842f6990c360397496b51b541735be7cb)]:
  - @m2d/image@2.1.1

## 2.1.0

### Minor Changes

- [`db83c05`](https://github.com/md2docx/md2docx/commit/db83c05a3b9e06d9c84a8bed637c0c580ec28723) Thanks [@mayank1513](https://github.com/mayank1513)! - - `@m2d/image-node`: Auto-cap unhinted `headerAst` / `footerAst` images to `0.3 in` height when `data.isHeaderFooter` is set.

### Patch Changes

- Updated dependencies [[`367f37d`](https://github.com/md2docx/md2docx/commit/367f37d9d807f7ef0742f230076abb739345f1f7)]:
  - @m2d/core@2.2.0
  - @m2d/image@2.1.0

## 2.0.1

### Patch Changes

- Updated dependencies [[`7ba8b42`](https://github.com/md2docx/md2docx/commit/7ba8b4230035519233c6644e6ccdd69368886ea9)]:
  - @m2d/core@2.1.0
  - @m2d/image@2.0.1

## 2.0.0

### Major Changes

- [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9) Thanks [@mayank1513](https://github.com/mayank1513)! - **Breaking Change (v2):** Decouple `docx` from `IPlugin.block` and `IPlugin.inline` method signatures.
  - Removed the `docx` first argument from `IPlugin["block"]` and `IPlugin["inline"]` in `@m2d/core` (and all official plugins).
  - Plugins now import `docx` primitives directly, leveraging `docx@9.15.3+` cross-copy component serialization support (`dolanmiu/docx` [#2988](https://github.com/md2docx/md2docx/issues/2988)) for cleaner module boundaries and better tree-shaking.
  - Bumped `docx` peerDependency minimum to `^9.15.3` across workspace packages.

- [#30](https://github.com/md2docx/md2docx/pull/30) [`f5758f3`](https://github.com/md2docx/md2docx/commit/f5758f351ac2fe79fa6d0d1bc5cb89703de8883a) Thanks [@mayank1513](https://github.com/mayank1513)! - Move heavy/native plugin engines (`shiki`, `mermaid`, `sharp`) to `peerDependencies` and clean up `@m2d/remark-docx-node` peers.
  - Moved `shiki` (`^4.6.0`) in `@m2d/code-shiki`, `mermaid` (`^12.4.1`) in `@m2d/mermaid`, and `sharp` (`^0.35.6`) in `@m2d/image-node` from `dependencies` to `peerDependencies` so consumers can upgrade them independently and avoid duplicate bundles/native binaries.
  - Removed redundant `docx` from `peerDependencies` in `@m2d/remark-docx-node` (already declared in `dependencies`, matching `@m2d/remark-docx`).

### Patch Changes

- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`7e47db6`](https://github.com/md2docx/md2docx/commit/7e47db687a6e47fab8e892d6477ebbb04a4c8018), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0
  - @m2d/image@2.0.0

## 0.1.4

### Patch Changes

- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0)]:
  - @m2d/core@1.10.0
  - @m2d/image@1.6.2

## 0.1.3

### Patch Changes

- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0
  - @m2d/image@1.6.1

## 0.1.2

### Patch Changes

- [`3c13b5c`](https://github.com/md2docx/md2docx/commit/3c13b5c081d49989d229afdc762e924c77c2101c) Thanks [@mayank1513](https://github.com/mayank1513)! - Export `@m2d/image/utils` subpath and share fallback run generation across `@m2d/image` and `@m2d/image-node`.
- Updated dependencies [[`3c13b5c`](https://github.com/md2docx/md2docx/commit/3c13b5c081d49989d229afdc762e924c77c2101c)]:
  - @m2d/image@1.6.0

## 0.1.1

### Patch Changes

- [`26e9209`](https://github.com/md2docx/md2docx/commit/26e9209d72fcb6ad24ddaaed64808ba17533add9) Thanks [@mayank1513](https://github.com/mayank1513)! - Ensure `altText.name` fallback defaults to empty string instead of undefined to satisfy `docx.DocPropertiesOptions` type requirements.
- Updated dependencies [[`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f), [`0dcccbf`](https://github.com/md2docx/md2docx/commit/0dcccbf511b31f717f694a38666c62a8aeb69db7), [`c1d2a1f`](https://github.com/md2docx/md2docx/commit/c1d2a1fb4713a7f29b6fbf099daf1fe2e94cf9bd), [`d4468e2`](https://github.com/md2docx/md2docx/commit/d4468e252b27042551924197d7a9286d94ad1e73)]:
  - @m2d/core@1.8.1

## 0.1.0

### Minor Changes

- [`8456f9d`](https://github.com/md2docx/md2docx/commit/8456f9d12d822c457030c0c009cb9c45168460fc) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `@m2d/image-node` as a dedicated server-side image rasterization plugin using `sharp` for fast local/remote image and SVG rendering, and re-export `nodeImagePlugin` from `mdast2docx`.

- [`3440941`](https://github.com/md2docx/md2docx/commit/34409418fb76ce9d9e74daf82356489f3d62fe78) Thanks [@mayank1513](https://github.com/mayank1513)! - feat: add configurable error modes (`warn`, `silent`, `throw`, `placeholder`) and mermaid diagram code fallbacks

- [`041e825`](https://github.com/md2docx/md2docx/commit/041e825d170832d27dfdeddc816b4d791533f8db) Thanks [@mayank1513](https://github.com/mayank1513)! - feat: add `svgFallback` and `collapsibleHeading` options with AST preprocess block replacement for failed diagrams and SVGs

### Patch Changes

- [`9318c34`](https://github.com/md2docx/md2docx/commit/9318c34ee45a974c09390ef103607b9204aa6b61) Thanks [@mayank1513](https://github.com/mayank1513)! - Escape `{alt || "SVG unavailable"}` in JSDoc comments to prevent MDX parser ReferenceErrors during documentation builds.

- [`aee6baf`](https://github.com/md2docx/md2docx/commit/aee6baf3da46e1dc4b5428e5c4469719d90b51cf) Thanks [@mayank1513](https://github.com/mayank1513)! - Deduplicate sharp buffer processing between data URLs and external/file URLs, and un-nest AST image node resolution into module scope.
- Updated dependencies [[`98b766d`](https://github.com/md2docx/md2docx/commit/98b766de14a9150bdd4524c0bd18c3b849347187), [`c0a19a9`](https://github.com/md2docx/md2docx/commit/c0a19a95bff499fbfd9275df0d3f9efac99abf80), [`eafade1`](https://github.com/md2docx/md2docx/commit/eafade19075419aeb9a01a9d95d636e800a77e03), [`e5858a2`](https://github.com/md2docx/md2docx/commit/e5858a235b61ffc8e5b9d3b375115373633cf3e7), [`325ee92`](https://github.com/md2docx/md2docx/commit/325ee92ee600c29340898b52a70bb78a3b08a3cb), [`bcac5c4`](https://github.com/md2docx/md2docx/commit/bcac5c463cb3b44116cbf4a553162dd08197ad5a)]:
  - @m2d/core@1.8.0
