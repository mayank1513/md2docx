# @m2d/cli

## 1.1.1

### Patch Changes

- Updated dependencies []:
  - @m2d/remark-docx-node@0.3.1

## 1.1.0

### Minor Changes

- [#25](https://github.com/md2docx/md2docx/pull/25) [`9f36380`](https://github.com/md2docx/md2docx/commit/9f36380247a05c783e675bbe122898c9bdcdfa08) Thanks [@mayank1513](https://github.com/mayank1513)! - Enable syntax-highlighted code blocks out of the box for CLI markdown conversions via `@m2d/remark-docx-node`.

### Patch Changes

- Updated dependencies [[`6effeb9`](https://github.com/md2docx/md2docx/commit/6effeb979bcd0c459963e61917b86ef4c16157f7)]:
  - @m2d/remark-docx-node@0.3.0

## 1.0.2

### Patch Changes

- Updated dependencies [[`127b9fc`](https://github.com/md2docx/md2docx/commit/127b9fc651a381e4edbfb1a5a188cec5beb305c0)]:
  - @m2d/core@1.10.0
  - @m2d/remark-docx-node@0.2.2

## 1.0.1

### Patch Changes

- Updated dependencies []:
  - @m2d/remark-docx-node@0.2.1

## 1.0.0

### Major Changes

- [`d4ce59b`](https://github.com/md2docx/md2docx/commit/d4ce59bf6c2b915c70c902d1122687d31ae5f7c7) Thanks [@mayank1513](https://github.com/mayank1513)! - - **BREAKING CHANGE**: Removed `shared` and `SharedOptions` from package exports.
  - Exported programmatic file runner as `toDocxFile` with `ToDocxFileOptions` interface.
  - Fix CLI binary execution when invoked via `pnpx`, `npx`, or binary shims.
  - Add `--debug` and `--log-level` flags with detailed diagnostics using `@turboforge/cli-kit` structured logger.
  - Add support for `--flag=value` parameter syntax.

### Patch Changes

- Updated dependencies [[`688a94d`](https://github.com/md2docx/md2docx/commit/688a94d7f6ae5a5ff093235845c66a85bf9a87d8), [`47ac4c7`](https://github.com/md2docx/md2docx/commit/47ac4c770343ff292107d37acc9b491ab0d381a7), [`909cd94`](https://github.com/md2docx/md2docx/commit/909cd944fccf6f7befd3960049d22adf9e8a60c0), [`e4c3545`](https://github.com/md2docx/md2docx/commit/e4c3545460a04ff33fc78c37a64edf4052f1cdd8)]:
  - @m2d/core@1.9.0
  - @m2d/remark-docx-node@0.2.0

## 0.1.1

### Patch Changes

- Updated dependencies [[`692eb67`](https://github.com/md2docx/md2docx/commit/692eb67792c9af1b2e86c25e4df73ba04b8b5ab7), [`327f0e9`](https://github.com/md2docx/md2docx/commit/327f0e940566bd04fcd9035a7b3d2673729c6e77)]:
  - @m2d/remark-docx-node@0.1.1

## 0.1.0

### Minor Changes

- [`0dcccbf`](https://github.com/md2docx/md2docx/commit/0dcccbf511b31f717f694a38666c62a8aeb69db7) Thanks [@mayank1513](https://github.com/mayank1513)! - Scaffold dedicated `@m2d/cli` command line interface package.

### Patch Changes

- Updated dependencies [[`d33226e`](https://github.com/md2docx/md2docx/commit/d33226ef580341accbd98277b6c5a84aebff5c51), [`ba608e8`](https://github.com/md2docx/md2docx/commit/ba608e8b1c9dcd51a3a332ba60e7d5c84735106f), [`0dcccbf`](https://github.com/md2docx/md2docx/commit/0dcccbf511b31f717f694a38666c62a8aeb69db7), [`c1d2a1f`](https://github.com/md2docx/md2docx/commit/c1d2a1fb4713a7f29b6fbf099daf1fe2e94cf9bd), [`d4468e2`](https://github.com/md2docx/md2docx/commit/d4468e252b27042551924197d7a9286d94ad1e73)]:
  - @m2d/remark-docx-node@0.1.0
  - @m2d/core@1.8.1
