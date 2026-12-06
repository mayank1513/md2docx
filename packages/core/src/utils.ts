import type {
  BlockContent,
  DefinitionContent,
  EmptyNode,
  Mutable,
  Node,
  Optional,
  Parent,
  Root,
  RootContent,
} from "@m2d/mdast";
import type * as DOCX from "docx";
import type {
  CheckBox,
  Math as DOCXMath,
  ExternalHyperlink,
  FootnoteReferenceRun,
  ImageRun,
  InternalHyperlink,
  IParagraphOptions,
  IPropertiesOptions,
  IRunOptions,
  Paragraph,
  Table,
  TextRun,
} from "docx";

export { convertInchesToTwip, convertMillimetersToTwip } from "docx";

import { PageOrientation } from "docx";

/** Type representing definition mappings */
export type Definitions = Record<string, string>;

/** Type representing footnote definitions */
export type FootnoteDefinitions = Record<
  string,
  { children: (BlockContent | DefinitionContent)[]; id?: number }
>;

/**
 * Extracts definitions and footnote definitions from a list of MDAST nodes.
 *
 * @param nodes - Array of MDAST nodes.
 * @returns An object containing `definitions` and `footnoteDefinitions`.
 */
export const getDefinitions = (nodes: RootContent[]) => {
  const definitions: Definitions = {};
  const footnoteDefinitions: FootnoteDefinitions = {};
  nodes.forEach((node) => {
    if (node.type === "definition") {
      definitions[node.identifier.toUpperCase()] = node.url;
    } else if (node.type === "footnoteDefinition") {
      footnoteDefinitions[node.identifier.toUpperCase()] = {
        children: node.children,
      };
    } else if ((node as Parent).children?.length) {
      const childDefs = getDefinitions((node as Parent).children);
      Object.assign(definitions, childDefs.definitions);
      Object.assign(footnoteDefinitions, childDefs.footnoteDefinitions);
    }
  });
  return { definitions, footnoteDefinitions };
};

/** Type representing an extended RootContent node
 * - this type is used to avoid type errors when setting type to empty string (in case you want to avoid reprocessing that node.) in plugins
 */
type ExtendedRootContent<T extends Node = EmptyNode> = RootContent | T;

/**
 * Extracts the textual content from a given MDAST node.
 * Recursively processes child nodes if present.
 *
 * @param node - The MDAST node to extract text from.
 * @returns The combined text content of the node and its children.
 */
export const getTextContent = (node: ExtendedRootContent): string => {
  if ((node as Parent).children?.length)
    return (node as Parent).children.map(getTextContent).join("");

  return (node as { value?: string }).value ?? "";
};

export interface HeaderFooterAstOptions {
  readonly default?: Root;
  readonly first?: Root;
  readonly even?: Root;
}

export type HeaderAst = Root | HeaderFooterAstOptions | false;
export type FooterAst = Root | HeaderFooterAstOptions | false;

/**
 * Default configuration for converting MDAST to DOCX, including title handling.
 */
export interface IDefaultMdastToDocxSectionProps
  extends Omit<DOCX.ISectionOptions, "children"> {
  /**
   * If true, H1 corresponds to the title, H2 to Heading1, etc.
   * @default true
   */
  useTitle: boolean;

  /**
   * Should trim multiple white spaces in text nodes? 'a    b' will become 'a b'
   */
  trimInnerSpaces: boolean;

  /**
   * Configures paragraph and run styling options specifically for footnote content rendering
   */
  footnoteProps?: MutableParaOptions & MutableRunOptions;

  /**
   * Pre-parsed MDAST Root for section headers.
   */
  headerAst?: HeaderAst;

  /**
   * Pre-parsed MDAST Root for section footers.
   */
  footerAst?: FooterAst;
}

/**
 * Defines properties for a document section, omitting the "children" property from ISectionOptions.
 * Also defining properties for MDAST to DOCX conversion
 */
export type ISectionProps = Optional<IDefaultMdastToDocxSectionProps>;

export const DEFAULT_SECTION_PROPS: IDefaultMdastToDocxSectionProps = {
  useTitle: true,
  trimInnerSpaces: true,
};

/**
 * Pure `docx.Document` options, excluding sections and footnotes (which are managed internally).
 */
