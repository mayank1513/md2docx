import type { IPlugin, Root } from "@m2d/core";
import { parseFrontmatter } from "@m2d/frontmatter";
import {
  type MarkdownPatchEntry,
  type PatchDocxOptions,
  patchMarkdownDocx,
} from "@m2d/patch";
import type { Mdast2DocxPluginProps } from "@m2d/remark-docx";
import { remarkSection } from "@m2d/remark-section";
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

export type { MarkdownPatchEntry };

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
  .use(remarkFrontmatter)
  .use(remarkSection);

const parseMarkdown = (md: string): Root =>
  mdParser.runSync(mdParser.parse(md)) as Root;

const buildDefaultBrowserPlugins = (
  pluginProps?: Mdast2DocxPluginProps,
): IPlugin[] => {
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

  return entries
    .filter(([prop]) => prop !== false)
    .map(([prop, plugin]) => plugin(prop));
};

/**
 * Patches an existing `.docx` template using Markdown strings, MDAST trees, or native `docx` patches.
 * Automatically wires default `@m2d/*` browser plugins and optional frontmatter placeholder mapping.
 */
export const patchDocx = async <T extends PatchDocumentOutputType = "blob">({
  outputType = "blob" as T,
  pluginProps,
  ...rest
}: Md2DocxPatchOptions<T>): Promise<OutputByType[T]> =>
  patchMarkdownDocx({
    ...rest,
    outputType,
    parseMarkdown,
    parseFrontmatter,
    defaultPlugins: buildDefaultBrowserPlugins(pluginProps),
  });

/** Alias for {@link patchDocx}. */
export const patch = patchDocx;
