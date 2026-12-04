---
"@m2d/math": patch
---

Route unsupported LaTeX math environments (`environment` / `mathenv`) through `errorMode` (`"warn"`, `"raw"`, or `"throw"`) instead of silently producing empty `<m:oMath/>` equations.
