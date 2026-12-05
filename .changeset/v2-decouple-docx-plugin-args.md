---
"@m2d/core": major
"@m2d/code": major
"@m2d/code-lowlight": major
"@m2d/code-shiki": major
"@m2d/emoji": major
"@m2d/image": major
"@m2d/image-node": major
"@m2d/list": major
"@m2d/math": major
"@m2d/table": major
---

**Breaking Change (v2):** Decouple `docx` from `IPlugin.block` and `IPlugin.inline` method signatures.

- Removed the `docx` first argument from `IPlugin["block"]` and `IPlugin["inline"]` in `@m2d/core` (and all official plugins).
- Plugins now import `docx` primitives directly, leveraging `docx@9.15.3+` cross-copy component serialization support (`dolanmiu/docx` #2988) for cleaner module boundaries and better tree-shaking.
- Bumped `docx` peerDependency minimum to `^9.15.3` across workspace packages.
