import { codePlugin } from "@m2d/code";
import { codeLowlightPlugin } from "@m2d/code-lowlight";
import { createCodeShikiPlugin } from "@m2d/code-shiki";
import { frontmatterPlugin } from "@m2d/frontmatter";
import { wasmImagePlugin } from "@m2d/image-wasm";
import { md2docx } from "@m2d/md2docx";
import { type Mdast2DocxPluginProps, remarkDocx } from "@m2d/remark-docx";
import { remarkSection } from "@m2d/remark-section";
import type { Root } from "mdast";
import { toDocx } from "mdast2docx";
import {
  clearInMemoryCache,
  emojiPlugin,
  htmlPlugin,
  imagePlugin,
  listPlugin,
  mathPlugin,
  mermaidPlugin,
  tablePlugin,
} from "mdast2docx/plugins";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import { unified } from "unified";
import type { CodeEngine, ImageEngine, PluginId, TargetId } from "./types";

export type DemoAutoLayoutOptions = NonNullable<
  Parameters<typeof toDocx>[1]
>["autoLayout"];

export interface GenerateDocxOptions {
  markdown: string;
  target?: TargetId;
  enabledPlugins?: Partial<Record<PluginId, boolean>>;
  coverPage?: boolean;
  infoBox?: boolean;
  codeEngine?: CodeEngine;
  imageEngine?: ImageEngine;
  autoLayout?: DemoAutoLayoutOptions;
  enableIdbCache?: boolean;
  title?: string;
  creator?: string;
}

let cachedShikiPromise: ReturnType<typeof createCodeShikiPlugin> | null = null;
/**
 * Retrieves or initializes the shared browser-side Shiki highlighter plugin singleton.
 */
const getShikiPlugin = () => {
  if (!cachedShikiPromise) {
    cachedShikiPromise = createCodeShikiPlugin({
      langs: [
        "javascript",
        "typescript",
        "python",
        "json",
        "html",
        "css",
        "sql",
        "sh",
        "diff",
        "markdown",
      ],
      themes: ["github-light", "github-dark", "monokai"],
    });
  }
  return cachedShikiPromise;
};

/**
 * Resolves the code highlighting plugin based on the selected syntax engine.
 */
export const resolveCodePlugin = async (codeEngine: CodeEngine = "code") => {
  if (codeEngine === "lowlight") {
    return codeLowlightPlugin();
  }
  if (codeEngine === "shiki") {
    return await getShikiPlugin();
  }
  return codePlugin();
};

/**
 * Collects active client-side plugins for mdast2docx AST compilation.
 */
export const getActiveClientPlugins = async (
  enabledPlugins?: Partial<Record<PluginId, boolean>>,
  options?: {
    coverPage?: boolean;
    infoBox?: boolean;
    codeEngine?: CodeEngine;
    imageEngine?: ImageEngine;
    autoLayout?: DemoAutoLayoutOptions;
    enableIdbCache?: boolean;
  },
) => {
  const idbDisabled = options?.enableIdbCache === false;
  const cacheModeOverride = idbDisabled
    ? { cacheConfig: { cacheMode: "memory" as const } }
    : {};
  const list = [];
  if (enabledPlugins?.frontmatter !== false) {
    list.push(
      frontmatterPlugin({
        coverPage: options?.coverPage,
        infoBox: options?.infoBox,
      }),
    );
  }
  if (enabledPlugins?.code !== false) {
    list.push(await resolveCodePlugin(options?.codeEngine));
  }
  if (enabledPlugins?.mermaid !== false) {
    list.push(
      mermaidPlugin({
        ...(options?.imageEngine === "wasm"
          ? { mermaidConfig: { flowchart: { htmlLabels: false } } }
          : {}),
        ...cacheModeOverride,
      }),
    );
  }
  if (enabledPlugins?.html !== false) list.push(htmlPlugin());
  if (enabledPlugins?.list !== false) list.push(listPlugin());
  if (enabledPlugins?.math !== false) list.push(mathPlugin());
  if (enabledPlugins?.table !== false) {
    list.push(
      tablePlugin(
        options?.autoLayout ? { layout: options.autoLayout } : undefined,
      ),
    );
  }
  if (enabledPlugins?.emoji !== false) list.push(emojiPlugin());
  if (enabledPlugins?.image !== false) {
    if (options?.imageEngine === "wasm") {
      list.push(
        wasmImagePlugin({
          ...(options?.autoLayout ? { layout: options.autoLayout } : {}),
          ...cacheModeOverride,
        }),
      );
    } else {
      list.push(
        imagePlugin({
          useWorker: options?.imageEngine !== "main",
          ...(options?.autoLayout ? { layout: options.autoLayout } : {}),
          ...cacheModeOverride,
        }),
      );
    }
  }
  return list;
};

