import {
  Bookmark,
  BorderStyle,
  CheckBox,
  ExternalHyperlink,
  Footer,
  FootnoteReferenceRun,
  Header,
  InternalHyperlink,
  type IParagraphOptions,
  type IPropertiesOptions,
  Paragraph,
  ShadingType,
  type Table,
  TextRun,
} from "docx";
import type { Blockquote, Root, RootContent } from "mdast";
import type {
  BlockNodeChildrenProcessor,
  Definitions,
  DocxSection,
  FooterAst,
  FootnoteDefinitions,
  HeaderAst,
  IDefaultMdastToDocxSectionProps,
  IDocxProps,
  InlineChildrenProcessor,
  InlineDocxNodes,
  IPlugin,
  ISectionProps,
  MutableRunOptions,
  ToDocxOptions,
} from "./utils";
import {
  DEFAULT_DOCX_PROPS,
  DEFAULT_SECTION_PROPS,
  DOCX_METADATA_MAP,
  getDefinitions,
  getTextContent,
  warnOnce,
} from "./utils";

/**
 * Creates an inline content processor that converts MDAST inline elements to DOCX-compatible runs.
 * @param definitions - Map of definitions
 * @param footnoteDefinitions - Map of footnote definitions
 * @param imageResolver - Function to resolve image URLs to IImageOptions
 * @returns Function that processes inline node children recursively
 */
export const createInlineProcessor = (
  definitions: Definitions,
  footnoteDefinitions: FootnoteDefinitions,
  plugins: IPlugin[],
  trimInnerSpaces: boolean,
) => {
  const normalizeText = (text: string) =>
    trimInnerSpaces ? text.replace(/ +/g, " ") : text;
  /** inline node children processor */
  const processInlineNodeChildren: InlineChildrenProcessor = (
    node,
    runProps = {},
  ) =>
    (
      node.children?.map((node) => {
        const docxNodes: InlineDocxNodes[] = plugins.flatMap(
          (plugin) =>
            plugin.inline?.(
              node,
              runProps,
              definitions,
              footnoteDefinitions,
              processInlineNodeChildren,
            ) ?? [],
        );

        const newRunProps = Object.assign({}, runProps, node.data);
        // @ts-expect-error - node might not have url or identifier, but we are already handling those cases.
        const url = node.url ?? definitions[node.identifier?.toUpperCase()];

        switch (node.type) {
          case "text":
            return [
              ...docxNodes,
              ...(newRunProps.pre
                ? node.value.split("\n").map(
                    (text) =>
                      new TextRun({
                        text: normalizeText(text),
                        ...newRunProps,
                        break: 1,
                      }),
                  )
                : parseFormattedTextRuns(
                    node.value,
                    newRunProps,
                    normalizeText,
                  )),
            ];
          case "checkbox":
            // skipcq: JS-0066
            return [...docxNodes, new CheckBox({ checked: !!node.checked })];
          case "break":
            return [...docxNodes, new TextRun({ break: 1 })];
          case "inlineCode":
            return [
              ...docxNodes,
              new TextRun({
                text: normalizeText(node.value),
                ...newRunProps,
                style: "code",
                font: { name: "Consolas" },
              }),
            ];
          case "emphasis":
            newRunProps.italics = true;
            return [
              ...docxNodes,
              ...processInlineNodeChildren(node, newRunProps),
            ];
          case "strong":
            newRunProps.bold = true;
            return [
              ...docxNodes,
              ...processInlineNodeChildren(node, newRunProps),
            ];
          case "delete":
            newRunProps.strike = true;
            return [
              ...docxNodes,
              ...processInlineNodeChildren(node, newRunProps),
            ];
          case "link":
          case "linkReference":
            if (!url) {
              return [
                ...docxNodes,
                ...processInlineNodeChildren(node, newRunProps),
              ];
            }
            newRunProps.underline = {};
            return [
              ...docxNodes,
              url.startsWith("#")
                ? new InternalHyperlink({
                    anchor: url.slice(1),
                    children: processInlineNodeChildren(node, newRunProps),
                  })
                : new ExternalHyperlink({
                    link: url,
                    children: processInlineNodeChildren(node, newRunProps),
                  }),
            ];
          case "footnoteReference":
            return [
              ...docxNodes,
              new FootnoteReferenceRun(
                footnoteDefinitions[node.identifier?.toUpperCase()]?.id ?? 0,
              ),
            ];
          case "fragment":
            return [
              ...docxNodes,
              ...processInlineNodeChildren(node, newRunProps),
            ];
          // Already handled by a plugin
          case "":
            return [...docxNodes];
          default:
            warnOnce(
              `inline:${node.type}`,
              `Unsupported inline node type: ${node.type}`,
            );
            return [...docxNodes];
        }
      }) ?? []
    ).flat();

  return processInlineNodeChildren;
};

