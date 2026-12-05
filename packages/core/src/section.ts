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
  type Table,
  TextRun,
} from "docx";
import type { Root, RootContent } from "mdast";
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
                : [
                    new TextRun({
                      text: normalizeText(node.value),
                      ...newRunProps,
                    }),
                  ]),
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
    if (prop && !docxProps[prop]) {
      docxProps[prop] = rawValue;
    }
  }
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
        case "heading":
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
                  id: getTextContent(node).replace(/[. ]+/g, "-").toLowerCase(),
                  // @ts-expect-error -- passing all data
                  children: processInlineNodeChildren(node, newParaProps),
                }),
              ],
            }),
          ];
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
        case "blockquote":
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

/**
 * Compiles `headerAst` / `footerAst` into `docx` `Header` / `Footer` slots.
 * Returns an empty `default` header/footer when `astInput === false` to unlink inheritance.
 */
const compileHeaderFooter = async <T extends Header | Footer>(
  astInput: HeaderAst | FooterAst | undefined,
  Constructor: new (options: { children: (Paragraph | Table)[] }) => T,
  definitions: Definitions,
  props?: ISectionProps,
  docxProps?: IDocxProps,
): Promise<{ default?: T; first?: T; even?: T } | undefined> => {
  if (astInput === false) {
    return { default: new Constructor({ children: [] }) };
  }
  if (!astInput) return undefined;

  const astMap = "type" in astInput ? { default: astInput as Root } : astInput;
  const result: { default?: T; first?: T; even?: T } = {};

  for (const key of ["default", "first", "even"] as const) {
    const ast = astMap[key];
    if (ast) {
      const subSection = await compileSectionContent(
        ast.children,
        definitions,
        {},
        { ...props, headerAst: undefined, footerAst: undefined },
        docxProps,
      );
      result[key] = new Constructor({
        children: subSection.children as (Paragraph | Table)[],
      });
    }
  }
  return result;
};

/**
 * Compiles a flat list of MDAST block nodes (within a single section) into a DOCX section.
 *
 * @param children - Block-level MDAST children belonging to this section
 * @param definitions - Document-wide link definitions map
 * @param footnoteDefinitions - Document-wide footnote definitions map
 * @param props - Resolved section properties
 * @param docxProps - Document-level properties and plugins
 * @returns A compiled DOCX section object
 */
const compileSectionContent = async (
  children: RootContent[],
  definitions: Definitions,
  footnoteDefinitions: FootnoteDefinitions,
  props?: ISectionProps,
  docxProps?: IDocxProps,
): Promise<DocxSection> => {
  const { useTitle, trimInnerSpaces, headerAst, footerAst, ...sectionProps } = {
    ...DEFAULT_SECTION_PROPS,
    ...props,
  } as IDefaultMdastToDocxSectionProps;

  const plugins = (docxProps?.plugins ?? []).filter(
    (p): p is NonNullable<typeof p> => Boolean(p),
  );

  const processBlockNodeChildren = createBlockProcessor(
    definitions,
    footnoteDefinitions,
    plugins,
    trimInnerSpaces,
    useTitle,
    docxProps,
  );

  const [generatedHeaders, generatedFooters] = await Promise.all([
    compileHeaderFooter(headerAst, Header, definitions, props, docxProps),
    compileHeaderFooter(footerAst, Footer, definitions, props, docxProps),
  ]);

  const headers = { ...sectionProps.headers, ...generatedHeaders };
  const footers = { ...sectionProps.footers, ...generatedFooters };

  warnOnce.reset();
  return {
    ...sectionProps,
    ...(Object.keys(headers).length ? { headers } : {}),
    ...(Object.keys(footers).length ? { footers } : {}),
    children: processBlockNodeChildren(
      { type: "root", children },
      props?.footnoteProps || {},
    ),
  };
};

/**
 * Converts a single MDAST `Root` tree (which may contain `type: "section"` container nodes,
 * including nodes wrapped by plugins during `preprocess`) into `IPropertiesOptions`
 * ready to be passed directly to `new Document(...)`.
 *
 * @param root - The root MDAST tree
 * @param docxProps - Global document properties and plugins
 * @param sectionProps - Base properties applied to each section (overridden by `SectionNode.data`)
 * @param footnotes - Optional shared footnotes registry for collision-free merging across calls
 * @returns Document properties object (`{ ...docProps, footnotes, sections }`)
 */
export const toSections = async (
  root: Root,
  docxProps: IDocxProps = {},
  sectionProps: ISectionProps = DEFAULT_SECTION_PROPS,
  footnotes: Record<number, { children: Paragraph[] }> = {},
): Promise<IPropertiesOptions> => {
  const finalDocxProps: IDocxProps = { ...DEFAULT_DOCX_PROPS, ...docxProps };
  const plugins = finalDocxProps.plugins ?? [];
  const { definitions, footnoteDefinitions } = getDefinitions(root.children);

  for (const plugin of plugins) {
    await plugin?.preprocess?.(root, definitions, finalDocxProps);
  }

  const footnoteOffset = Object.keys(footnotes).length;
  await Promise.all(
    Object.values(footnoteDefinitions).map(async (footnote, index) => {
      const footnoteId = footnoteOffset + index + 1;
      footnote.id = footnoteId;
      footnotes[footnoteId] = (await compileSectionContent(
        footnote.children as RootContent[],
        definitions,
        {},
        { footnoteProps: sectionProps.footnoteProps },
        finalDocxProps,
      )) as { children: Paragraph[] };
    }),
  );

  const sectionPromises: Promise<DocxSection>[] = [];
  let looseNodes: RootContent[] = [];

  const flushLoose = () => {
    if (looseNodes.length === 0) return;
    sectionPromises.push(
      compileSectionContent(
        looseNodes,
        definitions,
        footnoteDefinitions,
        sectionProps,
        finalDocxProps,
      ),
    );
    looseNodes = [];
  };

  for (const child of root.children) {
    if (child.type === "section") {
      flushLoose();
      sectionPromises.push(
        compileSectionContent(
          child.children ?? [],
          definitions,
          footnoteDefinitions,
          { ...sectionProps, ...(child.data as ISectionProps) },
          finalDocxProps,
        ),
      );
    } else {
      looseNodes.push(child);
    }
  }

  flushLoose();

  if (sectionPromises.length === 0) {
    sectionPromises.push(
      compileSectionContent([], {}, {}, sectionProps, finalDocxProps),
    );
  }

  const sections = await Promise.all(sectionPromises);

  for (const plugin of plugins) {
    await plugin?.postprocess?.(sections);
  }

  const { plugins: _plugins, ...docProps } = finalDocxProps;
  return {
    ...docProps,
    footnotes,
    sections,
  };
};
