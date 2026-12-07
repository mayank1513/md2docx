import type {
  AutoLayoutOptions,
  ISectionProps,
  Optional,
  Parent,
  Root,
  RootContent,
} from "@m2d/core";
import { createInlineProcessor, toSections } from "@m2d/core/section";
import {
  DEFAULT_DOCX_PROPS,
  DEFAULT_SECTION_PROPS,
  type Definitions,
  type DocxSection,
  type FootnoteDefinitions,
  getDefinitions,
  type IDefaultMdastToDocxSectionProps,
  type IDocxProps,
  type InlineDocxNodes,
  type IPlugin,
} from "@m2d/core/utils";
import {
  type DrawingPatch,
  type InputDataType,
  type IPatch,
  type ISectionPropertiesOptions,
  type OutputByType,
  Paragraph,
  type PatchDocumentOptions,
  type PatchDocumentOutputType,
  PatchType,
  patchDetector,
  patchDocument,
  SectionProperties,
  type Table,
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
  /** Global DOCX properties (styles, numbering, metadata) merged with plugin `preprocess` hooks. */
  readonly docxProps?: IDocxProps;
  /** Plugins to extend MDAST-to-DOCX patch compilation. */
  readonly plugins?: Array<Optional<IPlugin>>;
  /** Adaptive layout / auto-scaling configuration shared across plugins. */
  readonly autoLayout?: AutoLayoutOptions;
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
  plugins: IPlugin[],
  autoLayout?: AutoLayoutOptions,
): Promise<IPatch> => {
  const { trimInnerSpaces } = {
    ...DEFAULT_SECTION_PROPS,
    ...sectionProps,
  } as IDefaultMdastToDocxSectionProps;

  for (const plugin of plugins) {
    await plugin.preprocess?.(ast, definitions, docxProps, autoLayout);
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
 * Creates a WordprocessingML section-break paragraph (`<w:p><w:pPr><w:sectPr>`)
 * so multi-section `SectionNode` layouts can be embedded inside `PatchType.DOCUMENT`.
 *
 * @param properties - Optional `docx` section properties for the preceding section
 * @returns A `Paragraph` carrying `<w:sectPr>`
 */
const createSectionBreakParagraph = (
  properties: ISectionPropertiesOptions = {},
): Paragraph => {
  const para = new Paragraph({});
  // docx exposes ParagraphProperties.root for appending <w:sectPr> inside <w:pPr>
  (para as unknown as { properties: { root: unknown[] } }).properties.root.push(
    new SectionProperties(properties),
  );
  return para;
};

/**
 * Compiles an MDAST `Root` (including any `SectionNode`s) into block-level
 * `FileChild` elements for `PatchType.DOCUMENT`.
 *
 * @param ast - MDAST `Root` tree for the placeholder
 * @param sectionProps - Base section properties for this patch
 * @param docxProps - Document-level properties and plugins
 * @param compiledFootnotes - Shared footnote registry mutated with compiled footnotes
 * @returns A `PatchType.DOCUMENT` patch object
 */
const compileDocumentPatch = async (
  ast: Root,
  sectionProps: ISectionProps,
  docxProps: IDocxProps,
  compiledFootnotes: Record<number, { children: Paragraph[] }>,
  plugins: IPlugin[],
  autoLayout?: AutoLayoutOptions,
): Promise<IPatch> => {
  const { sections = [] } = await toSections(
    ast,
    {
      plugins,
      docxProps,
      sectionProps,
      autoLayout,
    },
    compiledFootnotes,
  );
  const typedSections = sections as DocxSection[];
  const children: (Paragraph | Table)[] = [];

  typedSections.forEach((sec, idx) => {
    children.push(...sec.children);
    if (sec.properties || idx < typedSections.length - 1) {
      children.push(createSectionBreakParagraph(sec.properties));
    }
  });

  return {
    type: PatchType.DOCUMENT,
    children,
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
  plugins: rawPlugins = [],
  autoLayout,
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
  const mergedDocxProps: IDocxProps = { ...DEFAULT_DOCX_PROPS, ...docxProps };
  const activePlugins = rawPlugins.filter((p): p is IPlugin => Boolean(p));
  const compiledFootnotes: Record<number, { children: Paragraph[] }> = {};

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
      ? { ...sectionProps }
      : {
          ...sectionProps,
          ...entry.sectionProps,
        };

    if (patchType === "paragraph") {
      const { definitions, footnoteDefinitions } = getDefinitions(ast.children);

      for (const fnDef of Object.values(footnoteDefinitions)) {
        if (fnDef.id === undefined) {
          const id = Object.keys(compiledFootnotes).length + 1;
          fnDef.id = id;
          const { sections = [] } = await toSections(
            { type: "root", children: fnDef.children as RootContent[] },
            {
              plugins: activePlugins,
              docxProps: mergedDocxProps,
              sectionProps: patchSectionProps,
              autoLayout,
            },
          );
          compiledFootnotes[id] = {
            children: ((sections[0] as DocxSection | undefined)?.children ??
              []) as Paragraph[],
          };
        }
      }

      compiledPatches[key] = await compileInlinePatch(
        ast,
        definitions,
        footnoteDefinitions,
        patchSectionProps,
        mergedDocxProps,
        activePlugins,
        autoLayout,
      );
    } else {
      compiledPatches[key] = await compileDocumentPatch(
        ast,
        patchSectionProps,
        mergedDocxProps,
        compiledFootnotes,
        activePlugins,
        autoLayout,
      );
    }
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

/**
 * Markdown-friendly patch entry accepted by Markdown-aware `patchDocx` wrappers.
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
 * Options for {@link patchMarkdownDocx}, shared by `@m2d/md2docx` and `@m2d/cli`.
 */
export interface MarkdownPatchDocxOptions<
  T extends PatchDocumentOutputType = "blob",
> extends Omit<PatchDocxOptions<T>, "patches"> {
  readonly patches: Readonly<Record<string, MarkdownPatchEntry>>;
  readonly parseMarkdown: (md: string) => Root;
  readonly parseFrontmatter?: (
    raw: string,
    format: "yaml" | "toml",
  ) => Record<string, unknown>;
  readonly defaultPlugins?: IPlugin[];
  readonly frontmatter?: string;
}

/** Infers whether an MDAST root should be patched as an inline `paragraph` or a block `document`. */
const inferPatchType = (ast: Root): AstPatchType => {
  if (
    ast.children.length === 0 ||
    (ast.children.length === 1 && ast.children[0]?.type === "paragraph")
  ) {
    return "paragraph";
  }
  return "document";
};

/** Type guard checking whether a patch value is an object containing a `markdown` string field. */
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

/**
 * Shared Markdown-to-DOCX template patcher used by `@m2d/md2docx` (browser) and `@m2d/cli` (Node).
 */
export const patchMarkdownDocx = async <
  T extends PatchDocumentOutputType = "blob",
>({
  data,
  patches,
  parseMarkdown,
  parseFrontmatter,
  defaultPlugins = [],
  frontmatter,
  docxProps,
  placeholderDelimiters,
  trimPlaceholders,
  ...rest
}: MarkdownPatchDocxOptions<T>): Promise<OutputByType[T]> => {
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

  const mergedDocxProps: IDocxProps = { ...docxProps };
  if (frontmatter && parseFrontmatter) {
    const fmAst = parseMarkdown(frontmatter);
    const firstNode = fmAst.children[0];
    if (
      firstNode &&
      (firstNode.type === "yaml" || (firstNode.type as string) === "toml") &&
      typeof (firstNode as { value?: unknown }).value === "string"
    ) {
      const parsedFm = parseFrontmatter(
        (firstNode as { value: string }).value,
        firstNode.type as "yaml" | "toml",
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
          compiledPatches[key] = {
            ast: parseMarkdown(String(val)),
            type: "paragraph",
          };
        }
      }
    }
  }

  const { plugins: userPlugins = [], ...restWithoutPlugins } = rest;
  return patchDocx({
    data,
    patches: compiledPatches,
    docxProps: mergedDocxProps,
    plugins: [...defaultPlugins, ...userPlugins],
    placeholderDelimiters,
    trimPlaceholders,
    ...restWithoutPlugins,
  });
};
