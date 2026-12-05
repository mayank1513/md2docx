export type { IDocxProps, ISectionProps } from "@m2d/core";
export {
  type AstPatchType,
  detectPlaceholders,
  type MdastPatchObject,
  type PatchDocxOptions,
  type PatchEntry,
  PatchType,
  patchDetector,
} from "@m2d/patch";
export type { Mdast2DocxPluginProps } from "@m2d/remark-docx";
export type { OutputType } from "docx";
export * from "./md2docx";
export * from "./patch";
