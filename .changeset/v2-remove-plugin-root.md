---
"@m2d/core": major
"@m2d/list": patch
---

- **Breaking (`@m2d/core`)**: Remove deprecated `IPlugin.root` lifecycle hook (use `preprocess(tree, definitions, docxProps)` instead).
- **Feature (`@m2d/core`)**: Export `createInlineProcessor` from `@m2d/core/section`.
- **Refactor (`@m2d/list`)**: Migrate numbering/bullet registration from `root` to `preprocess` with reference deduplication.
