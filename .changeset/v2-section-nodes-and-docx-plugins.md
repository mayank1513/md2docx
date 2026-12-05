---
"@m2d/core": major
"@m2d/mdast": major
"@m2d/remark-section": minor
"@m2d/patch": major
"@m2d/remark-docx": major
"@m2d/remark-docx-node": major
"@m2d/md2docx": major
"@m2d/cli": major
---

**Section-Native Multi-Section Compilation & Document-Level Plugins**

- **`@m2d/mdast`**: Added `SectionNode` (`type: "section"`) and `SectionData`, and augmented `mdast` `RootContentMap` (disallowing nested `SectionNode`s).
- **`@m2d/core`**:
  - **Breaking**: Removed the deprecated `{ ast, props }[]` array input from `toDocx` and removed `definitionsScope`. `toDocx` now accepts a single `Root` tree containing `SectionNode`s and compiles via `toSections` (supporting plugin-wrapped `SectionNode`s during `preprocess` and `headerAst`/`footerAst: false` suppression).
  - **Breaking**: Moved `plugins` from `ISectionProps` to `IDocxProps`.
  - Added `mergeSections` (`toMultiSectionAst`) in `@m2d/core/utils` for migrating `{ ast, props }[]` arrays, and collision-free footnote offseting across sequential `toSections` calls sharing a `footnotes` map.
- **`@m2d/remark-section`**: Initial release of the `remarkSection` (`remarkLayout`) plugin supporting `~~~section` and `~~~layout` fences with simple YAML, JSON, and custom `parser` options.
- **`@m2d/patch`, `@m2d/remark-docx`, `@m2d/remark-docx-node`, `@m2d/md2docx`, `@m2d/cli`**: **Breaking**: Moved `plugins` from `sectionProps` to `docxProps` (callers passing `sectionProps.plugins` must pass `docxProps.plugins` instead).
