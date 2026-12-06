import {
  BookOpen,
  Check,
  Code2,
  FileText,
  ImageIcon,
  LayoutTemplate,
  Sparkles,
} from "lucide-react";
import { Badge } from "../ui/badge";
import { AVAILABLE_PLUGINS, CODE_ENGINES, IMAGE_ENGINES } from "./constants";
import type { CodeEngine, ImageEngine, PluginId } from "./types";

interface PluginPipelineProps {
  enabledPlugins: Record<PluginId, boolean>;
  activePluginCount: number;
  codeEngine: CodeEngine;
  imageEngine?: ImageEngine;
  coverPage: boolean;
  infoBox: boolean;
  onTogglePlugin: (id: PluginId) => void;
  onSelectCodeEngine: (engine: CodeEngine) => void;
  onSelectImageEngine?: (engine: ImageEngine) => void;
  onSetAllPlugins: (enable: boolean) => void;
  onToggleCoverPage: () => void;
  onToggleInfoBox: () => void;
}

/**
 * Interactive plugin pipeline control grid allowing users to toggle official plugins,
 * switch syntax highlighting engines, and configure frontmatter layout options.
 */
export const PluginPipeline = ({
  enabledPlugins,
  activePluginCount,
  codeEngine,
  imageEngine = "worker",
  coverPage,
  infoBox,
  onTogglePlugin,
  onSelectCodeEngine,
  onSelectImageEngine,
  onSetAllPlugins,
  onToggleCoverPage,
  onToggleInfoBox,
}: PluginPipelineProps) => {
  return (
    <div className="mb-6 p-4 rounded-2xl border border-border/70 bg-card/70 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-xs font-bold text-foreground">
            Official Plugin Suite (Pluggable Pipeline):
          </span>
          <Badge variant="secondary" className="bg-primary/15 text-primary">
            {activePluginCount} of {AVAILABLE_PLUGINS.length} Active
          </Badge>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => onSetAllPlugins(true)}
            className="text-xs px-2 py-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors font-medium cursor-pointer"
          >
            Enable All
          </button>
          <span className="text-border">|</span>
          <button
            type="button"
            onClick={() => onSetAllPlugins(false)}
            className="text-xs px-2 py-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors font-medium cursor-pointer"
          >
            Disable All
          </button>
        </div>
      </div>

      {/* Clickable Plugin Toggle Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2">
        {AVAILABLE_PLUGINS.map((plugin) => {
          const Icon = plugin.icon;
          const isEnabled = enabledPlugins[plugin.id];
          const engineMeta =
            plugin.id === "code"
              ? CODE_ENGINES.find((e) => e.id === codeEngine)
              : plugin.id === "image"
                ? IMAGE_ENGINES.find((e) => e.id === imageEngine)
                : null;
          const displayName = engineMeta?.badge || plugin.name;
          const displayDesc = engineMeta?.desc || plugin.desc;
          return (
            <button
              key={plugin.id}
              type="button"
              onClick={() => onTogglePlugin(plugin.id)}
              className={`flex flex-col text-left p-2.5 rounded-xl border transition-all cursor-pointer select-none ${
                isEnabled
                  ? "bg-primary/5 border-primary/40 shadow-xs"
                  : "bg-muted/30 border-border/40 opacity-50 hover:opacity-80"
              }`}
              title={`Click to ${isEnabled ? "disable" : "enable"} ${displayName}`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <Icon
                  className={`w-4 h-4 ${
                    isEnabled ? "text-primary" : "text-muted-foreground"
                  }`}
                />
                <div
                  className={`w-4 h-4 rounded-md flex items-center justify-center text-[10px] font-bold ${
                    isEnabled
                      ? "bg-primary text-primary-foreground"
                      : "border border-border text-transparent"
                  }`}
                >
                  {isEnabled ? <Check className="w-2.5 h-2.5" /> : null}
                </div>
              </div>
              <div className="overflow-hidden">
                <div
                  className={`font-semibold text-xs truncate ${
                    isEnabled ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {displayName}
                </div>
                <div className="text-[10px] text-muted-foreground truncate">
                  {displayDesc}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Code Syntax Highlighting Engine sub-bar */}
      {enabledPlugins.code && (
        <div className="mt-3 pt-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Code2 className="w-3.5 h-3.5 text-primary" />
            <span className="font-semibold text-foreground">
              Syntax Highlighting Engine:
            </span>
            <span className="hidden sm:inline">
              Select syntax highlighter for code fences and inline tokens
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-muted/50 p-0.5 rounded-lg border border-border/60">
            {CODE_ENGINES.map((engine) => (
              <button
                key={engine.id}
                type="button"
                onClick={() => onSelectCodeEngine(engine.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  codeEngine === engine.id
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
                title={engine.desc}
              >
                {engine.name} ({engine.badge})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Image & SVG Rasterization Engine sub-bar */}
      {enabledPlugins.image && onSelectImageEngine && (
        <div className="mt-3 pt-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <ImageIcon className="w-3.5 h-3.5 text-primary" />
            <span className="font-semibold text-foreground">
              Graphics & SVG Rasterizer:
            </span>
            <span className="hidden sm:inline">
              Choose Worker OffscreenCanvas, Main-Thread Canvas, or Rust WASM
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 bg-muted/50 p-0.5 rounded-lg border border-border/60">
            {IMAGE_ENGINES.map((engine) => (
              <button
                key={engine.id}
                type="button"
                onClick={() => onSelectImageEngine(engine.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  imageEngine === engine.id
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
                title={engine.desc}
              >
                {engine.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Frontmatter Layout Synthesizer sub-bar */}
      {enabledPlugins.frontmatter && (
        <div className="mt-3 pt-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <LayoutTemplate className="w-3.5 h-3.5 text-primary" />
            <span className="font-semibold text-foreground">
              Frontmatter Layout Synthesizer:
            </span>
            <span className="hidden sm:inline">
              Automatically render styled cover sections or callout boxes from
              YAML/TOML
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleCoverPage}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                coverPage
                  ? "bg-primary text-primary-foreground border-primary shadow-xs font-semibold"
                  : "bg-muted/40 border-border/70 text-muted-foreground hover:text-foreground"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Cover Page {coverPage ? "✓" : ""}</span>
            </button>
            <button
              type="button"
              onClick={onToggleInfoBox}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                infoBox
                  ? "bg-primary text-primary-foreground border-primary shadow-xs font-semibold"
                  : "bg-muted/40 border-border/70 text-muted-foreground hover:text-foreground"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Info-Box Banner {infoBox ? "✓" : ""}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
