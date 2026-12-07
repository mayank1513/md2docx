# @m2d/math

## 2.0.0

### Major Changes

- [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9) Thanks [@mayank1513](https://github.com/mayank1513)! - **Breaking Change (v2):** Decouple `docx` from `IPlugin.block` and `IPlugin.inline` method signatures.
  
  - Removed the `docx` first argument from `IPlugin["block"]` and `IPlugin["inline"]` in `@m2d/core` (and all official plugins).
  - Plugins now import `docx` primitives directly, leveraging `docx@9.15.3+` cross-copy component serialization support (`dolanmiu/docx` [#2988](https://github.com/md2docx/md2docx/issues/2988)) for cleaner module boundaries and better tree-shaking.
  - Bumped `docx` peerDependency minimum to `^9.15.3` across workspace packages.

### Minor Changes

- [#30](https://github.com/md2docx/md2docx/pull/30) [`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a) Thanks [@mayank1513](https://github.com/mayank1513)! - - Add native OMML support for matrix (`pmatrix`, `bmatrix`, `Bmatrix`, `vmatrix`, `Vmatrix`, `matrix`, `smallmatrix`), `cases`, and `aligned`/`align`/`gather`/`split` math environments in `@m2d/math`
  - Support `==highlight==`, `~subscript~`, `^superscript^` inline formatting and GFM callouts (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`) in `@m2d/core`
  - Fix `@m2d/table` leaking cell borders/shading to inner cell paragraphs, `@m2d/html` `<mark>` dotted emphasisMark and `border-collapse` parsing, and `@m2d/list` multi-level ordered list hanging indents
  - Integrate `@svg-fns/*` across `@m2d/image` and `@m2d/image-wasm`, thin colliding Gantt X-axis ticks, refine panoramic `autoRotate`, and improve `@m2d/mermaid` Gantt defaults

### Patch Changes

- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0

## 0.1.4

### Patch Changes

- [`bb24211`](https://github.com/md2docx/md2docx/commit/bb24211c7ea624e21f3a37c9b057fe6cab1b1b39) Thanks [@mayank1513](https://github.com/mayank1513)! - Route unsupported LaTeX math environments (`environment` / `mathenv`) through `errorMode` (`"warn"`, `"raw"`, or `"throw"`) instead of silently producing empty `<m:oMath/>` equations.

## 0.1.3

### Patch Changes

- [#24](https://github.com/md2docx/md2docx/pull/24) [`331ac49`](https://github.com/md2docx/md2docx/commit/331ac493bf049063935579cb9d872d4cf0c31943) Thanks [@mayank1513](https://github.com/mayank1513)! - Resolve nested superscripts and subscripts inside braces (e.g. `e^{-x^2}`, `a^{b^2}`, `x_{i_j}`) to nested DOCX MathSuperScript and MathSubScript elements instead of plain text.
- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0)]:
  - @m2d/core@1.10.0

## 0.1.2

### Patch Changes

- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0

## 0.1.1

### Patch Changes

- Updated dependencies [[`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f), [`0dcccbf`](https://github.com/md2docx/md2docx/commit/0dcccbf511b31f717f694a38666c62a8aeb69db7), [`c1d2a1f`](https://github.com/md2docx/md2docx/commit/c1d2a1fb4713a7f29b6fbf099daf1fe2e94cf9bd), [`d4468e2`](https://github.com/md2docx/md2docx/commit/d4468e252b27042551924197d7a9286d94ad1e73)]:
  - @m2d/core@1.8.1

## 0.1.0

### Minor Changes

- [`934e973`](https://github.com/md2docx/md2docx/commit/934e973a49abdbf8ff478f1a40b366515a42ca59) Thanks [@mayank1513](https://github.com/mayank1513)! - feat: add `errorMode` and `maxInlineLength` options, delimiter boundary guards, and syntax error badges to prevent Word corruption

### Patch Changes

- Updated dependencies [[`98b766d`](https://github.com/md2docx/md2docx/commit/98b766de14a9150bdd4524c0bd18c3b849347187), [`c0a19a9`](https://github.com/md2docx/md2docx/commit/c0a19a95bff499fbfd9275df0d3f9efac99abf80), [`eafade1`](https://github.com/md2docx/md2docx/commit/eafade19075419aeb9a01a9d95d636e800a77e03), [`e5858a2`](https://github.com/md2docx/md2docx/commit/e5858a235b61ffc8e5b9d3b375115373633cf3e7), [`325ee92`](https://github.com/md2docx/md2docx/commit/325ee92ee600c29340898b52a70bb78a3b08a3cb), [`bcac5c4`](https://github.com/md2docx/md2docx/commit/bcac5c463cb3b44116cbf4a553162dd08197ad5a)]:
  - @m2d/core@1.8.0

## 0.0.6

### Patch Changes

- 2febfbb: Keep enough metadata for JSX creation.
- 7ffad59: Upgrade core package to v1

## 0.0.4

### Patch Changes

- dc748c2: Update types from @m2d/core