/**
 * Parses flat `key: value` metadata from a YAML frontmatter block into `docxProps`
 * when the target property is not already set.
 */
const applyYamlMetadata = (value: string, docxProps?: IDocxProps): void => {
  if (!docxProps) return;
  for (const line of value.split(/\r?\n/)) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;

    const key = line.slice(0, colonIdx).trim().toLowerCase();
    const rawValue = line
      .slice(colonIdx + 1)
      .trim()
      .replace(/^(['"])(.*)\1$/, "$2");

    if (!key || !rawValue) continue;
    const prop = DOCX_METADATA_MAP[key];
    if (prop && docxProps[prop] === undefined) {
      docxProps[prop] = rawValue;
    }
  }
};

/**
 * Trims leading and trailing ASCII hyphens (`-`) in linear time without regex backtracking.
 *
 * @param str - Input string to trim.
 * @returns Substring with leading and trailing `-` characters removed.
 */
const trimHyphens = (str: string): string => {
  let start = 0;
  let end = str.length;
  while (start < end && str.charCodeAt(start) === 45) start++;
  while (end > start && str.charCodeAt(end - 1) === 45) end--;
  return str.slice(start, end);
};

/**
 * Splits plain inline text into styled DOCX `TextRun` instances, supporting
 * `==highlight==`, `~subscript~`, and `^superscript^` markdown extensions.
 *
 * @param value - Raw text node content.
 * @param runProps - Inherited run formatting options.
 * @param normalizeText - Text whitespace normalizer.
 * @returns Array of formatted DOCX `TextRun` nodes.
 */
const parseFormattedTextRuns = (
  value: string,
  runProps: MutableRunOptions,
  normalizeText: (text: string) => string,
): TextRun[] => {
  const parts = value.split(/(==[^=\n]+==|~[^~\s\n]+~|\^[^^\s\n]+\^)/g);
  const out: TextRun[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith("==") && part.endsWith("==") && part.length > 4) {
      out.push(
        new TextRun({
          text: normalizeText(part.slice(2, -2)),
          ...runProps,
          highlight: "yellow",
        }),
      );
    } else if (part.startsWith("~") && part.endsWith("~") && part.length > 2) {
      out.push(
        new TextRun({
          text: normalizeText(part.slice(1, -1)),
          ...runProps,
          subScript: true,
        }),
      );
    } else if (part.startsWith("^") && part.endsWith("^") && part.length > 2) {
      out.push(
        new TextRun({
          text: normalizeText(part.slice(1, -1)),
          ...runProps,
          superScript: true,
        }),
      );
    } else {
      out.push(
        new TextRun({
          text: normalizeText(part),
          ...runProps,
        }),
      );
    }
  }
  return out;
};

const CALLOUT_STYLES: Record<
  string,
  { label: string; color: string; fill: string }
> = {
  NOTE: { label: "Note", color: "2f81f7", fill: "f0f7ff" },
  TIP: { label: "Tip", color: "1a7f37", fill: "f0fdf4" },
  IMPORTANT: { label: "Important", color: "8250df", fill: "f5f3ff" },
  WARNING: { label: "Warning", color: "9a6700", fill: "fffbeb" },
  CAUTION: { label: "Caution", color: "cf222e", fill: "fef2f2" },
};

/**
 * Extracts GitHub-style alert metadata (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`,
 * `[!CAUTION]`) from a blockquote node and returns a shallow clone with the marker stripped.
 *
 * @param blockquoteNode - MDAST node to inspect.
 * @returns Callout style and cloned blockquote without the `[!TYPE]` prefix, or `null`.
 */
const extractCallout = (
  blockquoteNode: RootContent,
): {
  style: { label: string; color: string; fill: string };
  clonedNode: Blockquote;
} | null => {
  if (blockquoteNode.type !== "blockquote" || !blockquoteNode.children.length) {
    return null;
  }
  const first = blockquoteNode.children[0];
  if (first.type !== "paragraph" || !first.children.length) return null;
  const firstInline = first.children[0];
  if (firstInline.type !== "text") return null;
  const match =
    /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\s*\r?\n|\s+)?/i.exec(
      firstInline.value,
    );
  if (!match) return null;
  const key = match[1].toUpperCase();
  const style = CALLOUT_STYLES[key];
  if (!style) return null;

  const remainingText = firstInline.value.slice(match[0].length);
  const updatedFirstInline = remainingText
    ? [{ ...firstInline, value: remainingText }, ...first.children.slice(1)]
    : first.children.slice(1);
  const updatedChildren = updatedFirstInline.length
    ? [
        { ...first, children: updatedFirstInline },
        ...blockquoteNode.children.slice(1),
      ]
    : blockquoteNode.children.slice(1);

  return {
    style,
    clonedNode: {
      ...blockquoteNode,
      children: updatedChildren,
    },
  };
};

