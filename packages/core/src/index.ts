import { Document, type OutputType, Packer } from "docx";
import type { Root } from "mdast";
import { toSections } from "./section";
import {
  DEFAULT_SECTION_PROPS,
  type IDocxProps,
  type ISectionProps,
} from "./utils";

/**
 * Converts an MDAST (Markdown Abstract Syntax Tree) into a DOCX document.
 * @param astInput - Single `Root` MDAST tree (may contain `type: "section"` container nodes for multi-section layouts).
 * @param docxProps - General document properties and plugins. @see https://docx.js.org/#/usage/document
 * @param sectionProps - Base properties for each document section (overridden by `SectionNode.data`). @see https://docx.js.org/#/usage/sections
 * @param outputType - The desired output format (default: `"blob"`). @see https://docx.js.org/#/usage/packers
 * @returns A DOCX document in the specified format.
 */
export const toDocx = async (
  astInput: Root,
  docxProps: IDocxProps = {},
  sectionProps: ISectionProps = DEFAULT_SECTION_PROPS,
  outputType: OutputType = "blob",
) => {
  const docOptions = await toSections(astInput, docxProps, sectionProps);
  return Packer.pack(new Document(docOptions), outputType);
};

export type * from "@m2d/mdast";
export type {
  AutoLayoutOptions,
  ContentLayoutMetrics,
  IDocxProps,
  IPlugin,
  ISectionProps,
} from "./utils";
