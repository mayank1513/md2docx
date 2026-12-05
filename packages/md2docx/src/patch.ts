import type { IDocxProps, IPlugin, ISectionProps, Root } from "@m2d/core";
import { parseFrontmatter } from "@m2d/frontmatter";
import {
  type AstPatchType,
  detectPlaceholders,
  type PatchDocxOptions,
  type PatchEntry,
  patchDocx as patchDocxAst,
} from "@m2d/patch";
import type { Mdast2DocxPluginProps } from "@m2d/remark-docx";
import type { OutputByType, PatchDocumentOutputType } from "docx";
import {
  codePlugin,
  emojiPlugin,
  frontmatterPlugin,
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

/**
 * Markdown-friendly patch entry accepted by `@m2d/md2docx`'s `patchDocx`.
 */
export type MarkdownPatchEntry =
  | string
  | {
      readonly markdown: string;
      readonly type?: AstPatchType;
      readonly sectionProps?: ISectionProps;
    }
  | PatchEntry;

/**
 * Options for `@m2d/md2docx`'s Markdown-aware {@link patchDocx}.
 */
export interface Md2DocxPatchOptions<T extends PatchDocumentOutputType = "blob">
  extends Omit<PatchDocxOptions<T>, "patches"> {
  /** Map of placeholder keys to Markdown strings, MDAST trees, or native `docx` patches. */
  readonly patches: Readonly<Record<string, MarkdownPatchEntry>>;
  /** Configurations for default browser plugins, or `false` to disable a plugin. */
  readonly pluginProps?: Mdast2DocxPluginProps;
  /** Optional Markdown string (with YAML/TOML frontmatter) whose metadata keys auto-fill matching placeholders. */
  readonly frontmatter?: string;
}

const mdParser = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkFrontmatter);

const parseMarkdown = (md: string): Root => mdParser.parse(md) as Root;

const inferPatchType = (ast: Root): AstPatchType => {
  if (
    ast.children.length === 0 ||
    (ast.children.length === 1 && ast.children[0]?.type === "paragraph")
  ) {
    return "paragraph";
  }
  return "document";
};

const isMarkdownPatchObject = (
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

const buildDefaultBrowserPlugins = (
  pluginProps?: Mdast2DocxPluginProps,
): IPlugin[] => {
  const list: IPlugin[] = [];
  const entries = [
    [pluginProps?.frontmatter, frontmatterPlugin],
    [pluginProps?.code, codePlugin],
    [pluginProps?.html, htmlPlugin],
    [pluginProps?.mermaid, mermaidPlugin],
    [pluginProps?.list, listPlugin],
    [pluginProps?.math, mathPlugin],
    [pluginProps?.table, tablePlugin],
    [pluginProps?.emoji, emojiPlugin],
    [pluginProps?.image, imagePlugin],
  ] as [unknown, (arg?: unknown) => IPlugin][];

  for (const [prop, plugin] of entries) {
    if (prop !== false) list.push(plugin(prop));
  }
  return list;
};

/**
 * Patches an existing `.docx` template using Markdown strings, MDAST trees, or native `docx` patches.
 * Automatically wires default `@m2d/*` browser plugins and optional frontmatter placeholder mapping.
 */
export const patchDocx = async <T extends PatchDocumentOutputType = "blob">({
  data,
  patches,
  outputType = "blob" as T,
  sectionProps,
  docxProps,
  pluginProps,
  frontmatter,
  placeholderDelimiters,
  trimPlaceholders,
  ...rest
}: Md2DocxPatchOptions<T>): Promise<OutputByType[T]> => {
  const compiledPatches: Record<string, PatchEntry> = {};

  for (const [key, entry] of Object.entries(patches)) {
    if (typeof entry === "string") {
      const ast = parseMarkdown(entry);
      compiledPatches[key] = { ast, type: inferPatchType(ast) };
    } else if (isMarkdownPatchObject(entry)) {
      const ast = parseMarkdown(entry.markdown);
      compiledPatches[key] = {
        ast,
        type: entry.type ?? inferPatchType(ast),
        sectionProps: entry.sectionProps,
      };
    } else {
      compiledPatches[key] = entry as PatchEntry;
    }
  }

  // Optional frontmatter auto-fill for unmapped placeholders in the template
  const mergedDocxProps: IDocxProps = { ...docxProps };
  if (frontmatter) {
    const fmAst = parseMarkdown(frontmatter);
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
          const ast = parseMarkdown(String(val));
          compiledPatches[key] = { ast, type: "paragraph" };
        }
      }
    }
  }

  const defaultPlugins = buildDefaultBrowserPlugins(pluginProps);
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

/** Alias for {@link patchDocx}. */
export const patch = patchDocx;
