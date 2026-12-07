---
"@m2d/core": major
"@m2d/patch": major
"@m2d/remark-docx": major
"@m2d/remark-docx-node": major
"@m2d/cli": major
"@m2d/mermaid-node": major
---

Adopt `ToDocxOptions`, keep `IDocxProps` pure, and remove `@m2d/core/cache` subpath.

- Replaced the 4-argument positional `toDocx` / `toSections` signatures with `ToDocxOptions` (`{ plugins, docxProps, sectionProps, autoLayout, outputType }`).
- Removed `plugins` and `autoLayout` from `IDocxProps` and `DEFAULT_DOCX_PROPS`; updated `IPlugin.preprocess` to pass `autoLayout` as its 4th argument.
- Added `plugins` and `autoLayout` options to `PatchDocxOptions`, `Mdast2DocxPluginProps`, and `Mdast2DocxNodePluginProps`.
- Flattened `@m2d/core/utils` (`utils/index.ts` → `utils.ts`), removed `@m2d/core/cache`, and migrated `@m2d/mermaid-node` to `@m2d/cache`.