/**
 * Creates a block-level MDAST children processor for a section.
 */
const createBlockProcessor = (
  definitions: Definitions,
  footnoteDefinitions: FootnoteDefinitions,
  plugins: IPlugin[],
  trimInnerSpaces: boolean,
  useTitle: boolean,
  docxProps?: IDocxProps,
  bookmarkCounts = new Map<string, number>(),
): BlockNodeChildrenProcessor => {
  const processInlineNodeChildren = createInlineProcessor(
    definitions,
    footnoteDefinitions,
    plugins,
    trimInnerSpaces,
  );

  const processBlockNodeChildren: BlockNodeChildrenProcessor = (
    parent,
    paraProps,
  ) =>
    parent.children?.flatMap((node) => {
      const newParaProps = { ...paraProps };
      const docxNodes = plugins.flatMap(
        (plugin) =>
          plugin.block?.(
            node,
            newParaProps,
            processBlockNodeChildren,
            processInlineNodeChildren,
          ) ?? [],
      );
      Object.assign(newParaProps, node.data);
      switch (node.type) {
        case "paragraph": {
          const preStyles: IParagraphOptions = newParaProps.pre
            ? { alignment: "left" }
            : {};
          const checkbox =
            typeof newParaProps.checked === "boolean"
              ? [
                  new CheckBox({
                    checked: newParaProps.checked,
                    checkedState: { value: "2611" },
                    uncheckedState: { value: "2610" },
                  }),
                  new TextRun(" "),
                ]
              : [];
          return [
            ...docxNodes,
            new Paragraph({
              ...preStyles,
              ...newParaProps,
              children: [
                ...checkbox,
                // @ts-expect-error -- passing all data
                ...processInlineNodeChildren(node, newParaProps),
              ],
            }),
          ];
        }
        case "heading": {
          const baseSlug =
            trimHyphens(
              getTextContent(node)
                .trim()
                .toLowerCase()
                .replace(/[. ]+/g, "-")
                .replace(/[^a-z0-9_-]/g, ""),
            ) || "section";
          const seenCount = bookmarkCounts.get(baseSlug) ?? 0;
          bookmarkCounts.set(baseSlug, seenCount + 1);
          const bookmarkId =
            seenCount === 0 ? baseSlug : `${baseSlug}-${seenCount}`;
          return [
            new Paragraph({
              ...newParaProps,
              ...docxNodes,
              // @ts-expect-error - TypeScript does not infer depth to always be between 1 and 6, but it is ensured by MDAST specs
              heading: useTitle
                ? node.depth === 1
                  ? "Title"
                  : `Heading${node.depth - 1}`
                : `Heading${node.depth}`,
              children: [
                new Bookmark({
                  id: bookmarkId,
                  // @ts-expect-error -- passing all data
                  children: processInlineNodeChildren(node, newParaProps),
                }),
              ],
            }),
          ];
        }
        case "code":
          return [
            ...docxNodes,
            new Paragraph({
              border: {
                bottom: { style: BorderStyle.SINGLE, space: 5, size: 1 },
                left: { style: BorderStyle.SINGLE, space: 10, size: 1 },
                right: { style: BorderStyle.SINGLE, space: 5, size: 1 },
                top: { style: BorderStyle.SINGLE, space: 6, size: 1 },
              },
              ...newParaProps,
              alignment: "left",
              style: "blockCode",
              keepLines: true,
              children: node.value.split("\n").map(
                (line, i) =>
                  // @ts-expect-error -- ok to pass extra data
                  new TextRun({
                    ...newParaProps,
                    text: line,
                    break: i === 0 ? 0 : 1,
                    style: "code",
                    font: { name: "Consolas" },
                  }),
              ),
            }),
          ];
        case "list":
          newParaProps.bullet = {
            level: (newParaProps.bullet?.level ?? -1) + 1,
          };
          if (node.ordered) {
            warnOnce(
              "ordered-list-numbering",
              "Please add numbering plugin to support ordered lists. For now, we use only bullets for both the ordered and the unordered list.",
            );
          }
          return [
            ...docxNodes,
            ...processBlockNodeChildren(node, newParaProps),
          ];
        case "blockquote": {
          const callout = extractCallout(node);
          if (callout) {
            const { style, clonedNode } = callout;
            newParaProps.indent = { left: 480 };
            newParaProps.shading = {
              type: ShadingType.CLEAR,
              fill: style.fill,
            };
            newParaProps.border = {
              ...newParaProps.border,
              left: {
                style: BorderStyle.SINGLE,
                size: 24,
                space: 12,
                color: style.color,
              },
            };
            const titleParagraph = new Paragraph({
              ...newParaProps,
              spacing: { before: 120, after: 60 },
              children: [
                new TextRun({
                  text: style.label,
                  bold: true,
                  color: style.color,
                }),
              ],
            });
            return [
              ...docxNodes,
              titleParagraph,
              ...processBlockNodeChildren(clonedNode, newParaProps),
            ];
          }
          newParaProps.indent = { left: 720, hanging: 360 };
          newParaProps.border = {
            ...newParaProps.border,
            left: {
              style: BorderStyle.INSET,
              size: 20,
              space: 14,
              color: "aaaaaa",
            },
          };
          return [
            ...docxNodes,
            ...processBlockNodeChildren(node, newParaProps),
          ];
        }
        case "listItem":
          newParaProps.checked = node.checked;
          return [
            ...docxNodes,
            ...processBlockNodeChildren(node, newParaProps),
          ];
        case "thematicBreak":
          return [
            ...docxNodes,
            new Paragraph({
              ...node.data,
              border: { top: { style: BorderStyle.SINGLE, size: 6 } },
            }),
          ];
        case "definition":
        case "footnoteDefinition":
          return docxNodes;
        case "table":
          warnOnce("table", "Please add table plugin to support tables.");
          return docxNodes;
        case "fragment":
          return [
            ...docxNodes,
            ...processBlockNodeChildren(node, newParaProps),
          ];
        case "":
          return docxNodes;
        case "yaml":
          if (typeof (node as { value?: unknown }).value === "string") {
            applyYamlMetadata((node as { value: string }).value, docxProps);
          }
          return docxNodes;
        default:
          warnOnce(
            `block:${node.type}`,
            `May be an unsupported node type: ${node.type}`,
            node,
          );
          return docxNodes;
      }
    });

  return processBlockNodeChildren;
};

