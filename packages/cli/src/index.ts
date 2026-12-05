export type { IDocxProps, IPlugin, ISectionProps } from "@m2d/core";
export { detectPlaceholders, PatchType } from "@m2d/patch";
export type { Mdast2DocxNodePluginProps } from "@m2d/remark-docx-node";
export type { OutputByType, OutputType } from "docx";
export type {
  NodeMarkdownPatchEntry,
  NodePatchDocxOptions,
  ToDocxFileOptions,
} from "./shared";
export {
  DEFAULT_CONFIG,
  defineConfig,
  md2docx,
  patchDocx,
  toDocxFile,
} from "./shared";