/**
 * Compiles Markdown to a DOCX Blob in the browser using the specified compilation target.
 */
export const generateDocxBlob = async ({
  markdown,
  target = "md2docx",
  enabledPlugins,
  coverPage = false,
  infoBox = true,
  codeEngine = "code",
  imageEngine = "worker",
  autoLayout,
  enableIdbCache = true,
  title = "Md2Docx Document",
  creator,
}: GenerateDocxOptions): Promise<Blob> => {
  const docxProps = {
    title,
    creator: creator ?? `${target} Browser Engine`,
  };
  const cacheModeOverride =
    enableIdbCache === false
      ? { cacheConfig: { cacheMode: "memory" as const } }
      : {};

  try {
    if (target === "md2docx" || target === "remark-docx") {
      const pluginProps: Mdast2DocxPluginProps = {};
      if (enabledPlugins?.frontmatter === false) {
        pluginProps.frontmatter = false;
      } else if (coverPage || !infoBox) {
        pluginProps.frontmatter = { coverPage, infoBox };
      }

      // Handle code engine:
      // If code is disabled, pass false in pluginProps.
      // If non-default engine (lowlight or shiki), disable built-in code and pass the engine via pluginProps.plugins
      if (enabledPlugins?.code === false) {
        pluginProps.code = false;
      } else if (codeEngine !== "code") {
        pluginProps.code = false;
        const activeCodePlugin = await resolveCodePlugin(codeEngine);
        pluginProps.plugins = [activeCodePlugin];
      }

      if (enabledPlugins?.mermaid === false) {
        pluginProps.mermaid = false;
      } else {
        pluginProps.mermaid = {
          ...(imageEngine === "wasm"
            ? { mermaidConfig: { flowchart: { htmlLabels: false } } }
            : {}),
          ...cacheModeOverride,
        };
      }
      if (enabledPlugins?.image === false) {
        pluginProps.image = false;
      } else if (imageEngine === "wasm") {
        pluginProps.image = false;
        pluginProps.plugins = [
          ...(pluginProps.plugins ?? []),
          wasmImagePlugin({
            ...(autoLayout ? { layout: autoLayout } : {}),
            ...cacheModeOverride,
          }),
        ];
      } else {
        pluginProps.image = {
          useWorker: imageEngine !== "main",
          ...(autoLayout ? { layout: autoLayout } : {}),
          ...cacheModeOverride,
        };
      }
      if (enabledPlugins?.html === false) pluginProps.html = false;
      if (enabledPlugins?.table === false) {
        pluginProps.table = false;
      } else if (autoLayout) {
        pluginProps.table = { layout: autoLayout };
      }
      if (enabledPlugins?.list === false) pluginProps.list = false;
      if (enabledPlugins?.math === false) pluginProps.math = false;
      if (enabledPlugins?.emoji === false) pluginProps.emoji = false;
      if (autoLayout) pluginProps.autoLayout = autoLayout;

      if (target === "md2docx") {
        return (await md2docx(
          markdown,
          docxProps,
          undefined,
          "blob",
          pluginProps,
        )) as Blob;
      }

      const processor = unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkMath)
        .use(remarkFrontmatter)
        .use(remarkSection)
        .use(remarkDocx, "blob", docxProps, undefined, pluginProps);
      const res = await processor.process(markdown);
      return (await res.result) as Blob;
    }

    // target === "mdast2docx"
    const plugins = await getActiveClientPlugins(enabledPlugins, {
      coverPage,
      infoBox,
      codeEngine,
      imageEngine,
      autoLayout,
      enableIdbCache,
    });
    const processor = unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkMath)
      .use(remarkFrontmatter)
      .use(remarkSection);
    const ast = processor.runSync(processor.parse(markdown)) as Root;
    return (await toDocx(ast, {
      docxProps,
      // biome-ignore lint/suspicious/noExplicitAny: generic AST plugin compatibility
      plugins: plugins as any,
      autoLayout,
      outputType: "blob",
    })) as Blob;
  } finally {
    clearInMemoryCache();
  }
};
