import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { IDocxProps, IPlugin, ISectionProps, Root } from "@m2d/core";
import { parseFrontmatter } from "@m2d/frontmatter";
import {
  type AstPatchType,
  detectPlaceholders,
  type PatchDocxOptions,
  type PatchEntry,
  patchDocx as patchDocxAst,
} from "@m2d/patch";
import {
  type Mdast2DocxNodePluginProps,
  remarkDocx,
} from "@m2d/remark-docx-node";
import { createLogger, deepMerge, type LogLevel } from "@turboforge/cli-kit";
import type { OutputByType, OutputType, PatchDocumentOutputType } from "docx";
import {
  codePlugin,
  emojiPlugin,
  frontmatterPlugin,
  listPlugin,
  mathPlugin,
  tablePlugin,
} from "mdast2docx/plugins";
import {
  mermaidNodePlugin,
  nodeHtmlPlugin,
  nodeImagePlugin,
} from "mdast2docx/plugins/node";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import { unified } from "unified";

/**
 * Converts Markdown to DOCX in Node.js using `@m2d/remark-docx-node` with native image and Mermaid rasterization.
 *
 * @param md - Markdown string input
 * @param docxProps - Global document properties passed to `@m2d/core`
 * @param sectionProps - Default section properties (page size, margins, plugins)
 * @param outputType - Desired DOCX output format (`"nodebuffer"` by default on Node)
 * @param pluginProps - Configurations for built-in plugins (code, nodeImage, nodeMermaid, list, table, emoji, html, math, frontmatter), or pass `false` to disable any default plugin
 * @returns The generated DOCX output
 */
export const md2docx = async <T extends OutputType = "nodebuffer">(
  md: string,
  docxProps: IDocxProps = {},
  sectionProps?: ISectionProps,
  outputType: T = "nodebuffer" as T,
  pluginProps?: Mdast2DocxNodePluginProps,
): Promise<OutputByType[T]> => {
  const processor = unified().use([
    remarkParse,
    remarkGfm,
    remarkMath,
    remarkFrontmatter,
    [remarkDocx, outputType, docxProps, sectionProps, pluginProps],
  ]);
  const res = await processor.process(md);
  return res.result as OutputByType[T];
};

export type NodeMarkdownPatchEntry =
  | string
  | {
      readonly markdown: string;
      readonly type?: AstPatchType;
      readonly sectionProps?: ISectionProps;
    }
  | PatchEntry;

export interface NodePatchDocxOptions<
  T extends PatchDocumentOutputType = "nodebuffer",
> extends Omit<PatchDocxOptions<T>, "patches"> {
  readonly patches: Readonly<Record<string, NodeMarkdownPatchEntry>>;
  readonly pluginProps?: Mdast2DocxNodePluginProps;
  readonly frontmatter?: string;
}

const nodeMdParser = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkFrontmatter);

const inferNodePatchType = (ast: Root): AstPatchType => {
  if (
    ast.children.length === 0 ||
    (ast.children.length === 1 && ast.children[0]?.type === "paragraph")
  ) {
    return "paragraph";
  }
  return "document";
};

const isNodeMarkdownPatchObj = (
  val: unknown,
): val is {
  markdown: string;
  type?: AstPatchType;
  sectionProps?: ISectionProps;
} =>
  typeof val === "object" &&
  val !== null &&
  "markdown" in val &&
  typeof (val as { markdown?: unknown }).markdown === "string";

const buildDefaultNodePlugins = (
  pluginProps?: Mdast2DocxNodePluginProps,
): IPlugin[] => {
  const list: IPlugin[] = [];
  const entries = [
    [pluginProps?.frontmatter, frontmatterPlugin],
    [pluginProps?.code, codePlugin],
    [pluginProps?.html, nodeHtmlPlugin],
    [pluginProps?.mermaid, mermaidNodePlugin],
    [pluginProps?.list, listPlugin],
    [pluginProps?.math, mathPlugin],
    [pluginProps?.table, tablePlugin],
    [pluginProps?.emoji, emojiPlugin],
    [pluginProps?.image, nodeImagePlugin],
  ] as [unknown, (arg?: unknown) => IPlugin][];

  for (const [prop, plugin] of entries) {
    if (prop !== false) list.push(plugin(prop));
  }
  return list;
};