export type IDocxProps = Omit<
  Mutable<IPropertiesOptions>,
  "sections" | "footnotes"
>;

/** Alias for pure `docx.Document` options. */
export type IDocxDocumentProps = IDocxProps;

/**
 * Configuration options for `toDocx` and `toSections`.
 */
export interface ToDocxOptions {
  /** Plugins to extend MDAST-to-DOCX conversion. */
  plugins?: Array<Optional<IPlugin>>;
  /** Pure `docx.Document` options (`title`, `creator`, `styles`, `numbering`, etc.). */
  docxProps?: IDocxProps;
  /** Base section properties applied to each section (overridden by `SectionNode.data`). */
  sectionProps?: ISectionProps;
  /** Default adaptive layout / auto-scaling configuration shared across plugins. */
  autoLayout?: AutoLayoutOptions;
  /** Desired output format (`"blob"`, `"buffer"`, `"base64"`, etc.). @default "blob" */
  outputType?: DOCX.OutputType;
}

export const DEFAULT_DOCX_PROPS: IDocxProps = {
  styles: {
    default: {
      document: {
        paragraph: {
          spacing: { before: 175, line: 300 },
          alignment: "thaiDistribute",
        },
        run: { size: 24 },
      },
      heading1: { paragraph: { spacing: { before: 350 } } },
      heading2: { paragraph: { spacing: { before: 350 } } },
      heading3: { paragraph: { spacing: { before: 350 } } },
      heading4: { paragraph: { spacing: { before: 350 } } },
      heading5: { paragraph: { spacing: { before: 350 } } },
      heading6: { paragraph: { spacing: { before: 350 } } },
    },
  },
};

/**
 * Mutable version of IRunOptions where all properties are writable.
 */
export type MutableRunOptions = Mutable<Omit<IRunOptions, "children">> & {
  pre?: boolean;
};

export type InlineDocxNodes =
  | TextRun
  | ImageRun
  | InternalHyperlink
  | ExternalHyperlink
  | DOCXMath
  | CheckBox
  | FootnoteReferenceRun;
export type InlineProcessor = (
  node: ExtendedRootContent,
  runProps: MutableRunOptions,
) => InlineDocxNodes[];

export type InlineChildrenProcessor = (
  node: Parent,
  runProps?: MutableRunOptions,
) => InlineDocxNodes[];

/**
 * Mutable version of IParagraphOptions where all properties are writable.
 */
export type MutableParaOptions = Omit<
  Mutable<IParagraphOptions>,
  "children"
> & {
  checked?: boolean | null;
  pre?: boolean;
};

export type BlockNodeProcessor = (
  node: ExtendedRootContent,
  paraProps: MutableParaOptions,
) => (Paragraph | Table)[];

export type BlockNodeChildrenProcessor = (
  node: Parent | Root,
  paraProps: MutableParaOptions,
) => (Paragraph | Table)[];

export interface DocxSection {
  children: (Paragraph | Table)[];
  headers?: {
    readonly default?: DOCX.Header;
    readonly first?: DOCX.Header;
    readonly even?: DOCX.Header;
  };
  footers?: {
    readonly default?: DOCX.Footer;
    readonly first?: DOCX.Footer;
    readonly even?: DOCX.Footer;
  };
  properties?: DOCX.ISectionPropertiesOptions;
}

/**
 * Interface for extending MDAST to DOCX conversion using plugins.
 */
export interface IPlugin<T extends Node = EmptyNode> {
  /**
   * Processes block-level MDAST nodes and converts them to DOCX elements.
   */
  block?: (
    node: ExtendedRootContent<T>,
    paraProps: MutableParaOptions,
    blockChildrenProcessor: BlockNodeChildrenProcessor,
    inlineChildrenProcessor: InlineChildrenProcessor,
  ) => (Paragraph | Table)[];

  /**
   * Processes inline-level MDAST nodes and converts them to DOCX runs.
   */
  inline?: (
    node: ExtendedRootContent<T>,
    runProps: MutableRunOptions,
    definitions: Definitions,
    footnoteDefinitions: FootnoteDefinitions,
    inlineChildrenProcessor: InlineChildrenProcessor,
  ) => InlineDocxNodes[];

