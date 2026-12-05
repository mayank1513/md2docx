import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@m2d/patch": path.resolve(import.meta.dirname, "../patch/src/index.ts"),
      "@m2d/core/section": path.resolve(
        import.meta.dirname,
        "../core/src/section.ts",
      ),
      "@m2d/core/utils": path.resolve(
        import.meta.dirname,
        "../core/src/utils/index.ts",
      ),
      "@m2d/core/cache": path.resolve(
        import.meta.dirname,
        "../core/src/utils/cache.ts",
      ),
      "@m2d/core": path.resolve(import.meta.dirname, "../core/src/index.ts"),
      "mdast2docx/plugins/node": path.resolve(
        import.meta.dirname,
        "../mdast2docx/src/plugins/node/index.ts",
      ),
      "mdast2docx/plugins": path.resolve(
        import.meta.dirname,
        "../mdast2docx/src/plugins/index.ts",
      ),
      "@m2d/frontmatter": path.resolve(
        import.meta.dirname,
        "../frontmatter/src/index.ts",
      ),
    },
  },
  test: {
    environment: "node",
  },
});