interface CompileHeaderFooterOptions<T extends Header | Footer> {
  astInput: HeaderAst | FooterAst | undefined;
  Constructor: new (options: { children: (Paragraph | Table)[] }) => T;
  definitions: Definitions;
  sectionProps?: ISectionProps;
  docxProps?: IDocxProps;
  plugins?: IPlugin[];
}

/**
 * Compiles `headerAst` / `footerAst` into `docx` `Header` / `Footer` slots.
 * Returns an empty `default` header/footer when `astInput === false` to unlink inheritance.
 */
const compileHeaderFooter = async <T extends Header | Footer>({
  astInput,
  Constructor,
  definitions,
  sectionProps,
  docxProps,
  plugins = [],
}: CompileHeaderFooterOptions<T>): Promise<
  { default?: T; first?: T; even?: T } | undefined
> => {
  if (astInput === false) {
    return { default: new Constructor({ children: [] }) };
  }
  if (!astInput) return undefined;

  const astMap = "type" in astInput ? { default: astInput as Root } : astInput;
  const result: { default?: T; first?: T; even?: T } = {};

  for (const key of ["default", "first", "even"] as const) {
    const ast = astMap[key];
    if (ast) {
      const subSection = await compileSectionContent(ast.children, {
        definitions,
        sectionProps: {
          ...sectionProps,
          headerAst: undefined,
          footerAst: undefined,
        },
        docxProps,
        plugins,
      });
      result[key] = new Constructor({
        children: subSection.children as (Paragraph | Table)[],
      });
    }
  }
  return result;
};

