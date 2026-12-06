---
"@m2d/core": minor
"@m2d/table": minor
"@m2d/image": minor
---

Add adaptive page layout (`AutoLayoutOptions`) across `@m2d/core`, `@m2d/table`, and `@m2d/image`.

- Added `AutoLayoutOptions`, `ContentLayoutMetrics`, `getSectionPrintableWidth`, `resolveAutoLayout`, and `applyAutoLayout` (with `SectionNode` splitting) in `@m2d/core/utils`.
- Wired `layout?: AutoLayoutOptions` into `tablePlugin` and `imagePlugin`, merging plugin overrides over root `autoLayout` via `mergeOptions`.
