import { Document, Packer } from "docx";
import type { Root } from "mdast";
import { toSections } from "./section";
import type { ToDocxOptions } from "./utils";

/**
 * Converts an MDAST (Markdown Abstract Syntax Tree) into a DOCX document.
 * @param astInput - Single `Root` MDAST tree (may contain `type: "section"` container nodes for multi-section layouts).
 * @param options - Conversion configuration (`plugins`, `docxProps`, `sectionProps`, `autoLayout`, `outputType`).
 * @returns A DOCX document in the specified format.
 */
export const toDocx = async (astInput: Root, options: ToDocxOptions = {}) => {
  const { outputType = "blob" } = options;
  const docOptions = await toSections(astInput, options);
  return Packer.pack(new Document(docOptions), outputType);
};

export type * from "@m2d/mdast";
export type {
  AutoLayoutOptions,
  ContentLayoutMetrics,
  IDocxDocumentProps,
  IDocxProps,
  IPlugin,
  ISectionProps,
  ToDocxOptions,
} from "./utils";