  /**
   * Preprocesses the MDAST tree before the DOCX conversion begins.
   */
  preprocess?: (
    tree: Root,
    definitions: Definitions,
    docxProps?: IDocxProps,
    autoLayout?: AutoLayoutOptions,
  ) => void | Promise<void>;

  /**
   * Post-processes the final DOCX document after conversion.
   * Plugins can use this for cleanup or applying final transformations.
   */
  postprocess?: (sections: DocxSection[]) => void | Promise<void>;
}

/**
 * Deeply merges user options over default options.
 * Later values override earlier ones. Arrays are not merged.
 *
 * @param options - User-provided overrides.
 * @param defaultOptions - Default values.
 * @returns A deeply merged object.
 */
export const mergeOptions = <T>(
  options?: Partial<T>,
  defaultOptions?: Partial<T>,
): T => {
  // biome-ignore lint/suspicious/noExplicitAny: required for dynamically adding/removing keys from object
  const result: any = { ...defaultOptions, ...options };

  if (options) {
    for (const [key, value] of Object.entries(options)) {
      const defaultVal = (defaultOptions as Record<string, unknown>)?.[key];

      if (
        value &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        defaultVal &&
        typeof defaultVal === "object" &&
        !Array.isArray(defaultVal)
      ) {
        result[key] = mergeOptions(value, defaultVal);
      }
    }
  }

  return result as T;
};

export type StringMetadataKey =
  | "title"
  | "creator"
  | "description"
  | "subject"
  | "keywords"
  | "lastModifiedBy";

export const DOCX_METADATA_MAP: Record<string, StringMetadataKey> = {
  title: "title",
  author: "creator",
  creator: "creator",
  description: "description",
  subject: "subject",
  keywords: "keywords",
  tags: "keywords",
  categories: "keywords",
  lastmodifiedby: "lastModifiedBy",
  modifiedby: "lastModifiedBy",
};

const warnedSet = new Set<string>();

/**
 * Emits a warning to console.warn only once per unique key.
 *
 * @param key - Unique identifier for deduplication (e.g. `inline:${type}`)
 * @param message - The warning message
 * @param args - Additional contextual arguments
 */
export const warnOnce = (
  key: string,
  message: string,
  ...args: unknown[]
): void => {
  if (warnedSet.has(key)) return;
  warnedSet.add(key);
  console.warn(`[m2d] ${message}`, ...args);
};

/**
 * Resets the deduplication cache (useful for testing).
 */
warnOnce.reset = (): void => {
  warnedSet.clear();
};

/**
 * Converts an array of `{ ast, props }` section inputs into a single multi-section MDAST `Root`
 * containing `type: "section"` container nodes. Useful for migrating from the deprecated array input.
 */
export const mergeSections = (
  inputs: { ast: Root; props?: ISectionProps }[],
): Root => ({
  type: "root",
  children: inputs.map(
    ({ ast, props }) =>
      ({
        type: "section",
        ...(props ? { data: props } : {}),
        children: ast.children,
      }) as unknown as RootContent,
  ),
});

/** Alias for {@link mergeSections}. */
export const toMultiSectionAst = mergeSections;

const DEFAULT_PAGE_WIDTH_TWIPS = 11906; // A4 width
const DEFAULT_PAGE_HEIGHT_TWIPS = 16838; // A4 height
const A3_PAGE_WIDTH_TWIPS = 16838;
const A3_PAGE_HEIGHT_TWIPS = 23811;
const DEFAULT_MARGIN_TWIPS = 1440; // 1 inch

/**
 * Measured geometry of a block node used by {@link resolveAutoLayout}.
 */
export interface ContentLayoutMetrics {
  /** Estimated natural width of the block in twips (1440 twips = 1 inch). */
  widthTwips?: number;
  /** Natural aspect ratio (`width / height`) when applicable. */
  aspectRatio?: number;
  /** Column count for tables. */
  columns?: number;
  /** Maximum line length in characters for code blocks. */
  maxLineLength?: number;
  /** Printable width of the enclosing section in twips. */
  availableWidthTwips: number;
}

/**
 * Uniform adaptive layout & scaling configuration supported by `@m2d/*` plugins.
 */