interface CompileSectionContentOptions {
  definitions: Definitions;
  footnoteDefinitions?: FootnoteDefinitions;
  sectionProps?: ISectionProps;
  docxProps?: IDocxProps;
  plugins?: IPlugin[];
  bookmarkCounts?: Map<string, number>;
}

/**
 * Compiles a flat list of MDAST block nodes (within a single section) into a DOCX section.
 *
 * @param children - Block-level MDAST children belonging to this section
 * @param options - Compilation context (`definitions`, `footnoteDefinitions`, `sectionProps`, `docxProps`, `plugins`)
 * @returns A compiled DOCX section object
 */
const compileSectionContent = async (
  children: RootContent[],
  {
    definitions,
    footnoteDefinitions = {},
    sectionProps: rawSectionProps,
    docxProps,
    plugins = [],
    bookmarkCounts,
  }: CompileSectionContentOptions,
): Promise<DocxSection> => {
  const { useTitle, trimInnerSpaces, headerAst, footerAst, ...sectionProps } = {
    ...DEFAULT_SECTION_PROPS,
    ...rawSectionProps,
  } as IDefaultMdastToDocxSectionProps;

  const processBlockNodeChildren = createBlockProcessor(
    definitions,
    footnoteDefinitions,
    plugins,
    trimInnerSpaces,
    useTitle,
    docxProps,
    bookmarkCounts,
  );

  const commonHeaderFooterOptions = {
    definitions,
    sectionProps: rawSectionProps,
    docxProps,
    plugins,
  };
  const [generatedHeaders, generatedFooters] = await Promise.all([
    compileHeaderFooter({
      astInput: headerAst,
      Constructor: Header,
      ...commonHeaderFooterOptions,
    }),
    compileHeaderFooter({
      astInput: footerAst,
      Constructor: Footer,
      ...commonHeaderFooterOptions,
    }),
  ]);

  const headers = { ...sectionProps.headers, ...generatedHeaders };
  const footers = { ...sectionProps.footers, ...generatedFooters };

  return {
    ...sectionProps,
    ...(Object.keys(headers).length ? { headers } : {}),
    ...(Object.keys(footers).length ? { footers } : {}),
    children: processBlockNodeChildren(
      { type: "root", children },
      rawSectionProps?.footnoteProps || {},
    ),
  };
};

