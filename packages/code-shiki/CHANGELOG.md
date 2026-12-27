# @m2d/code-shiki

## 2.0.7

### Patch Changes

- Updated dependencies [[`03ea1a1`](https://github.com/md2docx/md2docx/commit/03ea1a15ee1cded80430eefe0af0d5dd27c4cb02), [`aff9cd4`](https://github.com/md2docx/md2docx/commit/aff9cd4dd1cda8b1728798b76724cde47ef02b42), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303), [`f04ec34`](https://github.com/md2docx/md2docx/commit/f04ec343460c197b9a0e32f50c984600ce4f9303)]:
  - @m2d/core@2.5.0
  - @m2d/code@2.1.6

## 2.0.6

### Patch Changes

- Updated dependencies []:
  - @m2d/core@2.4.1
  - @m2d/code@2.1.5

## 2.0.5

### Patch Changes

- Updated dependencies [[`6039c8b`](https://github.com/md2docx/md2docx/commit/6039c8bd67f2eed7af03dc9a3c9ff7f5d3914a1c), [`90e8a9f`](https://github.com/md2docx/md2docx/commit/90e8a9f0cf9169d7563b21d47ebbbd0f1a7d263a), [`942d60c`](https://github.com/md2docx/md2docx/commit/942d60c72dcc05aa7bfa8ac86b6fbc42a515f1d5), [`3fe2c32`](https://github.com/md2docx/md2docx/commit/3fe2c3285943833409326258dc0a1732e99b59fe), [`c701e6b`](https://github.com/md2docx/md2docx/commit/c701e6b3e2331759fe14b24fe1e0f777ed2817be)]:
  - @m2d/code@2.1.4
  - @m2d/core@2.4.0

## 2.0.4

### Patch Changes

- Updated dependencies [[`49a38d9`](https://github.com/md2docx/md2docx/commit/49a38d99fce161e5a6d1b5b2fc320a719aeeadaa)]:
  - @m2d/core@2.3.1
  - @m2d/code@2.1.3

## 2.0.3

### Patch Changes

- Updated dependencies [[`28ade42`](https://github.com/md2docx/md2docx/commit/28ade42c32d2e342c93406f76b9f58c842b52b7d)]:
  - @m2d/core@2.3.0
  - @m2d/code@2.1.2

## 2.0.2

### Patch Changes

- Updated dependencies [[`367f37d`](https://github.com/md2docx/md2docx/commit/367f37d9d807f7ef0742f230076abb739345f1f7)]:
  - @m2d/core@2.2.0
  - @m2d/code@2.1.1

## 2.0.1

### Patch Changes

- [`e33ea39`](https://github.com/md2docx/md2docx/commit/e33ea39668766c0663085150fe3dbec288068bc8) Thanks [@mayank1513](https://github.com/mayank1513)! - Forward `autoLayout` options in `@m2d/code-shiki` `preprocess` and document `layout` support across `@m2d/code-shiki` and `@m2d/code-lowlight`.
- Updated dependencies [[`384c999`](https://github.com/md2docx/md2docx/commit/384c999f56b9bca9099f21ecc42b42d2ffdd7155), [`7ba8b42`](https://github.com/md2docx/md2docx/commit/7ba8b4230035519233c6644e6ccdd69368886ea9)]:
  - @m2d/code@2.1.0
  - @m2d/core@2.1.0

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

- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0
  - @m2d/code@2.0.0

## 0.1.0

### Minor Changes

- [#25](https://github.com/md2docx/md2docx/pull/25) [`6a895fe`](https://github.com/md2docx/md2docx/commit/6a895fe59cec069d45e1fe13776a3817cb9e47fd) Thanks [@mayank1513](https://github.com/mayank1513)! - - `@m2d/code`: Add zero-dependency lexical tokenizer, syntax themes (`github-light`, `github-dark`, `monokai`, `executive-print`), 2-column gutter line numbering, git diff highlighting, and ReDoS-safe linear scanners
  - `@m2d/code-lowlight`: Add `lowlight` (highlight.js) syntax highlighting plugin with automatic language detection
  - `@m2d/code-shiki`: Add `shiki` syntax highlighting plugin with TextMate grammar tokenization and AST lifecycle pre-warming

### Patch Changes

- Updated dependencies [[`6a895fe`](https://github.com/md2docx/md2docx/commit/6a895fe59cec069d45e1fe13776a3817cb9e47fd), [`9947530`](https://github.com/md2docx/md2docx/commit/9947530c1c279e90bfb3f64b59bab2ef119795e8)]:
  - @m2d/code@0.1.0
