# mdast2docx

## 2.0.0

### Major Changes

- [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4) Thanks [@mayank1513](https://github.com/mayank1513)! - **Breaking Change (v2):** Align ecosystem wrapper, CLI, plugin, and utility packages with `@m2d/core` v2 (`IPlugin` signatures without `docx` first argument) and `docx@^9.15.3`.

### Patch Changes

- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`7e47db6`](https://github.com/md2docx/md2docx/commit/7e47db687a6e47fab8e892d6477ebbb04a4c8018), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`4d4ed8a`](https://github.com/md2docx/md2docx/commit/4d4ed8ad8eb19728771c03caba09268f6c235bd3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`e1ceb83`](https://github.com/md2docx/md2docx/commit/e1ceb83f6afce43775820d31f28450cccaff00d4), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`f5758f3`](https://github.com/md2docx/md2docx/commit/f5758f351ac2fe79fa6d0d1bc5cb89703de8883a), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0
  - @m2d/math@2.0.0
  - @m2d/html@2.0.0
  - @m2d/image@2.0.0
  - @m2d/list@2.0.0
  - @m2d/mermaid@2.0.0
  - @m2d/table@2.0.0
  - @m2d/patch@2.0.0
  - @m2d/frontmatter@2.0.0
  - @m2d/html-node@2.0.0
  - @m2d/mermaid-node@2.0.0
  - @m2d/cache@2.0.0
  - @m2d/code@2.0.0
  - @m2d/emoji@2.0.0
  - @m2d/image-node@2.0.0

## 1.8.1

### Patch Changes

- Updated dependencies [[`f028c68`](https://github.com/md2docx/md2docx/commit/f028c684d2226628cb162478314ff4fc6f749ab9), [`bb24211`](https://github.com/md2docx/md2docx/commit/bb24211c7ea624e21f3a37c9b057fe6cab1b1b39)]:
  - @m2d/emoji@0.1.4
  - @m2d/math@0.1.4

## 1.8.0

### Minor Changes

- [`56c5a33`](https://github.com/md2docx/md2docx/commit/56c5a335acffe4696ba19f9f48d20829772b5350) Thanks [@mayank1513](https://github.com/mayank1513)! - - `mdast2docx`: Re-export `@m2d/code` syntax highlighting plugin from `mdast2docx/plugins`
  - `@m2d/tiptap`: Support syntax-highlighted code blocks in DOCX exports via updated `@m2d/md2docx`

### Patch Changes

- Updated dependencies [[`6a895fe`](https://github.com/md2docx/md2docx/commit/6a895fe59cec069d45e1fe13776a3817cb9e47fd), [`2d33aa4`](https://github.com/md2docx/md2docx/commit/2d33aa4570638ec573597e4110b5832c1670a069), [`9947530`](https://github.com/md2docx/md2docx/commit/9947530c1c279e90bfb3f64b59bab2ef119795e8)]:
  - @m2d/code@0.1.0
  - @m2d/frontmatter@1.0.0

## 1.7.2

### Patch Changes

- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0), [`331ac49`](https://github.com/md2docx/md2docx/commit/331ac493bf049063935579cb9d872d4cf0c31943)]:
  - @m2d/core@1.10.0
  - @m2d/math@0.1.3
  - @m2d/frontmatter@0.1.1
  - @m2d/html@1.3.1
  - @m2d/html-node@0.2.1
  - @m2d/image@1.6.2
  - @m2d/image-node@0.1.4
  - @m2d/list@0.0.13
  - @m2d/mermaid@1.3.3
  - @m2d/mermaid-node@0.1.4
  - @m2d/table@0.2.1

## 1.7.1

### Patch Changes

- Updated dependencies [[`657e9e3`](https://github.com/md2docx/md2docx/commit/657e9e319a2dcd72abb35ed99ec8e539ff93372f), [`7ed174f`](https://github.com/md2docx/md2docx/commit/7ed174fad69db7458b7bd59f2a926432146e7433)]:
  - @m2d/html@1.3.0
  - @m2d/html-node@0.2.0
  - @m2d/table@0.2.0
  - @m2d/image@1.6.1

## 1.7.0

### Minor Changes

- [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0) Thanks [@mayank1513](https://github.com/mayank1513)! - - Add native front-matter metadata extraction to map Markdown YAML/TOML metadata directly to Word document properties (`title`, `creator`, `description`, `subject`, `keywords`).
  - Add dedicated zero-dependency `@m2d/frontmatter` plugin with quote-aware YAML and basic TOML parsing, prototype safety, and pluggable parser hooks.
  - Wire `@m2d/frontmatter` into `@m2d/remark-docx`, `@m2d/remark-docx-node`, and `mdast2docx/plugins`.
  - Deprecate `IPlugin.root`: Use `IPlugin.preprocess(tree, definitions, docxProps)` instead to inspect the AST and configure document-level properties.

### Patch Changes

- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`696b379`](https://github.com/md2docx/md2docx/commit/696b3791a4dd9fc21ae6cb9ba1d40d18f0a0a7c7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0
  - @m2d/frontmatter@0.1.0
  - @m2d/html@1.2.1
  - @m2d/html-node@0.1.1
  - @m2d/image@1.6.1
  - @m2d/image-node@0.1.3
  - @m2d/list@0.0.12
  - @m2d/math@0.1.2
  - @m2d/mermaid@1.3.2
  - @m2d/mermaid-node@0.1.3
  - @m2d/table@0.1.4

## 1.6.4

### Patch Changes

- [`692eb67`](https://github.com/md2docx/md2docx/commit/692eb67792c9af1b2e86c25e4df73ba04b8b5ab7) Thanks [@mayank1513](https://github.com/mayank1513)! - Implement `@m2d/html-node` with linkedom for server-side HTML-in-Markdown conversion, extract `createHtmlPlugin` in `@m2d/html`, and wire `nodeHtmlPlugin` into `@m2d/remark-docx-node`.

- [`327f0e9`](https://github.com/md2docx/md2docx/commit/327f0e940566bd04fcd9035a7b3d2673729c6e77) Thanks [@mayank1513](https://github.com/mayank1513)! - Decouple `@m2d/remark-docx` and `@m2d/remark-docx-node` from `mdast2docx` to eliminate transitive native/Node dependencies (`sharp`, `linkedom`) in browser environments. Move Node-side plugins in `mdast2docx` to optional `peerDependencies`. Add FAQ and diagram limitations for `@m2d/mermaid-node`.
- Updated dependencies [[`692eb67`](https://github.com/md2docx/md2docx/commit/692eb67792c9af1b2e86c25e4df73ba04b8b5ab7), [`327f0e9`](https://github.com/md2docx/md2docx/commit/327f0e940566bd04fcd9035a7b3d2673729c6e77), [`3c13b5c`](https://github.com/md2docx/md2docx/commit/3c13b5c081d49989d229afdc762e924c77c2101c)]:
  - @m2d/html-node@0.1.0
  - @m2d/html@1.2.0
  - @m2d/mermaid-node@0.1.2
  - @m2d/image@1.6.0
  - @m2d/image-node@0.1.2
  - @m2d/table@0.1.3

## 1.6.3

### Patch Changes

- [`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f) Thanks [@mayank1513](https://github.com/mayank1513)! - Extract persistent caching engine into `@m2d/cache` and re-export from `@m2d/core/cache` with deprecation notice for non-breaking backward compatibility.
- Updated dependencies [[`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f), [`0dcccbf`](https://github.com/md2docx/md2docx/commit/0dcccbf511b31f717f694a38666c62a8aeb69db7), [`26e9209`](https://github.com/md2docx/md2docx/commit/26e9209d72fcb6ad24ddaaed64808ba17533add9), [`e7c0905`](https://github.com/md2docx/md2docx/commit/e7c090588695e8a58b6ed3a44599de50662395c6), [`c1d2a1f`](https://github.com/md2docx/md2docx/commit/c1d2a1fb4713a7f29b6fbf099daf1fe2e94cf9bd), [`d4468e2`](https://github.com/md2docx/md2docx/commit/d4468e252b27042551924197d7a9286d94ad1e73)]:
  - @m2d/cache@0.1.0
  - @m2d/core@1.8.1
  - @m2d/image@1.5.1
  - @m2d/mermaid@1.3.1
  - @m2d/image-node@0.1.1
  - @m2d/mermaid-node@0.1.1
  - @m2d/html@1.1.13
  - @m2d/list@0.0.11
  - @m2d/math@0.1.1
  - @m2d/table@0.1.3

## 1.6.2

### Patch Changes

- [`8456f9d`](https://github.com/md2docx/md2docx/commit/8456f9d12d822c457030c0c009cb9c45168460fc) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `@m2d/image-node` as a dedicated server-side image rasterization plugin using `sharp` for fast local/remote image and SVG rendering, and re-export `nodeImagePlugin` from `mdast2docx`.

- [`f84b3eb`](https://github.com/md2docx/md2docx/commit/f84b3eb912c6d162ab3fd8775fb64be21a86edf5) Thanks [@mayank1513](https://github.com/mayank1513)! - Add `@m2d/mermaid-node` package using `beautiful-mermaid` for server-side Mermaid diagram rendering with zero DOM dependencies.
- Updated dependencies [[`98b766d`](https://github.com/md2docx/md2docx/commit/98b766de14a9150bdd4524c0bd18c3b849347187), [`c0a19a9`](https://github.com/md2docx/md2docx/commit/c0a19a95bff499fbfd9275df0d3f9efac99abf80), [`eafade1`](https://github.com/md2docx/md2docx/commit/eafade19075419aeb9a01a9d95d636e800a77e03), [`8456f9d`](https://github.com/md2docx/md2docx/commit/8456f9d12d822c457030c0c009cb9c45168460fc), [`1dab971`](https://github.com/md2docx/md2docx/commit/1dab971b8f05d71ef87de9f8a93f89af9b7f2a37), [`f84b3eb`](https://github.com/md2docx/md2docx/commit/f84b3eb912c6d162ab3fd8775fb64be21a86edf5), [`e5858a2`](https://github.com/md2docx/md2docx/commit/e5858a235b61ffc8e5b9d3b375115373633cf3e7), [`325ee92`](https://github.com/md2docx/md2docx/commit/325ee92ee600c29340898b52a70bb78a3b08a3cb), [`c58d49e`](https://github.com/md2docx/md2docx/commit/c58d49e284c1b87c4dbb78921d52ec20fb248f39), [`9318c34`](https://github.com/md2docx/md2docx/commit/9318c34ee45a974c09390ef103607b9204aa6b61), [`8456f9d`](https://github.com/md2docx/md2docx/commit/8456f9d12d822c457030c0c009cb9c45168460fc), [`8456f9d`](https://github.com/md2docx/md2docx/commit/8456f9d12d822c457030c0c009cb9c45168460fc), [`3440941`](https://github.com/md2docx/md2docx/commit/34409418fb76ce9d9e74daf82356489f3d62fe78), [`041e825`](https://github.com/md2docx/md2docx/commit/041e825d170832d27dfdeddc816b4d791533f8db), [`934e973`](https://github.com/md2docx/md2docx/commit/934e973a49abdbf8ff478f1a40b366515a42ca59), [`ca6042c`](https://github.com/md2docx/md2docx/commit/ca6042cdf028029bf886e47874c664c41f250b9a), [`c9acf5a`](https://github.com/md2docx/md2docx/commit/c9acf5adcb174184bc08be400eac424057ed109f), [`c145283`](https://github.com/md2docx/md2docx/commit/c1452834d617640a36915cb32087c7dfd70b5918), [`bcac5c4`](https://github.com/md2docx/md2docx/commit/bcac5c463cb3b44116cbf4a553162dd08197ad5a), [`aee6baf`](https://github.com/md2docx/md2docx/commit/aee6baf3da46e1dc4b5428e5c4469719d90b51cf)]:
  - @m2d/core@1.8.0
  - @m2d/image@1.5.0
  - @m2d/mermaid@1.3.0
  - @m2d/image-node@0.1.0
  - @m2d/mermaid-node@0.1.0
  - @m2d/html@1.1.12
  - @m2d/math@0.1.0
  - @m2d/list@0.0.10
  - @m2d/table@0.1.2

## 1.6.1

### Patch Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/core: 1.7.0 → 1.7.1

  **Patch Changes**
  - Fix potential crash when footnote definition is undefined

  ### @m2d/html: 1.1.10 → 1.1.11

  **Patch Changes**
  - Prevent hard failure when parsing content with invalid html tags

  ### @m2d/image: 1.4.0 → 1.4.1

  ### @m2d/list: 0.0.8 → 0.0.9

  **Patch Changes**
  - fix(list): restart ordered lists at `1.` instead of continuing numbering across lists

## 1.6.0

### Minor Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/image: 1.3.2 → 1.4.0

  **Minor Changes**
  - ✨ Added `quality` option for image conversion.
  - Defaults to **0.92**.
  - Used only when conversion is required **and** the output format is lossy (e.g., JPEG).

  **Patch Changes**
  - Improve SVG → image conversion by preferring **OffscreenCanvas** over `<canvas>` when available.
  - OffscreenCanvas advantages:
  - Runs in worker contexts → avoids blocking the main thread during rasterization.
  - Provides more consistent and reliable Blob generation compared to `HTMLCanvasElement.toBlob`.
  - Better performance for large or complex SVGs.
  - Fallback to `<canvas>` remains for browsers without OffscreenCanvas support (e.g., Safari).

## 1.5.1

### Patch Changes

- 780e66a: Fix exports

## 1.5.0

### Minor Changes

- dcae066: The following @m2d/\* dependencies were upgraded:

  ### @m2d/core: 1.5.0 → 1.7.0

  **Minor Changes**
  - Add footnoteProps to ISectionProps for custom footnote styling
  - Add blockquote styling with left indent and border.
  - Indent: left `720`, hanging `360`
  - Border: inset left border (`size: 20`, `space: 14`, `color: aaaaaa`)
  - Produces visually distinct blockquotes with proper formatting

  **Patch Changes**
  - Fix stableSerialize to properly pass ignoreKeys parameter to getSerializableKeys function. Possibly leading to minor performance enhancement
  - Fixes issue parsing markdown with multiple footnotes

  ### @m2d/image: 1.3.1 → 1.3.2

  **Patch Changes**
  - Remove `bmp` and `gif` fallback formats. These formats are not well supported on canvas, causing issues with our Canvas-based fallback conversion.

  ### @m2d/table: 0.0.7 → 0.1.1

  **Minor Changes**
  - Enhanced cell styling API with full docx.js integration and comprehensive formatting options
  - Added `IFirstRowCellProps` and `ICellProps` interfaces with complete docx.js styling support
  - Introduced `data` property providing full access to docx.js `IParagraphOptions` and `IRunOptions`
  - Support for comprehensive text formatting: fonts, colors, sizes, bold, italics, underline, etc.
  - Advanced paragraph styling: alignment, spacing, indentation, numbering, bullets
  - Code block support with `pre` property for monospace formatting
  - Deprecated direct `alignment` property in favor of `data.alignment`
  - Enhanced documentation with detailed styling examples and docx.js integration guide
  - Maintained backward compatibility with existing configurations

  **Patch Changes**
  - Remove deprecated alignment property from default firstRowCellProps
  - fix: prevent variable reuse in table cell traversal
  - Fixes [#14](https://github.com/md2docx/core/issues/14)
  - Root cause: typo + missing `const` in `for (...)` loop caused accidental reuse of function arg (`node`).
  - Fix: added `const` keyword and renamed the inner loop variable to avoid scope collision.

## 1.4.2

### Patch Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/html: 1.1.8 → 1.1.10

  **Patch Changes**
  - fix text alignment
  - Fix: fix an edge case where build might fail if the mermaid or similar plugin comes before htmlPlugin

## 1.4.1

### Patch Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/html: 1.1.7 → 1.1.8

  **Patch Changes**
  - Fix HTML parsing issues in case of empty tags.

## 1.4.0

### Minor Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/core: 1.4.2 → 1.5.0

  **Minor Changes**
  - feat: add trimInnerSpaces option to section processing for whitespace normalization

  **Patch Changes**
  - Attempt to keep entire code block on same page.
  - feat/utils: add mergeOptions function for deep merging user and default options

  ### @m2d/table: 0.0.6 → 0.0.7

  **Minor Changes**
  - Support block elements inside table cell, e.g., table inside table

  **Patch Changes**
  - refactor: enhance table plugin options merging and alignment handling - headers can now be aligned independent of rest of table
  - Update types

## 1.3.5

### Patch Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/math: 0.0.5 → 0.0.6

  **Patch Changes**
  - Keep enough metadata for JSX creation.
  - Upgrade core package to v1

## 1.3.4

### Patch Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/html: 1.1.6 → 1.1.7

  **Patch Changes**
  - fix: td or th tags should be lowercase

## 1.3.3

### Patch Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/html: 1.1.5 → 1.1.6

  **Patch Changes**
  - Fix tags

## 1.3.2

### Patch Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/html: 1.1.3 → 1.1.5

  **Patch Changes**
  - fix: INPUT element style parsing
  - fix: Extract styles in createFragmentWithParentNodes as well to avoid misleading data.

## 1.3.1

### Patch Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/core: 1.4.1 → 1.4.2

  **Patch Changes**
  - Expand data type to handle more of HTML Input element data.

  ### @m2d/html: 1.1.2 → 1.1.3

  **Patch Changes**
  - fix: Improve HTML Input element handling
  - Update types

## 1.3.0

### Minor Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/core: 1.2.0 → 1.4.1

  **Minor Changes**
  - Refactored `createPersistentCache` to accept a `config` object for optional settings.
  - **In-memory cache sharing**: Pass a shared cache object to coordinate between modules or tabs.
  - **Configurable cache strategies**:
  - `cacheTarget`: choose where data is stored — RAM, IndexedDB, or both.
  - `parallel`: race compute and read to optimize latency.
  - Update types to ensure sufficient data for converting to jsx
  - refactor plugin interface to update postprocess hook. Since there is very limited scope for utilizing the document object once creted, we are moving the postprocess hook to be called just before creating the document object. It gets list of sections which can be finished up just before converting to docx.

  **Patch Changes**
  - Better type safety and minor rename cacheTarget to cacheMode
  - fix: Bring back the Extended Node support and default to EmptyNode
  - Simplify types.
  - fix: Update types for supporting HTML and advanced tables
  - fix tag types in node data

  ### @m2d/emoji: 0.1.2 → 0.1.3

  _No changelog available._

  ### @m2d/html: 1.0.3 → 1.1.2

  **Minor Changes**
  - Support block node inside table cells. Add tag to data for easy JSX creation

  **Patch Changes**
  - fix advanced table handling
  - fix: empty HTML table cells

  ### @m2d/image: 1.2.0 → 1.3.1

  **Minor Changes**
  - Added support for optimized in-memory caching of resolved image data.
  - Introduced `cacheConfig.cache` option to share or inject a memory cache instance across multiple plugin invocations.
  - Consumers can now fine-tune cache behavior using `cacheConfig.parallel` (to avoid redundant parallel resolutions) and `cacheConfig.cacheMode` (choose between `"memory"`, `"idb"`, or `"both"`).
  - Enhances image resolution performance in multi-page or repeated image scenarios, especially when used across sessions or documents.

  **Patch Changes**
  - provide cache field to avoid entire cacheConfig option for simple cache sharing optimizations.
  - Store type in \_type for conversion to JSX

  ### @m2d/list: 0.0.7 → 0.0.8

  **Patch Changes**
  - Ensure enough data is available on node after processing to convert to JSX.

  ### @m2d/mermaid: 1.1.4 → 1.2.2

  **Minor Changes**
  - Added support for optimized in-memory caching of resolved mermaid data.
  - Introduced `cacheConfig.cache` option to share or inject a memory cache instance across multiple plugin invocations.
  - Consumers can now fine-tune cache behavior using `cacheConfig.parallel` (to avoid redundant parallel resolutions) and `cacheConfig.cacheMode` (choose between `"memory"`, `"idb"`, or `"both"`).
  - Enhances mermaid resolution performance in multi-page or repeated mermaid scenarios, especially when used across sessions or documents.

  **Patch Changes**
  - fix: handle edgecase when cache is deleberately set to null.
  - provide cache field to avoid entire cacheConfig option for simple cache sharing optimizations.
  - Update types to be competible with the rest of the ecosystem.

## 1.2.0

### Minor Changes

- The following @m2d/\* dependencies were upgraded:

  ### @m2d/image: 1.1.2 → 1.2.0

  **Minor Changes**
  - Add configurable SVG rendering fixes to improve diagram rendering, particularly for Mermaid pie charts. Extract SVG fixes into a separate exportable function that can be customized through plugin options.

  **Patch Changes**
  - fix: Mermaid title alignment in pie chart

### Patch Changes

- b13abcf: Update image plugin

## 1.1.1

### Patch Changes

- b199e3f: Do cache cleanup in postprocess hook

## 1.1.0

### Minor Changes

- 8aeb718: Add caching to indexeddb

## 1.0.0

### Major Changes

- 5410f96: Upgrade to V1 - @see - https://github.com/md2docx/mdast2docx/discussions/15

## 0.4.3

### Patch Changes

- 9a33851: Update types and add image placeholder option

## 0.4.2

### Patch Changes

- 8eeb789: Enhance: Allow to provide placeholder image when not able to fetch image or some error.

## 0.4.1

### Patch Changes

- 71cec57: fix types

## 0.4.0

### Minor Changes

- a942bef: Add mermaidPlugin and improve image and html processing

## 0.3.6

### Patch Changes

- f1cab43: Make docx as dependency instead of peer-dependency

## 0.3.5

### Patch Changes

- f24fdf2: Fix the workspace:\* deps
- Updated dependencies [f24fdf2]
  - @m2d/core@0.0.3
  - @m2d/html@0.0.3
  - @m2d/image@0.0.3
  - @m2d/list@0.0.3
  - @m2d/math@0.0.3
  - @m2d/table@0.0.3

## 0.3.4

### Patch Changes

- ba94e11: Fix deps

## 0.3.3

### Patch Changes

- 2673cbc: Update dependencies
- Updated dependencies [2673cbc]
- Updated dependencies [b14ade1]
  - @m2d/core@0.0.1
  - @m2d/html@0.0.1
  - @m2d/image@0.0.1
  - @m2d/list@0.0.1
  - @m2d/math@0.0.1
  - @m2d/table@0.0.1

## 0.3.2

### Patch Changes

- 2bd9f79: Fix package versions

## 0.3.1

### Patch Changes

- 66454f4: Use scooped packages.

## 0.3.0

### Minor Changes

- 584ceec: Add preprocess function to plugins. This will allow for pre-processing the MDAST before conversion.

## 0.2.0

### Minor Changes

- 3216d1e: Add experimental support for html

### Patch Changes

- 8cdd4c0: Use docx in place of @mayank1513/docx as updates accepted by docx
- 294d9d9: Allow passing custom image resolver

## 0.1.0

### Minor Changes

- 1e7121b: Support multiple image formats for fallback image type.

### Patch Changes

- e64c600: Improve Math parsing with latex

## 0.0.0

### Minor Changes

- b64200d: Add basic version of mathPlugin - will add support for latex, etc. soon!
- 78640db: Add Plugins for table, list, image

### Patch Changes

- 6c9a42b: First beta release
- bd7b602: Fix internal hyperlinks - create bookmark without #
- 9924936: Support tables - we do not support nested tables as it is not supported by MDAST

## 0.0.1-beta.0

### Patch Changes

- 6c9a42b: First beta release