/**
 * Patches an existing `.docx` template on Node.js using Markdown strings, MDAST trees,
 * or native `docx` patches with native Sharp/Mermaid rasterization.
 */
export const patchDocx = async <
  T extends PatchDocumentOutputType = "nodebuffer",
>({
  data,
  patches,
  outputType = "nodebuffer" as T,
  sectionProps,
  docxProps,
  pluginProps,
  frontmatter,
  placeholderDelimiters,
  trimPlaceholders,
  ...rest
}: NodePatchDocxOptions<T>): Promise<OutputByType[T]> => {
  const compiledPatches: Record<string, PatchEntry> = {};

  for (const [key, entry] of Object.entries(patches)) {
    if (typeof entry === "string") {
      const ast = nodeMdParser.parse(entry) as Root;
      compiledPatches[key] = { ast, type: inferNodePatchType(ast) };
    } else if (isNodeMarkdownPatchObj(entry)) {
      const ast = nodeMdParser.parse(entry.markdown) as Root;
      compiledPatches[key] = {
        ast,
        type: entry.type ?? inferNodePatchType(ast),
        sectionProps: entry.sectionProps,
      };
    } else {
      compiledPatches[key] = entry as PatchEntry;
    }
  }

  const mergedDocxProps: IDocxProps = { ...docxProps };
  if (frontmatter) {
    const fmAst = nodeMdParser.parse(frontmatter) as Root;
    const firstNode = fmAst.children[0];
    if (
      firstNode &&
      (firstNode.type === "yaml" || (firstNode.type as string) === "toml") &&
      typeof (firstNode as { value?: unknown }).value === "string"
    ) {
      const parsedFm = parseFrontmatter(
        (firstNode as { value: string }).value,
        firstNode.type,
      );
      if (typeof parsedFm.title === "string" && !mergedDocxProps.title) {
        mergedDocxProps.title = parsedFm.title;
      }
      if (typeof parsedFm.author === "string" && !mergedDocxProps.creator) {
        mergedDocxProps.creator = parsedFm.author;
      }
      const detected = await detectPlaceholders({
        data,
        placeholderDelimiters,
        trimPlaceholders,
      });
      for (const key of detected) {
        if (key in compiledPatches) continue;
        const val = parsedFm[key];
        if (
          typeof val === "string" ||
          typeof val === "number" ||
          typeof val === "boolean"
        ) {
          const ast = nodeMdParser.parse(String(val)) as Root;
          compiledPatches[key] = { ast, type: "paragraph" };
        }
      }
    }
  }

  const defaultPlugins = buildDefaultNodePlugins(pluginProps);
  const mergedSectionProps: ISectionProps = {
    ...sectionProps,
    plugins: [...defaultPlugins, ...(sectionProps?.plugins ?? [])],
  };

  return patchDocxAst({
    data,
    patches: compiledPatches,
    outputType,
    sectionProps: mergedSectionProps,
    docxProps: mergedDocxProps,
    placeholderDelimiters,
    trimPlaceholders,
    ...rest,
  });
};

export interface ToDocxFileOptions {
  input?: string;
  output?: string;
  template?: string;
  patchKey?: string;
  title?: string;
  author?: string;
  description?: string;
  plugins?: Array<IPlugin>;
  docxProps?: IDocxProps;
  sectionProps?: ISectionProps;
  pluginProps?: Mdast2DocxNodePluginProps;
  logLevel?: LogLevel;
  debug?: boolean;
}

export const DEFAULT_CONFIG: Required<ToDocxFileOptions> = {
  input: "",
  output: "",
  template: "",
  patchKey: "",
  title: "",
  author: "",
  description: "",
  plugins: [],
  docxProps: {},
  sectionProps: {},
  pluginProps: {},
  logLevel: "info",
  debug: false,
};

/**
 * Helper to define type-safe configuration in md2docx.config.ts / md2docx.config.mjs.
 */
export const defineConfig = (config: ToDocxFileOptions): ToDocxFileOptions =>
  config;

/**
 * Executes a file-based Markdown to DOCX conversion for CLI invocations.
 */
