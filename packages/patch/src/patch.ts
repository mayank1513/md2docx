import type { ISectionProps, Parent, Root, RootContent } from "@m2d/core";
import { createInlineProcessor, toSection } from "@m2d/core/section";
import {
  DEFAULT_SECTION_PROPS,
  type Definitions,
  defaultDocxProps,
  type FootnoteDefinitions,
  getDefinitions,
  type IDefaultMdastToDocxSectionProps,
  type IDocxProps,
  type InlineDocxNodes,
} from "@m2d/core/utils";
import {
  type DrawingPatch,
  type InputDataType,
  type IPatch,
  type OutputByType,
  type Paragraph,
  type PatchDocumentOptions,
  type PatchDocumentOutputType,
  PatchType,
  patchDetector,
  patchDocument,
  type TableRowsPatch,
  TextRun,
} from "docx";

export { PatchType, patchDetector };

/**
 * Patch rendering mode for an MDAST patch:
 * - `"document"`: Replaces a placeholder paragraph with block-level content (headings, paragraphs, tables, lists, code, images).
 * - `"paragraph"`: Replaces an inline placeholder inside an existing paragraph with inline runs, preserving surrounding text.
 */
export type AstPatchType = "document" | "paragraph";

/**
 * Explicit MDAST patch configuration object.
 */
export interface MdastPatchObject {
  /** Parsed MDAST Root tree to compile into DOCX nodes. */
  readonly ast: Root;
  /** Target patch level (`"document"` by default, or `"paragraph"` for inline runs). */
  readonly type?: AstPatchType;
  /** Optional per-patch sectionProps overrides (plugins, useTitle, trimInnerSpaces, etc.). */
  readonly sectionProps?: ISectionProps;
}

/**
 * Supported patch entry value: an MDAST `Root`, an `MdastPatchObject`, or a native `docx` patch.
 */
export type PatchEntry =
  | Root
  | MdastPatchObject
  | IPatch
  | TableRowsPatch
  | DrawingPatch;

/**
 * Options for {@link patchDocx}.
 */
export interface PatchDocxOptions<T extends PatchDocumentOutputType = "blob"> {
  /** Input `.docx` template bytes or Blob. */
  readonly data: InputDataType;
  /** Map of placeholder keys (without delimiters) to MDAST or native `docx` patches. */
  readonly patches: Readonly<Record<string, PatchEntry>>;
  /** Desired output format (default: `"blob"`). */
  readonly outputType?: T;
  /** Default section/plugin options applied when compiling MDAST patches. */
  readonly sectionProps?: ISectionProps;
  /** Global DOCX properties (styles, numbering, metadata) merged with plugin `root` hooks. */
  readonly docxProps?: IDocxProps;
  /** Preserve original formatting of replaced placeholder text (default: `true`). */
  readonly keepOriginalStyles?: boolean;
  /** Custom placeholder delimiters (default: `{{` and `}}`). */
  readonly placeholderDelimiters?: PatchDocumentOptions<T>["placeholderDelimiters"];
  /** Replace every occurrence of a placeholder in a paragraph (default: `true`). */
  readonly recursive?: boolean;
  /** Trim whitespace inside placeholder delimiters such as `{{ name }}` (default: `false`). */
  readonly trimPlaceholders?: boolean;
  /** Additional footnotes passed directly to `patchDocument`. */
  readonly footnotes?: PatchDocumentOptions<T>["footnotes"];
  /** Additional endnotes passed directly to `patchDocument`. */
  readonly endnotes?: PatchDocumentOptions<T>["endnotes"];
  /** Additional numbering configuration merged with plugin numbering. */
  readonly numbering?: PatchDocumentOptions<T>["numbering"];
  /** Page number estimator options passed to `patchDocument`. */
  readonly pageNumbers?: PatchDocumentOptions<T>["pageNumbers"];
  /** Document properties passed to `patchDocument`. */
  readonly properties?: PatchDocumentOptions<T>["properties"];
}

type NativeDocxPatch = IPatch | TableRowsPatch | DrawingPatch;

const isMdastRoot = (val: unknown): val is Root =>
  typeof val === "object" &&
  val !== null &&
  (val as { type?: unknown }).type === "root";

const isMdastPatchObject = (val: unknown): val is MdastPatchObject =>
  typeof val === "object" &&
  val !== null &&
  "ast" in val &&
  isMdastRoot((val as { ast?: unknown }).ast);

const isNativeDocxPatch = (val: PatchEntry): val is NativeDocxPatch =>
  !isMdastRoot(val) && !isMdastPatchObject(val);

/**
 * Compiles an MDAST `Root` into inline `ParagraphChild` runs for `PatchType.PARAGRAPH`.
 */
