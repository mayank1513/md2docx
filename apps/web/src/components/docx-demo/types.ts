import type { PRESETS } from "./constants";

export type PresetId = (typeof PRESETS)[number]["id"];

export type TargetId = "md2docx" | "mdast2docx" | "remark-docx";

export type CodeEngine = "code" | "lowlight" | "shiki";

export type ImageEngine = "worker" | "main" | "wasm";

export interface CodeEngineOption {
  id: CodeEngine;
  name: string;
  badge: string;
  pkg: string;
  desc: string;
}

export interface ImageEngineOption {
  id: ImageEngine;
  name: string;
  badge: string;
  pkg: string;
  desc: string;
}

export interface TargetOption {
  id: TargetId;
  name: string;
  badge: string;
  desc: string;
  isServer?: boolean;
}

export type PluginId =
  | "code"
  | "frontmatter"
  | "math"
  | "mermaid"
  | "image"
  | "table"
  | "list"
  | "html"
  | "emoji";

export interface PluginDefinition {
  id: PluginId;
  name: string;
  fnName: string;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
}

export type ViewMode =
  | "edit"
  | "preview"
  | "tiptap"
  | "metadata"
  | "code"
  | "docx";

export type ExecutionMode = "client" | "server";

export interface FrontmatterLayoutOptions {
  coverPage: boolean;
  infoBox: boolean;
}

export type TimingResult = {
  mode: "client" | "server";
  targetName: string;
  renderTimeMs: number;
  networkTimeMs?: number;
  totalTimeMs: number;
  sizeKb: number;
};