export const toDocxFile = async (options: ToDocxFileOptions): Promise<void> => {
  const config = deepMerge(
    DEFAULT_CONFIG,
    options,
  ) as Required<ToDocxFileOptions>;
  const effectiveLogLevel: LogLevel =
    config.debug || options.debug ? "debug" : config.logLevel;
  const logger = createLogger({ level: effectiveLogLevel, name: "md2docx" });

  if (effectiveLogLevel === "debug") {
    logger.debug("Resolved configuration:", JSON.stringify(config, null, 2));
  }

  if (!config.input) {
    logger.error(
      "No input Markdown file specified. Run with --help for usage.",
    );
    process.exitCode = 1;
    return;
  }

  const inputPath = resolve(config.input);
  let markdown = "";
  try {
    markdown = await readFile(inputPath, "utf-8");
  } catch (err) {
    logger.error(
      `Failed to read input file "${inputPath}": ${(err as Error).message}`,
    );
    process.exitCode = 1;
    return;
  }

  logger.info(`Converting ${config.input} to DOCX...`);
  if (effectiveLogLevel === "debug") {
    logger.debug(
      `Loaded input markdown (${markdown.length} characters) from ${inputPath}`,
    );
  }

  const docxProps: IDocxProps = { ...config.docxProps };
  if (config.title) docxProps.title = config.title;
  if (config.author) docxProps.creator = config.author;
  if (config.description) docxProps.description = config.description;

  if (effectiveLogLevel === "debug") {
    logger.debug(
      "Applying document properties:",
      JSON.stringify(docxProps, null, 2),
    );
  }

  const sectionProps: ISectionProps = {
    ...config.sectionProps,
    plugins:
      config.plugins?.length > 0
        ? config.plugins
        : config.sectionProps?.plugins,
  };

  if (effectiveLogLevel === "debug") {
    if (sectionProps.plugins && sectionProps.plugins.length > 0) {
      logger.debug(
        `Registered ${sectionProps.plugins.length} custom AST plugin(s)`,
      );
    }
    logger.debug("Compiling Markdown AST to DOCX via @m2d/remark-docx-node...");
  }

  let buffer: OutputByType["nodebuffer"];
  try {
    if (config.template) {
      const templatePath = resolve(config.template);
      const templateBytes = await readFile(templatePath);
      const detected = await detectPlaceholders({ data: templateBytes });
      const patches: Record<string, NodeMarkdownPatchEntry> = {};

      if (config.title && detected.includes("title")) {
        patches.title = { markdown: config.title, type: "paragraph" };
      }
      if (config.author && detected.includes("author")) {
        patches.author = { markdown: config.author, type: "paragraph" };
      }
      if (config.description && detected.includes("description")) {
        patches.description = {
          markdown: config.description,
          type: "paragraph",
        };
      }

      const bodyKey =
        config.patchKey ||
        (["body", "content", "report_body", "document"].find((k) =>
          detected.includes(k),
        ) ??
          (detected.filter((k) => !(k in patches)).length === 1
            ? detected.find((k) => !(k in patches))
            : undefined) ??
          "body");

      if (!detected.includes(bodyKey)) {
        logger.warn(
          `Placeholder "{{${bodyKey}}}" not found in template "${templatePath}". Detected: ${detected.join(", ") || "none"}`,
        );
      }

      patches[bodyKey] = { markdown, type: "document" };

      buffer = await patchDocx({
        data: templateBytes,
        patches,
        outputType: "nodebuffer",
        docxProps,
        sectionProps,
        pluginProps: config.pluginProps,
        frontmatter: markdown,
      });
    } else {
      buffer = await md2docx(
        markdown,
        docxProps,
        sectionProps,
        "nodebuffer",
        config.pluginProps,
      );
    }
  } catch (err) {
    logger.error(`DOCX compilation failed: ${(err as Error).message}`);
    if (effectiveLogLevel === "debug" && (err as Error).stack) {
      logger.debug((err as Error).stack);
    }
    process.exitCode = 1;
    return;
  }

  const outputPath = resolve(
    config.output ||
      `${config.input.replace(/\.(md|markdown|mdx)$/i, "")}.docx`,
  );

  try {
    await writeFile(outputPath, buffer as Buffer);
    logger.info(`Successfully generated ${outputPath}`);
    if (effectiveLogLevel === "debug") {
      logger.debug(`Wrote ${(buffer as Buffer).length} bytes to ${outputPath}`);
    }
  } catch (err) {
    logger.error(
      `Failed to write output file "${outputPath}": ${(err as Error).message}`,
    );
    process.exitCode = 1;
  }
};
