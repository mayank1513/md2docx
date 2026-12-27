import { defineConfig, type Options } from "tsup";

export default defineConfig(
  (options: Options) =>
    ({
      format: ["cjs", "esm"],
      target: "es2022",
      tsconfig: "../../tsconfig.build.json",
      dts: !process.env.NO_DTS,
      entry: [
        "./src/index.ts",
        "./src/section.ts",
        "./src/utils/index.ts",
        "./src/utils/cache.ts",
        "./src/plugins/index.ts",
        "./src/plugins/mermaid/index.ts",
        "./src/plugins/node/index.ts",
        "./src/patch.ts",
      ],
      sourcemap: false,
      clean: !options.watch,
      bundle: true,
      minify: !options.watch,
      ...options,
    }) as Options,
);