export interface AutoLayoutOptions<TNode extends RootContent = RootContent> {
  /** Master toggle (default: `false` to prevent unexpected page breaks). */
  enabled?: boolean;
  /** Scale font sizes down (default `minScale: 0.75`) when content overflows before rotating. */
  autoScaleFont?: boolean | { minScale?: number };
  /** Wrap overflowing content in a Landscape `SectionNode`. */
  autoRotate?: boolean;
  /** Step up page dimensions (e.g. A4 → A3) if Landscape still overflows. */
  autoResize?: boolean;
  /** Override or suppress (`false`) the header on any generated `SectionNode`. */
  headerAst?: HeaderAst;
  /** Override or suppress (`false`) the footer on any generated `SectionNode`. */
  footerAst?: FooterAst;
  /** Custom hook to compute or override `ISectionProps` for the wrapped `SectionNode`. */
  computeSectionProps?: (
    ctx: ContentLayoutMetrics & {
      node: TNode;
      currentSectionProps: ISectionProps;
      suggestedProps?: ISectionProps;
    },
  ) => ISectionProps | undefined;
}

/**
 * Result returned by {@link resolveAutoLayout}.
 */
export interface AutoLayoutResolution {
  /** Recommended font scale factor in `(0, 1]` when `autoScaleFont` applies. */
  fontScale?: number;
  /** New `ISectionProps` to wrap the node in a `SectionNode`, or `undefined` if no wrap is needed. */
  sectionProps?: ISectionProps;
}

const toMarginTwips = (val: unknown, fallback: number): number =>
  typeof val === "number" && Number.isFinite(val) ? val : fallback;

/**
 * Computes the printable content width (in twips) for a section's page geometry.
 */
export const getSectionPrintableWidth = (
  sectionProps?: ISectionProps,
): number => {
  const page = sectionProps?.properties?.page;
  const rawW =
    typeof page?.size?.width === "number"
      ? page.size.width
      : DEFAULT_PAGE_WIDTH_TWIPS;
  const rawH =
    typeof page?.size?.height === "number"
      ? page.size.height
      : DEFAULT_PAGE_HEIGHT_TWIPS;
  const isLandscape = page?.size?.orientation === PageOrientation.LANDSCAPE;
  const pageW = isLandscape ? Math.max(rawW, rawH) : rawW;
  const left = toMarginTwips(page?.margin?.left, DEFAULT_MARGIN_TWIPS);
  const right = toMarginTwips(page?.margin?.right, DEFAULT_MARGIN_TWIPS);
  return Math.max(1440, pageW - left - right);
};

/**
 * Resolves font scaling and/or `SectionNode` rotation/resize props for overflowing content.
 */
export const resolveAutoLayout = <TNode extends RootContent>(
  node: TNode,
  metrics: ContentLayoutMetrics,
  options?: AutoLayoutOptions<TNode>,
  currentSectionProps: ISectionProps = {},
): AutoLayoutResolution => {
  const effective = options;
  if (!effective?.enabled) return {};

  const { widthTwips, availableWidthTwips } = metrics;
  const overflows =
    typeof widthTwips === "number" && widthTwips > availableWidthTwips;

  let fontScale: number | undefined;
  let remainingWidth = widthTwips ?? availableWidthTwips;

  if (overflows && effective.autoScaleFont) {
    const minScale =
      typeof effective.autoScaleFont === "object" &&
      typeof effective.autoScaleFont.minScale === "number"
        ? Math.max(0.4, Math.min(1, effective.autoScaleFont.minScale))
        : 0.75;
    const neededScale = availableWidthTwips / remainingWidth;
    fontScale = Math.max(minScale, neededScale);
    remainingWidth = remainingWidth * fontScale;
  }

  let suggestedProps: ISectionProps | undefined;
  const stillOverflows = remainingWidth > availableWidthTwips;
  const alreadyLandscape =
    currentSectionProps.properties?.page?.size?.orientation ===
    PageOrientation.LANDSCAPE;

  if (stillOverflows && (effective.autoRotate || effective.autoResize)) {
    const page = currentSectionProps.properties?.page;
    const baseW =
      typeof page?.size?.width === "number"
        ? page.size.width
        : DEFAULT_PAGE_WIDTH_TWIPS;
    const baseH =
      typeof page?.size?.height === "number"
        ? page.size.height
        : DEFAULT_PAGE_HEIGHT_TWIPS;
    const left = toMarginTwips(page?.margin?.left, DEFAULT_MARGIN_TWIPS);
    const right = toMarginTwips(page?.margin?.right, DEFAULT_MARGIN_TWIPS);

    let targetW = Math.min(baseW, baseH);
    let targetH = Math.max(baseW, baseH);
    let orientation = page?.size?.orientation;

    if (effective.autoRotate && !alreadyLandscape) {
      orientation = PageOrientation.LANDSCAPE;
    }

    const rotatedPrintable =
      (orientation === PageOrientation.LANDSCAPE ? targetH : targetW) -
      left -
      right;

    if (effective.autoResize && remainingWidth > rotatedPrintable) {
      targetW = Math.max(targetW, A3_PAGE_WIDTH_TWIPS);
      targetH = Math.max(targetH, A3_PAGE_HEIGHT_TWIPS);
    }

    suggestedProps = {
      ...(effective.headerAst !== undefined
        ? { headerAst: effective.headerAst }
        : {}),
      ...(effective.footerAst !== undefined
        ? { footerAst: effective.footerAst }
        : {}),
      properties: {
        ...currentSectionProps.properties,
        page: {
          ...page,
          size: {
            width: targetW,
            height: targetH,
            ...(orientation ? { orientation } : {}),
          },
        },
      },
    };
  }

  const finalSectionProps = effective.computeSectionProps
    ? effective.computeSectionProps({
        ...metrics,
        node,
        currentSectionProps,
        suggestedProps,
      })
    : suggestedProps;

  return {
    ...(fontScale !== undefined ? { fontScale } : {}),
    ...(finalSectionProps ? { sectionProps: finalSectionProps } : {}),
  };
};

