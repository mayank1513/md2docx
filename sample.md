---

title: "Markdown Syntax Showcase"
description: "A comprehensive reference document demonstrating all Markdown and extended MDAST syntax supported by md2docx."
author: "Mayank Kumar Chaudhari"
date: "2026-10-14"
categories: [Markdown, DOCX, Syntax, Reference]
tags: [md2docx, mdast, docx, unified, remark]
---

# Markdown Syntax Showcase

A comprehensive living document showcasing standard Markdown, GitHub Flavored Markdown (GFM), math, diagrams, tables, and HTML extensions converted into DOCX.

## Table of Contents

- [1. Basic Elements](#1-basic-elements)
  - [Headings](#headings)
  - [Text Formatting](#text-formatting)
  - [Blockquotes](#blockquotes)
  - [Horizontal Rules](#horizontal-rules)
- [2. Lists](#2-lists)
  - [Unordered Lists](#unordered-lists)
  - [Ordered Lists](#ordered-lists)
  - [Nested Lists](#nested-lists)
  - [Mixed Lists](#mixed-lists)
  - [Complex Hierarchies](#complex-hierarchies)
- [3. Code Blocks](#3-code-blocks)
  - [JavaScript / TypeScript](#javascript--typescript)
  - [Python](#python)
  - [JSON](#json)
- [4. Tables](#4-tables)
  - [Standard GFM Table](#standard-gfm-table)
  - [Column Alignments](#column-alignments)
  - [Multi-line and Formatted Cells](#multi-line-and-formatted-cells)
  - [Nested HTML Tables](#nested-html-tables)
- [5. Links and Images](#5-links-and-images)
  - [Hyperlinks](#hyperlinks)
  - [Reference Links](#reference-links)
  - [Images (SVG, PNG, Data URLs)](#images)
  - [HTML Images with Styling](#html-images-with-styling)
- [6. Task Lists (GFM)](#6-task-lists-gfm)
- [7. Footnotes](#7-footnotes)
- [8. Emojis (GFM)](#8-emojis-gfm)
- [9. Math Equations (KaTeX / LaTeX)](#9-math-equations-katex--latex)
  - [Inline Math](#inline-math)
  - [Display Equations](#display-equations)
  - [Matrices and Alignments](#matrices-and-alignments)
- [10. Diagrams (Mermaid)](#10-diagrams-mermaid)
  - [Flowcharts](#flowcharts)
  - [Sequence Diagrams](#sequence-diagrams)
  - [Class Diagrams](#class-diagrams)
  - [State Diagrams](#state-diagrams)
  - [Gantt Charts](#gantt-charts)
  - [Pie Charts](#pie-charts)
  - [Git Graphs](#git-graphs)
  - [Mindmaps](#mindmaps)
  - [Quadrant Charts](#quadrant-charts)
  - [Auto-Fixable Flowchart](#auto-fixable-flowchart)
  - [Failing Diagram Fallback](#failing-diagram-fallback)
- [11. Definition Lists](#11-definition-lists)
- [12. Admonitions & Callouts](#12-admonitions--callouts)
- [13. HTML Elements](#13-html-elements)
  - [Inline Formatting & Badges](#inline-formatting--badges)
  - [Embedded HTML Components](#embedded-html-components)

---

## 1. Basic Elements

### Headings

# Heading 1

## Heading 2

### Heading 3

#### Heading 4

##### Heading 5

###### Heading 6

### Text Formatting

You can emphasize text using **bold**, _italic_, **_bold and italic_**, ~~strikethrough~~, `inline code`, and ==highlighted text==.

- **Bold text**: `**bold**` or `__bold__`
- _Italic text_: `*italic*` or `_italic_`
- _**Bold and Italic**_: `***bold and italic***`
- ~~Strikethrough~~: `~~strikethrough~~`
- Subscript: H~2~O
- Superscript: X^2^
- Underlined: <u>Underlined text</u>

### Blockquotes

> "The Markdown to DOCX engine preserves formatting, layout hierarchy, and typographic fidelity across multiple document sections."
>
> — _md2docx Design Philosophy_

Nested blockquote:

> Outer quote level 1
> > Nested quote level 2
> > > Deeply nested quote level 3

### Horizontal Rules

Three or more hyphens, asterisks, or underscores:

---

## 2. Lists

### Unordered Lists

- Primary Item Alpha
  - Sub-item Alpha-1
  - Sub-item Alpha-2
- Primary Item Beta
- Primary Item Gamma

### Ordered Lists

1. First milestone: Requirement Analysis
2. Second milestone: Monorepo Architecture Setup
3. Third milestone: Multi-package Build & Test Pipeline
4. Fourth milestone: End-to-end Showcase Deployment

### Nested Lists

- Fruits
  - Apple
    - Honeycrisp Apple
    - Granny Smith Apple
  - Citrus
    - Valencia Orange
    - Meyer Lemon
- Vegetables
  - Root
    - Carrot
    - Radish
  - Leafy
    - Spinach
    - Kale

### Mixed Lists

1. Project Phases
   - Planning
     - Requirements gathering
     - Timeline estimation
   - Execution
     - Core engine migration
     - Plugin integration
2. Release & Delivery
   - Documentation
   - NPM Package Publishing

### Complex Hierarchies

#### 🗂 Project Roadmap

- Q1 Goals:
  1. Engine Modernization
     - Tree-shaking support
     - Pure ESM & CJS dual exports
  2. Performance Optimization
     - Fast AST traversal
     - Caching for repeated transforms
- Q2 Goals:
  1. Extended Plugin Ecosystem
     - Native MathML rendering
     - Vector SVG to EMF/WMF embedding

---

## 3. Code Blocks

### JavaScript / TypeScript

```typescript
import { toDocx } from "@m2d/core";
import { unified } from "unified";
import remarkParse from "remark-parse";

export async function convertMarkdown(md: string): Promise<Blob> {
  const tree = unified().use(remarkParse).parse(md);
  return await toDocx(tree, {
    title: "Executive Report",
    creator: "md2docx Engine",
  });
}
```

### Python

```python
def transform_ast(node):
    """Recursively process AST nodes."""
    if not node:
        return None
    for child in node.get("children", []):
        transform_ast(child)
    return node
```

### JSON

```json
{
  "name": "@m2d/core",
  "version": "1.7.1",
  "license": "MIT",
  "engine": "docx"
}
```

---

## 4. Tables

### Standard GFM Table

| Package      | Purpose                        | Category | Status |
| :----------- | :----------------------------- | :------: | -----: |
| `@m2d/core`  | Core MDAST to DOCX engine      |  Engine  | Stable |
| `@m2d/mdast` | Extended AST type declarations |  Types   | Stable |
| `@m2d/html`  | Raw HTML to MDAST nodes        |  Plugin  | Active |
| `@m2d/image` | Image download & embedding     |  Plugin  | Active |
| `@m2d/table` | Advanced table formatting      |  Plugin  | Active |

### Column Alignments

| Left Aligned | Centered Content | Right Aligned |
| :----------- | :--------------: | ------------: |
| Item Alpha   |        42        |       \$19.99 |
| Item Beta    |       128        |      \$149.50 |
| Item Gamma   |       1024       |    \$1,200.00 |

### Multi-line and Formatted Cells

| Metric        | Details                                                                                  | Target     |
| :------------ | :--------------------------------------------------------------------------------------- | :--------- |
| Test Coverage | Unit test coverage for AST conversions.<br>- Core Engine: >95%<br>- Plugin modules: >90% | **95%**    |
| Bundle Size   | Pure tree-shakeable dual ESM/CJS build.<br><em>Optimized with esbuild/tsup</em>          | **< 10KB** |

### Nested HTML Tables

> Embedded HTML table within a blockquote:
>
> <table border="1" style="width: 100%; border-collapse: collapse;">
>   <thead>
>     <tr style="background-color: #f3f4f6;">
>       <th style="padding: 8px;">Feature</th>
>       <th style="padding: 8px;">Support</th>
>       <th style="padding: 8px;">Notes</th>
>     </tr>
>   </thead>
>   <tbody>
>     <tr>
>       <td style="padding: 8px;">Standard Markdown</td>
>       <td style="padding: 8px;">Full</td>
>       <td style="padding: 8px;">CommonMark compliant</td>
>     </tr>
>     <tr>
>       <td style="padding: 8px;">GFM Extensions</td>
>       <td style="padding: 8px;">Full</td>
>       <td style="padding: 8px;">Tables, task lists, strikethrough, autolinks</td>
>     </tr>
>   </tbody>
> </table>

---

## 5. Links and Images

### Hyperlinks

- [md2docx GitHub Repository](https://github.com/md2docx/md2docx)
- [Official Documentation](https://md2docx.com)
- Autolink: <https://github.com/md2docx/md2docx>
- Email Link: <mailto:contact@mayankchaudhari.com>

### Reference Links

Here is a [reference link to docx][docx-library] and a [reference link to remark][remark-js].

[docx-library]: https://docx.js.org
[remark-js]: https://remark.js.org

### Images

SVG Vector Image:

![Markdown Logo](https://upload.wikimedia.org/wikipedia/commons/4/48/Markdown-mark.svg)

PNG Bitmap Image:

![GitHub Logo](https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png)

Base64 Data URL Image:
![Yellow Dot](data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAYElEQVQYV2NkgIL//xmCgcxMIHaGCu0F0tMZGRnWgviMIAKoqANIlcM0odGtQMU1jEBFPkCJzTgUwYS9QAoPAHn2BBQeBCn8AFTET0DhR5IUEm21J9DabQQ9Q3TwEBvgACT3J/F3uWU/AAAAAElFTkSuQmCC)

Failing Image (Default `errorMode: "warn"` fallback):
![Broken Remote Image](https://example.com/non-existent-broken-image-404.png)

### HTML Images with Styling

<p align="center">
  <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAYElEQVQYV2NkgIL//xmCgcxMIHaGCu0F0tMZGRnWgviMIAKoqANIlcM0odGtQMU1jEBFPkCJzTgUwYS9QAoPAHn2BBQeBCn8AFTET0DhR5IUEm21J9DabQQ9Q3TwEBvgACT3J/F3uWU/AAAAAElFTkSuQmCC" alt="Sample Dot" width="80" height="80" style="border-radius: 8px;" />
</p>

---

## 6. Task Lists (GFM)

- [x] Initial monorepo scaffolding
- [x] Canonical aliases and package metadata definition
- [x] Foundation AST types (`@m2d/mdast`)
- [x] Core engine implementation (`@m2d/core`)
- [ ] Plugin conversions:
  - [ ] `@m2d/html`
  - [ ] `@m2d/list`
  - [ ] `@m2d/table`
  - [ ] `@m2d/image`
  - [ ] `@m2d/math`
  - [ ] `@m2d/mermaid`
- [ ] End-to-end interactive demo in `apps/web`

---

## 7. Footnotes

Here is a statement requiring citation[^1], and another detail requiring clarification[^2].

Long footnote example with multiple paragraphs[^3].

[^1]: Footnote 1: The conversion is powered by OpenXML and the docx library.
[^2]: Footnote 2: Performance remains under 100ms for standard 20-page documents.
[^3]: Footnote 3: Footnotes can contain multiple paragraphs.

    Subsequent paragraph inside the footnote definition demonstrating indented content blocks.

---

## 8. Emojis (GFM)

:rocket: :sparkles: :fire: :white_check_mark: :art: :wrench: :memo: :zap: :package: :tada:

---

## 9. Math Equations (KaTeX / LaTeX)

### Inline Math

The Pythagorean theorem is defined as $a^2 + b^2 = c^2$. Einstein's energy-mass equivalence is $E = mc^2$.

### Display Equations

$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$

Euler's identity:
$$
e^{i\pi} + 1 = 0
$$

Quadratic formula:
$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

### Matrices and Alignments

$$
\begin{pmatrix}
1 & 0 & 0 \\
0 & 1 & 0 \\
0 & 0 & 1
\end{pmatrix}
$$

$$
\begin{aligned}
f(x) &= (x + 3)^2 \\
&= x^2 + 6x + 9
\end{aligned}
$$

$$
\begin{bmatrix}
a & b \\
c & d
\end{bmatrix}
$$

$$
f(x) = \begin{cases}
x^2 & x \ge 0 \\
-x & x < 0
\end{cases}
$$

---

## 10. Diagrams (Mermaid)

### Flowcharts

```mermaid
graph TD
    A["Markdown Source"] --> B["Unified / Remark Parser"]
    B["Unified / Remark Parser"] --> C["Extended MDAST Tree"]
    C["Extended MDAST Tree"] --> D["Plugin Pipeline"]
    D["Plugin Pipeline"] --> E["@m2d/core Converter"]
    E["@m2d/core Converter"] --> F["docx Document"]
    F["docx Document"] --> G["Packer: Blob / Buffer / Stream"]
```

### Sequence Diagrams

```mermaid
sequenceDiagram
    autonumber
    Client->>Server API: POST /api/docx with Markdown
    Server API->>Unified Engine: Parse AST
    Unified Engine->>Core Converter: toDocx(mdast, props)
    Core Converter->>DOCX Packer: Pack OpenXML Document
    DOCX Packer-->>Server API: Uint8Array Buffer
    Server API-->>Client: 200 OK (application/vnd.openxmlformats...)
```

### Class Diagrams

```mermaid
classDiagram
    class DocumentConverter {
      +toDocx(ast, docxProps, sectionProps)
      -processFootnotes()
      -applyPlugins()
    }
    class IPlugin {
      +root(docxProps)
      +postprocess(sections)
    }
    DocumentConverter o-- IPlugin : executes
```

### State Diagrams

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Parsing : Input received
    Parsing --> Transforming : AST generated
    Transforming --> Packing : Sections resolved
    Packing --> Ready : Buffer compiled
    Ready --> [*]
```

### Gantt Charts

```mermaid
gantt
    title Monorepo Migration Timeline
    dateFormat YYYY-MM-DD
    section Core Packages
    Scaffold & Config         :done, 2026-10-08, 2d
    @m2d/mdast Types          :active, 2026-10-11, 2d
    @m2d/core Engine          :active, 2026-10-12, 2d
    section Demo Application
    Next.js Showcase          :2026-10-14, 2d
    section Plugin Migration
    Plugins 1-6 Migration     :2026-10-16, 5d
```

```mermaid
gantt
    title Q4 Enterprise Platform Release Roadmap
    dateFormat YYYY-MM-DD
    section Architecture & RFCs
    System Design & RFCs      :done, rfc, 2026-10-01, 5d
    AST Schema Stabilization  :done, ast, after rfc, 4d
    Security & Compliance     :done, sec, after rfc, 6d
    section Core Runtime
    Parser & Section Engine   :active, eng, after ast, 7d
    Worker SVG Rasterizer     :active, wrk, after ast, 6d
    Resvg WASM Integration    :wasm, after wrk, 5d
    IndexedDB L2 Cache        :cache, after eng, 4d
    section Plugin Ecosystem
    Mermaid & Math Plugins    :plg1, after eng, 6d
    Tables & AutoLayout       :plg2, after plg1, 5d
    CLI & Node Pipelines      :cli, after plg1, 6d
    section QA & Rollout
    Benchmark Suite           :qa1, after plg2, 4d
    Cross-Platform PDF Audit  :qa2, after cli, 4d
    Production Release        :milestone, rel, after qa2, 1d
```

```mermaid
gantt
    dateFormat YYYY-MM-DD
    section Section
        A task          :a1, 2014-01-01, 30d
        Another task    :after a1, 20d
    section Another
        Task in Another :2014-01-12, 12d
        another task    :24d
```

### Pie Charts

```mermaid
pie title Markdown to DOCX Feature Breakdown
    "Headings & Formatting" : 30
    "Tables & Lists" : 25
    "Mermaid Diagrams" : 20
    "LaTeX Equations" : 15
    "Footnotes & Images" : 10
```

### Git Graphs

```mermaid
gitGraph
    commit id: "Initial Commit"
    branch feature/mdast
    checkout feature/mdast
    commit id: "Add AST Types"
    checkout main
    merge feature/mdast
    branch feature/core
    checkout feature/core
    commit id: "Add Core Engine"
    checkout main
    merge feature/core
```

### Mindmaps

```mermaid
mindmap
  root((md2docx Monorepo))
    Core Engine
      @m2d/core
      @m2d/mdast
    Plugins
      HTML & Rich Text
      Images & Media
      Lists & Tables
      Math & LaTeX
      Mermaid Diagrams
    Apps
      Web Showcase
      Documentation
```

### Quadrant Charts

```mermaid
quadrantChart
    title Technical Architecture Priorities
    x-axis Low Complexity --> High Complexity
    y-axis Low Value --> High Value
    quadrant-1 High Priority / Strategic
    quadrant-2 Quick Wins
    quadrant-3 Revisit Later
    quadrant-4 Architectural Review
    Core AST Types: [0.25, 0.90]
    Core DOCX Conversion: [0.45, 0.95]
    Web Showcase Demo: [0.35, 0.85]
    Custom HTML Embeds: [0.80, 0.60]
```

### Auto-Fixable Flowchart

Flowchart demonstrating auto-repair of unquoted special characters (`:`, `/`, parentheses):

```mermaid
graph TD
    Start[Init: /api/v1/auth] --> Decision{Status: (200 OK)?}
    Decision -->|Success: redirect| Dashboard[User Dashboard]
    Decision -->|Error: 401| Login[Login Page]
```

### Failing Diagram Fallback

Diagram with unrecoverable invalid syntax demonstrating the default `mermaidFallback: "code"` fallback (renders original diagram source in monospace):

```mermaid
graph TD
    A[Start] --> !!! INVALID SYNTAX -- broken tokens ???
    B <<<--->>> C
```

---

## 11. Definition Lists

Term 1
: Definition 1 explaining the concept in detail.

Unified / Remark
: Ecosystem for parsing, transforming, and compiling structured syntax trees.

DOCX
: XML-based Open Packaging Convention file format used by Microsoft Word.

---

## 12. Admonitions & Callouts

> [!NOTE]
> This is an informative callout highlighting important context or reference links.

> [!TIP]
> Use targeted plugins rather than loading unnecessary dependencies to maintain minimal bundle sizes.

> [!IMPORTANT]
> The `toDocx` function returns a Promise and accepts output format targets: `"blob"`, `"buffer"`, or `"arraybuffer"`.

> [!WARNING]
> Ensure remote images use accessible and secure HTTPS URLs when embedding in documents.

> [!CAUTION]
> Avoid circular references when deeply augmenting custom unist nodes.

---

## 13. HTML Elements

### Inline Formatting & Badges

You can use raw HTML tags such as:

- <kbd>Ctrl</kbd> + <kbd>C</kbd> / <kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>
- <mark style="background-color: #fef08a; padding: 2px 6px; border-radius: 4px;">Highlighted text with background</mark>
- Status: <span style="color: #16a34a; font-weight: bold;">● Active</span> / <span style="color: #dc2626; font-weight: bold;">■ Inactive</span>

### Embedded HTML Components

<details>
  <summary><strong>Click to expand advanced technical details</strong></summary>

  <p>The core converter iterates through the Markdown AST, converts phrasing elements to docx <code>TextRun</code> instances, groups block content into <code>Paragraph</code> instances, and organizes sections into a <code>Document</code>.</p>
</details>

### Combining Markdown and HTML

> This is a **blockquote** with an embedded **HTML table**:
>
> <table border="1">
>   <tr>
>     <th>Feature</th>
>     <th>Supported</th>
>     <th>Engine</th>
>   </tr>
>   <tr>
>     <td>Markdown AST</td>
>     <td>✅ Yes</td>
>     <td>Pure Unified / MDAST</td>
>   </tr>
>   <tr>
>     <td>HTML & CSS</td>
>     <td>✅ Yes</td>
>     <td><code>@m2d/html</code> / <code>@m2d/html-node</code></td>
>   </tr>
> </table>

### Custom Styling via `<style>` Blocks

<style>
  table {
    border-collapse: collapse;
    width: 100%;
  }
  th, td {
    border: 1px solid red;
    padding: 8px;
    text-align: left;
  }
  th {
    background-color: #f2f2f2;
  }
</style>

The `<style>` block above is automatically parsed by `@m2d/html` and `@m2d/html-node`, customizing table borders, cell padding, and header shading (`#f2f2f2`) across the document.

---

## 14. Custom Directives (MDX)

Embedding custom components:

```mdx
<MyComponent title="Hello World" />
```

---

## 15. Multi-Section & Layout Edge Cases (`@m2d/remark-section`)

```section
orientation: landscape
type: nextPage
header: "**Landscape Appendix** — Wide Data Matrix"
footer: "Page Layout Demo"
```

### Landscape Wide Table (`~~~section` YAML)

| Service          | Region     | P50 (ms) | P95 (ms) | P99 (ms) | Throughput (ops/s) | Error Rate | Status  |
| :--------------- | :--------- | :------: | :------: | :------: | :----------------: | :--------: | :------ |
| AST Parser       | us-east-1  |   1.1    |   2.4    |   4.8    |       18,400       |   0.00%    | Healthy |
| DOCX Compiler    | eu-west-1  |   3.4    |   7.2    |   12.1   |       9,250        |   0.01%    | Healthy |
| Template Patcher | ap-south-1 |   4.9    |   9.8    |   16.5   |       6,100        |   0.00%    | Healthy |

```layout
orientation: portrait
pageSize: LETTER
useTitle: false
header: false
footer: false
```

# Consecutive Section Without Loose Content (`~~~layout`, `useTitle: false`, `header/footer: false`)

This section immediately follows the landscape section (verifying no double section break / blank page), switches to US Letter portrait, maps `#` to `Heading 1` (`useTitle: false`), and explicitly suppresses inherited headers and footers.

```section
{
  "orientation": "portrait",
  "margin": { "top": 720, "right": 720, "bottom": 720, "left": 720 },
  "type": "nextPage"
}
```

### JSON Fence With Narrow Margins (`0.5 in` = `720` twips)

This section uses JSON syntax for nested `margin` attributes.

```section
type: continuous
```

### Continuous Section Break

This content continues on the same page (`type: continuous`) before returning to trailing default layout.

### Wide Telemetry Matrix (Auto-Layout Candidate)

> Enable `autoLayout: { enabled: true, autoScaleFont: true, autoRotate: true, autoResize: true }` (via `docxProps.autoLayout` or `tablePlugin({ layout })`) to automatically scale font size, rotate to Landscape, or resize to A3 when a table exceeds the printable width.

| Service          | Region       | Env  | P50 (ms) | P95 (ms) | P99 (ms) |  RPS   | Error % | CPU % | Mem (MB) | Queue | Retries |  SLA   | Owner      |
| :--------------- | :----------- | :--: | :------: | :------: | :------: | :----: | :-----: | :---: | :------: | :---: | :-----: | :----: | :--------- |
| `ast-parser`     | `us-east-1`  | prod |   1.1    |   2.4    |   4.8    | 18,400 |  0.00%  |  28%  |   256    |   0   |    0    | 99.99% | Core       |
| `docx-compiler`  | `eu-west-1`  | prod |   3.4    |   7.2    |   12.1   | 9,250  |  0.01%  |  46%  |   512    |   4   |    1    | 99.95% | Platform   |
| `template-patch` | `ap-south-1` | prod |   4.9    |   9.8    |   16.5   | 6,100  |  0.00%  |  39%  |   384    |   1   |    0    | 99.99% | Enterprise |

---

<p align="center"><em>Markdown Syntax Showcase — Prepared for md2docx Monorepo</em></p>
