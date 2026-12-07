---
"@m2d/core": patch
"@m2d/table": patch
---

Fix heading bookmark collisions, concurrent `warnOnce` resets, and table font scaling precedence.

- `@m2d/core`: Move `warnOnce.reset()` to `toSections`, deduplicate heading bookmark IDs across sections, and preserve empty-string metadata in `applyYamlMetadata`.
- `@m2d/table`: Store computed font scales in a per-plugin `WeakMap` instead of mutating AST `node.data`, and scale merged cell run options.