/**
 * Applies adaptive layout across a `Root` tree (skipping `SectionNode` nesting
 * when a node is already inside a `SectionNode`).
 */
export const applyAutoLayout = <TNode extends RootContent>(
  tree: Root,
  measure: (
    node: RootContent,
    availableWidthTwips: number,
  ) =>
    | {
        node: TNode;
        metrics: Omit<ContentLayoutMetrics, "availableWidthTwips">;
      }
    | undefined,
  options?: AutoLayoutOptions<TNode>,
  _docxProps?: IDocxProps,
  onScaleFont?: (node: TNode, scale: number) => void,
): void => {
  if (!options?.enabled) return;
  const mergedOptions = options;

  const defaultPrintableW = getSectionPrintableWidth();

  const nextChildren: RootContent[] = [];
  for (const child of tree.children) {
    if (child.type === "section") {
      const secProps = child.data as ISectionProps | undefined;
      const secPrintableW = getSectionPrintableWidth(secProps);
      let pending: Exclude<RootContent, { type: "section" }>[] = [];
      const flushPending = () => {
        if (pending.length > 0) {
          nextChildren.push({
            type: "section",
            ...(secProps ? { data: secProps } : {}),
            children: pending,
          });
          pending = [];
        }
      };

      for (const inner of child.children) {
        const measured = measure(inner, secPrintableW);
        if (!measured) {
          pending.push(inner);
          continue;
        }
        const { fontScale, sectionProps } = resolveAutoLayout(
          measured.node,
          { ...measured.metrics, availableWidthTwips: secPrintableW },
          mergedOptions,
          secProps,
        );
        if (fontScale !== undefined) onScaleFont?.(measured.node, fontScale);
        if (sectionProps) {
          flushPending();
          nextChildren.push({
            type: "section",
            data: sectionProps,
            children: [inner],
          });
        } else {
          pending.push(inner);
        }
      }
      flushPending();
      continue;
    }

    const measured = measure(child, defaultPrintableW);
    if (!measured) {
      nextChildren.push(child);
      continue;
    }

    const { fontScale, sectionProps } = resolveAutoLayout(
      measured.node,
      { ...measured.metrics, availableWidthTwips: defaultPrintableW },
      mergedOptions,
    );
    if (fontScale !== undefined) onScaleFont?.(measured.node, fontScale);

    if (sectionProps) {
      nextChildren.push({
        type: "section",
        data: sectionProps,
        children: [child as Exclude<RootContent, { type: "section" }>],
      } as unknown as RootContent);
    } else {
      nextChildren.push(child);
    }
  }

  tree.children = nextChildren;
};
