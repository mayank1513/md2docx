---
"@m2d/code-shiki": major
"@m2d/mermaid": major
"@m2d/image-node": major
"@m2d/remark-docx-node": patch
---

Move heavy/native plugin engines (`shiki`, `mermaid`, `sharp`) to `peerDependencies` and clean up `@m2d/remark-docx-node` peers.

- Moved `shiki` (`^4.6.0`) in `@m2d/code-shiki`, `mermaid` (`^12.4.1`) in `@m2d/mermaid`, and `sharp` (`^0.35.6`) in `@m2d/image-node` from `dependencies` to `peerDependencies` so consumers can upgrade them independently and avoid duplicate bundles/native binaries.
- Removed redundant `docx` from `peerDependencies` in `@m2d/remark-docx-node` (already declared in `dependencies`, matching `@m2d/remark-docx`).
