# @m2d/patch

## 2.0.0

### Major Changes

- [#30](https://github.com/md2docx/md2docx/pull/30) [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3) Thanks [@mayank1513](https://github.com/mayank1513)! - **Section-Native Multi-Section Compilation & Document-Level Plugins**
  
  - **`@m2d/mdast`**: Added `SectionNode` (`type: "section"`) and `SectionData`, and augmented `mdast` `RootContentMap` (disallowing nested `SectionNode`s).
  - **`@m2d/core`**:
    - **Breaking**: Removed `toSection`, the deprecated `{ ast, props }[]` array input, and `definitionsScope`. `toDocx` now accepts a single `Root` tree containing `SectionNode`s and delegates to `toSections(root, docxProps, sectionProps, footnotes)`, which returns `IPropertiesOptions` (`{ ...docProps, footnotes, sections }`) ready for `new Document(...)` (with `headerAst`/`footerAst: false` suppression).
    - **Breaking**: Moved `plugins` from `ISectionProps` to `IDocxProps` and renamed `defaultSectionProps` to `sectionProps`.
    - Added `mergeSections` (`toMultiSectionAst`) in `@m2d/core/utils` for migrating `{ ast, props }[]` arrays, and collision-free footnote offsetting across sequential `toSections` calls sharing a `footnotes` map.
  - **`@m2d/remark-section`**: Initial release of the `remarkSection` (`remarkLayout`) plugin supporting `~~~section` and `~~~layout` fences with simple YAML, JSON, custom `parser`, `onError` diagnostics, and normalized landscape dimensions for `docx`.
  - **`@m2d/patch`**: **Breaking**: Moved `plugins` from `sectionProps` to `docxProps`; added `<w:sectPr>` section-break support for `SectionNode`s inside `PatchType.DOCUMENT` and exported shared `patchMarkdownDocx`.
  - **`@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/md2docx`, `@m2d/cli`**: **Breaking**: Moved `plugins` from `sectionProps` to `docxProps`; wired `@m2d/remark-section` (`~~~section` / `~~~layout`) into `@m2d/md2docx` and `@m2d/cli`.

- [#30](https://github.com/md2docx/md2docx/pull/30) [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969) Thanks [@mayank1513](https://github.com/mayank1513)! - Adopt `ToDocxOptions`, keep `IDocxProps` pure, and remove `@m2d/core/cache` subpath.
  
  - Replaced the 4-argument positional `toDocx` / `toSections` signatures with `ToDocxOptions` (`{ plugins, docxProps, sectionProps, autoLayout, outputType }`).
  - Removed `plugins` and `autoLayout` from `IDocxProps` and `DEFAULT_DOCX_PROPS`; updated `IPlugin.preprocess` to pass `autoLayout` as its 4th argument.
  - Added `plugins` and `autoLayout` options to `PatchDocxOptions`, `Mdast2DocxPluginProps`, and `Mdast2DocxNodePluginProps`.
  - Flattened `@m2d/core/utils` (`utils/index.ts` → `utils.ts`), removed `@m2d/core/cache`, and migrated `@m2d/mermaid-node` to `@m2d/cache`.

### Minor Changes

- [`4d4ed8a`](https://github.com/md2docx/md2docx/commit/4d4ed8ad8eb19728771c03caba09268f6c235bd3) Thanks [@mayank1513](https://github.com/mayank1513)! - Initial release of `@m2d/patch`: AST-only DOCX template patching (`patchDocx`, `detectPlaceholders`, `PatchType.DOCUMENT` / `PatchType.PARAGRAPH`) with plugin, footnote, and numbering support.

### Patch Changes

- Updated dependencies [[`31526cb`](https://github.com/md2docx/md2docx/commit/31526cb80208833f545b7717a73be4c707c4a68a), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969), [`99e2af2`](https://github.com/md2docx/md2docx/commit/99e2af2d6542991c09bb722f4713742daad59ed9), [`b343c19`](https://github.com/md2docx/md2docx/commit/b343c1942f97daebf255e68986b71ea144374af2), [`86a7798`](https://github.com/md2docx/md2docx/commit/86a779846e0adf909196d6f95ddcbb64b335c7f3), [`0e8263a`](https://github.com/md2docx/md2docx/commit/0e8263a36328079c35faeefd5a8b878a5a57c969)]:
  - @m2d/core@2.0.0