/**
 * Converts a single MDAST `Root` tree (which may contain `type: "section"` container nodes,
 * including nodes wrapped by plugins during `preprocess`) into `IPropertiesOptions`
 * ready to be passed directly to `new Document(...)`.
 *
 * @param root - The root MDAST tree
 * @param options - Conversion options (`plugins`, `docxProps`, `sectionProps`, `autoLayout`)
 * @param footnotes - Optional shared footnotes registry for collision-free merging across calls
 * @returns Document properties object (`{ ...docProps, footnotes, sections }`)
 */
export const toSections = async (
  root: Root,
  options: ToDocxOptions = {},
  footnotes: Record<number, { children: Paragraph[] }> = {},
): Promise<IPropertiesOptions> => {
  const {
    plugins = [],
    docxProps = {},
    sectionProps = DEFAULT_SECTION_PROPS,
    autoLayout,
  } = options;
  const activePlugins = plugins.filter((p): p is IPlugin => Boolean(p));
  const finalDocxProps: IDocxProps = {
    ...DEFAULT_DOCX_PROPS,
    ...docxProps,
  };
  const { definitions, footnoteDefinitions } = getDefinitions(root.children);
  warnOnce.reset();

  for (const plugin of activePlugins) {
    await plugin?.preprocess?.(root, definitions, finalDocxProps, autoLayout);
  }

  const baseCompileOptions = {
    definitions,
    docxProps: finalDocxProps,
    plugins: activePlugins,
    bookmarkCounts: new Map<string, number>(),
  };
  const sectionCompileOptions: CompileSectionContentOptions = {
    ...baseCompileOptions,
    footnoteDefinitions,
    sectionProps,
  };

  const footnoteOffset = Object.keys(footnotes).length;
  await Promise.all(
    Object.values(footnoteDefinitions).map(async (footnote, index) => {
      const footnoteId = footnoteOffset + index + 1;
      footnote.id = footnoteId;
      footnotes[footnoteId] = (await compileSectionContent(
        footnote.children as RootContent[],
        {
          ...baseCompileOptions,
          sectionProps: { footnoteProps: sectionProps.footnoteProps },
        },
      )) as { children: Paragraph[] };
    }),
  );

  const sectionPromises: Promise<DocxSection>[] = [];
  let looseNodes: RootContent[] = [];

  const flushLoose = () => {
    if (looseNodes.length === 0) return;
    sectionPromises.push(
      compileSectionContent(looseNodes, sectionCompileOptions),
    );
    looseNodes = [];
  };

  for (const child of root.children) {
    if (child.type === "section") {
      flushLoose();
      sectionPromises.push(
        compileSectionContent(child.children ?? [], {
          ...sectionCompileOptions,
          sectionProps: { ...sectionProps, ...(child.data as ISectionProps) },
        }),
      );
    } else {
      looseNodes.push(child);
    }
  }

  flushLoose();

  if (sectionPromises.length === 0) {
    sectionPromises.push(compileSectionContent([], sectionCompileOptions));
  }

  const sections = await Promise.all(sectionPromises);

  for (const plugin of activePlugins) {
    await plugin?.postprocess?.(sections);
  }

  return {
    ...finalDocxProps,
    footnotes,
    sections,
  };
};
