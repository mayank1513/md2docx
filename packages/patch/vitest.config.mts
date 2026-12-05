import path from "node:path";
import { defineConfig } from "vitest/config";

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      "@m2d/core/section": path.resolve(__dirname, "../core/src/section.ts"),
      "@m2d/core/utils": path.resolve(__dirname, "../core/src/utils/index.ts"),
      "@m2d/core": path.resolve(import.meta.dirname, "../core/src/index.ts"),
      "@m2d/list": path.resolve(import.meta.dirname, "../list/src/index.ts"),
      "@m2d/table": path.resolve(import.meta.dirname, "../table/src/index.ts"),
    },
  },
  test: {
    environment: "node",
  },
});