const compileInlinePatch = async (
  ast: Root,
  definitions: Definitions,
  footnoteDefinitions: FootnoteDefinitions,
  sectionProps: ISectionProps,
  docxProps: IDocxProps,
): Promise<IPatch> => {
  const { plugins, trimInnerSpaces } = {
    ...DEFAULT_SECTION_PROPS,
    ...sectionProps,
  } as IDefaultMdastToDocxSectionProps;

  for (const plugin of plugins) {
    if (plugin) await plugin.preprocess?.(ast, definitions, docxProps);
  }

  const processInline = createInlineProcessor(
    definitions,
    footnoteDefinitions,
    plugins,
    trimInnerSpaces,
  );

  const runs: InlineDocxNodes[] = [];
  const children = ast.children ?? [];

  children.forEach((child: RootContent, index: number) => {
    if (index > 0 && runs.length > 0) {
      runs.push(new TextRun({ break: 1 }));
    }
    if ("children" in child && Array.isArray(child.children)) {
      runs.push(...processInline(child as Parent));
    } else {
      runs.push(
        ...processInline({ type: "paragraph", children: [child] } as Parent),
      );
    }
  });

  return {
    type: PatchType.PARAGRAPH,
    children: runs,
  };
};

/**
 * Compiles an MDAST `Root` into block-level `FileChild` elements for `PatchType.DOCUMENT`.
 */
const compileDocumentPatch = async (
  ast: Root,
  definitions: Definitions,
  footnoteDefinitions: FootnoteDefinitions,
  sectionProps: ISectionProps,
  docxProps: IDocxProps,
): Promise<IPatch> => {
  const section = await toSection(
    ast,
    definitions,
    footnoteDefinitions,
    sectionProps,
    docxProps,
  );
  return {
    type: PatchType.DOCUMENT,
    children: section.children,
  };
};

/**
 * Patches an existing `.docx` template by compiling MDAST patches into OpenXML nodes
 * using `@m2d/core` and `docx`'s `patchDocument`.
 *
 * Accepts only pre-parsed MDAST `Root` trees (or native `docx` patches) — Markdown string
 * parsing belongs in higher-level wrappers such as `@m2d/md2docx` or `@m2d/cli`.
 */
export const patchDocx = async <T extends PatchDocumentOutputType = "blob">({
  data,
  patches,
  outputType = "blob" as T,
  sectionProps = DEFAULT_SECTION_PROPS,
  docxProps = {},
  keepOriginalStyles,
  placeholderDelimiters,
  recursive,
  trimPlaceholders,
  footnotes: userFootnotes,
  endnotes,
  numbering: userNumbering,
  pageNumbers,
  properties,
}: PatchDocxOptions<T>): Promise<OutputByType[T]> => {
  const mergedDocxProps: IDocxProps = { ...defaultDocxProps, ...docxProps };
  const basePlugins = [...(sectionProps.plugins ?? [])];
  const compiledFootnotes: Record<number, { children: Paragraph[] }> = {};
  let footnoteCounter = 1;

  const compiledPatches: Record<string, NativeDocxPatch> = {};

  for (const [key, entry] of Object.entries(patches)) {
    if (isNativeDocxPatch(entry)) {
      compiledPatches[key] = entry;
      continue;
    }

    const ast = isMdastRoot(entry) ? entry : entry.ast;
    const patchType: AstPatchType = isMdastRoot(entry)
      ? "document"
      : (entry.type ?? "document");
    const patchSectionProps: ISectionProps = isMdastRoot(entry)
      ? { ...sectionProps, plugins: [...basePlugins] }
      : {
          ...sectionProps,
          ...entry.sectionProps,
          plugins: entry.sectionProps?.plugins
            ? [...entry.sectionProps.plugins]
            : [...basePlugins],
        };

    const { definitions, footnoteDefinitions } = getDefinitions(ast.children);

    // Assign deterministic footnote IDs and compile footnote definitions if present
    for (const fnDef of Object.values(footnoteDefinitions)) {
      if (fnDef.id === undefined) {
        const id = footnoteCounter++;
        fnDef.id = id;
        const fnSection = await toSection(
          { type: "root", children: fnDef.children },
          definitions,
          footnoteDefinitions,
          patchSectionProps,
          mergedDocxProps,
        );
        compiledFootnotes[id] = {
          children: fnSection.children as Paragraph[],
        };
      }
    }

    compiledPatches[key] =
      patchType === "paragraph"
        ? await compileInlinePatch(
            ast,
            definitions,
            footnoteDefinitions,
            patchSectionProps,
            mergedDocxProps,
          )
        : await compileDocumentPatch(
            ast,
            definitions,
            footnoteDefinitions,
            patchSectionProps,
            mergedDocxProps,
          );
  }

  const mergedNumbering =
    userNumbering || mergedDocxProps.numbering
      ? {
          config: [
            ...(mergedDocxProps.numbering?.config ?? []),
            ...(userNumbering?.config ?? []),
          ],
        }
      : undefined;

  const mergedFootnotes =
    Object.keys(compiledFootnotes).length > 0 || userFootnotes
      ? { ...compiledFootnotes, ...userFootnotes }
      : undefined;

  return patchDocument({
    outputType,
    data,
    patches: compiledPatches,
    keepOriginalStyles,
    placeholderDelimiters,
    recursive,
    trimPlaceholders,
    footnotes: mergedFootnotes,
    endnotes,
    numbering: mergedNumbering,
    pageNumbers,
    properties,
  });
};

/** Alias for {@link patchDocx}. */
export const patch = patchDocx;

/**
 * Detects placeholder keys (e.g. `{{name}}`) inside a `.docx` template buffer.
 */
export const detectPlaceholders = patchDetector;
