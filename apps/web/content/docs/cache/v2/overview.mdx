# @m2d/cache <img src="https://raw.githubusercontent.com/mayank1513/mayank1513/main/popper.png" style="height: 40px"/>

<p className="flex gap-2">
  <a href="https://github.com/md2docx/md2docx/actions/workflows/ci.yml" rel="noopener noreferrer">
    <img alt="CI" src="https://github.com/md2docx/md2docx/actions/workflows/ci.yml/badge.svg" />
  </a>
  <a href="https://codecov.io/gh/md2docx/md2docx/tree/main/packages/@m2d/cache" rel="noopener noreferrer">
    <img alt="codecov" src="https://codecov.io/gh/md2docx/md2docx/graph/badge.svg?flag=@m2d/cache" />
  </a> 
  <a href="https://npmjs.com/package/@m2d/cache" rel="noopener noreferrer">
    <img alt="npm version" src="https://img.shields.io/npm/v/@m2d/cache" />
  </a>
  <a href="https://npmjs.com/package/@m2d/cache" rel="noopener noreferrer">
    <img alt="npm downloads" src="https://img.shields.io/npm/d18m/@m2d/cache" />
  </a>
  <a href="https://npmjs.com/package/@m2d/cache" rel="noopener noreferrer">
    <img alt="npm bundle size" src="https://img.shields.io/bundlephobia/minzip/@m2d/cache" />
  </a>
  <img alt="license" src="https://img.shields.io/npm/l/@m2d/cache" />
</p>

> @m2d/cache: High-performance, persistent caching engine using xxhash-wasm and IndexedDB for the `@m2d` ecosystem.

---

## ✨ Features

- ⚡ **64-bit Non-Cryptographic Hashing**: Uses `xxhash-wasm` for lightning-fast, collision-resistant cache key generation.
- 💾 **Multi-Tier Persistence**: Supports memory-only, IndexedDB-only, or synchronized hybrid caching.
- 🛡️ **Poisoned Cache Prevention**: Built-in `shouldCache` predicate prevents caching failed promises, empty buffers, or placeholder errors.
- 🔀 **Parallel Compute & Fetch**: Executes cache lookup and generation simultaneously for zero-latency hits.
- 🧹 **Automatic Cleanup**: Time-based LRU-style cleanup using `simpleCleanup` based on access timestamps.

---

## 📦 Installation

```bash
$ pnpm add @m2d/cache
```

**_or_**

```bash
$ npm install @m2d/cache
```

**_or_**

```bash
$ yarn add @m2d/cache
```

---

## 🚀 Quick Start

```typescript
import { createPersistentCache } from "@m2d/cache";

const fetchWithCache = createPersistentCache(
  async (url: string) => {
    const res = await fetch(url);
    return res.json();
  },
  "api-cache",
  { cacheMode: "both" },
);

const data = await fetchWithCache("https://api.example.com/data");
```

### Purging the In-Memory Cache

Use `clearInMemoryCache()` to clear the shared in-memory deduplication map (for example, between document conversions or when toggling cache settings):

```typescript
import { clearInMemoryCache } from "@m2d/cache";

clearInMemoryCache();
```

> **IndexedDB v2:** `@m2d/cache` uses `m2d-cache` IndexedDB schema version `2` and automatically clears stale `v1` entries during database upgrade.

---

## License

This library is licensed under the MIT open-source license.

<hr />

<p align="center">with 💖 by <a href="https://mayankchaudhari.com" target="_blank">Mayank Kumar Chaudhari</a></p>
