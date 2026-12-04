# @m2d/md2docx

## 0.2.1

### Patch Changes

- Updated dependencies []:
  - @m2d/remark-docx@1.6.1

## 0.2.0

### Minor Changes

- [#25](https://github.com/md2docx/md2docx/pull/25) [`6effeb9`](https://github.com/md2docx/md2docx/commit/6effeb979bcd0c459963e61917b86ef4c16157f7) Thanks [@mayank1513](https://github.com/mayank1513)! - - Wire `@m2d/code` syntax highlighting plugin by default into `remark-docx` and `remark-docx-node`
  - Support passing `false` in `pluginProps` (e.g. `code: false`, `mermaid: false`, `table: false`) to cleanly disable any default plugin
  - Support seamless custom plugin substitution by passing `pluginProps: { [pluginName]: false }` alongside `sectionProps: { plugins: [...] }`
  - Remove legacy `undefined` argument when invoking `frontmatterPlugin` and align `Mdast2DocxPluginProps['frontmatter']` type to `Parameters<typeof frontmatterPlugin>[0]`
  - Simplify default plugin instantiation into a declarative iteration loop

### Patch Changes

- Updated dependencies [[`6effeb9`](https://github.com/md2docx/md2docx/commit/6effeb979bcd0c459963e61917b86ef4c16157f7)]:
  - @m2d/remark-docx@1.6.0

## 0.1.4

### Patch Changes

- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0)]:
  - @m2d/core@1.10.0
  - @m2d/remark-docx@1.5.2

## 0.1.3

### Patch Changes

- Updated dependencies []:
  - @m2d/remark-docx@1.5.1

## 0.1.2

### Patch Changes

- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0
  - @m2d/remark-docx@1.5.0

## 0.1.1

### Patch Changes

- Updated dependencies [[`327f0e9`](https://github.com/md2docx/md2docx/commit/327f0e940566bd04fcd9035a7b3d2673729c6e77)]:
  - @m2d/remark-docx@1.4.0

## 0.1.0

### Minor Changes

- [`cfdd36d`](https://github.com/md2docx/md2docx/commit/cfdd36d2a34e1d8fbc3dc767d12faafc40c440f0) Thanks [@mayank1513](https://github.com/mayank1513)! - Migrate batteries-included `@m2d/md2docx` package into monorepo with full Unified and remark-docx integration.

### Patch Changes

- Updated dependencies [[`a8966a0`](https://github.com/md2docx/md2docx/commit/a8966a02d2e7afb9900e12c7c03ae528667391e9), [`d33226e`](https://github.com/md2docx/md2docx/commit/d33226ef580341accbd98277b6c5a84aebff5c51), [`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f), [`0dcccbf`](https://github.com/md2docx/md2docx/commit/0dcccbf511b31f717f694a38666c62a8aeb69db7), [`c1d2a1f`](https://github.com/md2docx/md2docx/commit/c1d2a1fb4713a7f29b6fbf099daf1fe2e94cf9bd), [`d4468e2`](https://github.com/md2docx/md2docx/commit/d4468e252b27042551924197d7a9286d94ad1e73)]:
  - @m2d/remark-docx@1.3.0
  - @m2d/core@1.8.1
