import { type CacheConfigType, createPersistentCache } from "@m2d/cache";
import type {
  IPlugin,
  Parent,
  PhrasingContent,
  Root,
  RootContent,
  SVG,
} from "@m2d/core";
import {
  type RenderOptions,
  renderMermaidSVGAsync,
  THEMES,
} from "beautiful-mermaid";

export { type RenderOptions, THEMES };
export type MermaidTheme = keyof typeof THEMES | Record<string, unknown>;

export interface RenderResultLike {
  svg: string;
  diagramType: string;
}

export interface IMermaidNodePluginOptions {
  /**
   * Built-in theme name (e.g. 'zinc-light', 'zinc-dark', 'github-light', 'github-dark', 'dracula') or custom theme object.
   * @default 'zinc-light'
   */
  theme?: MermaidTheme;

  /**
   * Whether to render with a transparent background.
   * @default true
   */
  transparent?: boolean;

  /**
   * Additional render options passed to beautiful-mermaid (e.g. font, padding, nodeSpacing, layerSpacing, componentSpacing).
   */
  renderOptions?: RenderOptions;

  /**
   * Optional fixer function to repair invalid Mermaid code before retrying render.
   */
  fixMermaid?: (mermaidCode: string, error: Error) => string;

  /**
   * In-memory cache object, useful for cache sharing across plugins.
   */
  cache?: Record<string, Promise<unknown>>;

  /** Configure caching */
  cacheConfig?: CacheConfigType<RenderResultLike | undefined>;
}

/** Cache namespace for Node.js Mermaid rendering */
const NAMESPACE = "mmd-node";

const defaultCacheConfig = {
  cacheMode: "both",
  ignoreKeys: ["type", "lang"],
  parallel: true,
};

const hexToRgb = (hex: string): [number, number, number] => {
  let c = hex.replace("#", "");
  if (c.length === 3) {
    c = c
      .split("")
      .map((x) => x + x)
      .join("");
  }
  const num = Number.parseInt(c, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const rgbToHex = ([r, g, b]: [number, number, number]): string => {
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
};

const mixColors = (
  color1Hex: string,
  color2Hex: string,
  pct1: number,
): string => {
  const [r1, g1, b1] = hexToRgb(color1Hex);
  const [r2, g2, b2] = hexToRgb(color2Hex);
  const factor = pct1 / 100;
  return rgbToHex([
    Math.round(r1 * factor + r2 * (1 - factor)),
    Math.round(g1 * factor + g2 * (1 - factor)),
    Math.round(b1 * factor + b2 * (1 - factor)),
  ]);
};

const isDark = (hex: string): boolean => {
  const [r, g, b] = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 < 128;
};

/**
 * Transforms the inner markup of `<g ... data-shape="...">...</g>` blocks in linear time
 * without backtracking regexes.
 */
const transformShapeGroups = (
  svg: string,
  shape: string,
  transformInner: (inner: string) => string,
): string => {
  const marker = `data-shape="${shape}"`;
  let result = "";
  let pos = 0;

  while (pos < svg.length) {
    const markerIdx = svg.indexOf(marker, pos);
    if (markerIdx === -1) {
      result += svg.slice(pos);
      break;
    }
    const groupStart = svg.lastIndexOf("<g ", markerIdx);
    const openEnd = svg.indexOf(">", markerIdx);
    const groupEnd = openEnd === -1 ? -1 : svg.indexOf("</g>", openEnd + 1);
    if (groupStart < pos || openEnd === -1 || groupEnd === -1) {
      result += svg.slice(pos, markerIdx + marker.length);
      pos = markerIdx + marker.length;
      continue;
    }
    result += svg.slice(pos, groupStart);
    const openTag = svg.slice(groupStart, openEnd + 1);
    const inner = svg.slice(openEnd + 1, groupEnd);
    result += `${openTag}${transformInner(inner)}</g>`;
    pos = groupEnd + 4;
  }

  return result;
};

/**
 * Inlines CSS custom properties and color-mix values in beautiful-mermaid SVG
 * so that librsvg / sharp renders them in full color rather than solid black.
 */
export const inlineSvgCssVariables = (
  svg: string,
  transparent = true,
): string => {
  const styleMatch = svg.match(/style="([^"]+)"/);
  if (!styleMatch) {
    return svg;
  }
  const styleStr = styleMatch[1];
  const vars: Record<string, string> = {};
  for (const part of styleStr.split(";")) {
    const [k, v] = part.split(":").map((s) => s?.trim());
    if (k && v) {
      vars[k] = v;
    }
  }
  const bg = vars["--bg"] || "#FFFFFF";
  const fg = vars["--fg"] || "#27272A";
  const darkTheme = isDark(bg);

  const defaultNodeFill = darkTheme
    ? transparent
      ? mixColors(fg, bg, 12)
      : mixColors(fg, bg, 5)
    : transparent
      ? "#FFFFFF"
      : mixColors(fg, bg, 3);

  const colorMap: Record<string, string> = {
    "var(--_text)": fg,
    "var(--_text-sec)": vars["--muted"] || mixColors(fg, bg, 60),
    "var(--_text-muted)": vars["--muted"] || mixColors(fg, bg, 40),
    "var(--_text-faint)": mixColors(fg, bg, 25),
    "var(--_line)": vars["--line"] || mixColors(fg, bg, 50),
    "var(--_arrow)": vars["--accent"] || mixColors(fg, bg, 85),
    "var(--_node-fill)": vars["--surface"] || defaultNodeFill,
    "var(--_node-stroke)":
      vars["--border"] ||
      (darkTheme ? mixColors(fg, bg, 30) : mixColors(fg, bg, 20)),
    "var(--_group-fill)": transparent ? "none" : bg,
    "var(--_group-hdr)": mixColors(fg, bg, 5),
    "var(--_inner-stroke)": mixColors(fg, bg, 12),
    "var(--_key-badge)": mixColors(fg, bg, 10),
    "var(--bg)": bg,
    "var(--fg)": fg,
  };

  let inlined = svg;
  for (const [varRef, resolvedHex] of Object.entries(colorMap)) {
    inlined = inlined.replaceAll(varRef, resolvedHex);
  }

  // Dual-contrast enhancements for pseudostates so they remain crisp and visible on both light and dark backgrounds
  const haloStroke = darkTheme ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.8)";

  // state-start: solid dot with subtle contrasting outline
  inlined = transformShapeGroups(inlined, "state-start", (inner) =>
    inner.replace(
      /(<circle [^>]*stroke=")(none)(")/g,
      `$1${haloStroke}$3 stroke-width="1"`,
    ),
  );

  // state-end: bullseye with subtle contrasting outer ring and inner dot
  inlined = transformShapeGroups(inlined, "state-end", (inner) => {
    // outer ring: prepend a subtle contrasting under-stroke circle
    let updated = inner.replace(
      /(<circle [^>]*cx="([^"]+)" [^>]*cy="([^"]+)" [^>]*r="([^"]+)" [^>]*fill="none" [^>]*stroke=")([^"]+)(" stroke-width=")([^"]+)(" \/>)/,
      `<circle cx="$2" cy="$3" r="$4" fill="none" stroke="${haloStroke}" stroke-width="2" />\n$1$5$6$7$8`,
    );
    // inner filled circle: add subtle contrasting stroke
    updated = updated.replace(
      /(<circle [^>]*fill=")([^"]+)(" stroke="none"[^>]*\/>)/,
      `$1$2" stroke="${haloStroke}" stroke-width="0.75" />`,
    );
    return updated;
  });

  if (transparent) {
    inlined = inlined.replace(/background:\s*var\(--bg\);?/, "");
    inlined = inlined.replace(/background-color:\s*[^;"]+;?/, "");
  }

  return inlined;
};

const SEQUENCE_ARROW_RE = /--?>?>|--?[)x]|--?>>|--?>/;

/**
 * Parses a sequence diagram message line into its participants, arrow, and message text
 * without backtracking regexes.
 */
const parseSequenceMessageLine = (
  line: string,
): {
  indent: string;
  from: string;
  arrow: string;
  act: string;
  to: string;
  text: string;
} | null => {
  const colonIdx = line.indexOf(":");
  if (colonIdx === -1) return null;

  const lhs = line.slice(0, colonIdx);
  const arrowMatch = SEQUENCE_ARROW_RE.exec(lhs);
  if (!arrowMatch) return null;

  const leftPart = lhs.slice(0, arrowMatch.index);
  const indentLen = leftPart.length - leftPart.trimStart().length;
  const indent = leftPart.slice(0, indentLen);
  const from = leftPart.trim();
  const arrow = arrowMatch[0];

  const rightTrimmed = lhs.slice(arrowMatch.index + arrow.length).trim();
  const hasAct = rightTrimmed.startsWith("+") || rightTrimmed.startsWith("-");
  const act = hasAct ? rightTrimmed[0] : "";
  const to = (hasAct ? rightTrimmed.slice(1) : rightTrimmed).trim();
  const text = line.slice(colonIdx + 1).trimStart();

  if (!from || !to || !text) return null;
  return { indent, from, arrow, act, to, text };
};

/**
 * Auto-normalizes sequence diagrams with multi-word actor names (which beautiful-mermaid
 * would otherwise skip because its parser regex expects non-whitespace actor IDs).
 */
export const normalizeSequenceDiagram = (code: string): string => {
  const lines = code.split("\n");
  const first = lines[0].trim();
  if (!/^sequenceDiagram/i.test(first)) {
    return code;
  }

  const participantsWithSpaces = new Map<string, string>();

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("participant ") || trimmed.startsWith("actor ")) {
      continue;
    }
    const parsed = parseSequenceMessageLine(trimmed);
    if (parsed) {
      if (parsed.from.includes(" ")) {
        participantsWithSpaces.set(
          parsed.from,
          parsed.from.replace(/\s+/g, "_"),
        );
      }
      if (parsed.to.includes(" ")) {
        participantsWithSpaces.set(parsed.to, parsed.to.replace(/\s+/g, "_"));
      }
    }
  }

  if (participantsWithSpaces.size === 0) {
    return code;
  }

  const participantDecls: string[] = [];
  for (const [name, id] of participantsWithSpaces.entries()) {
    participantDecls.push(`    participant ${id} as ${name}`);
  }

  const newLines = [lines[0], ...participantDecls];
  for (let i = 1; i < lines.length; i++) {
    let line = lines[i];
    const parsed = parseSequenceMessageLine(line);
    if (parsed) {
      const updatedFrom =
        participantsWithSpaces.get(parsed.from) ?? parsed.from;
      const updatedTo = participantsWithSpaces.get(parsed.to) ?? parsed.to;
      line = `${parsed.indent}${updatedFrom} ${parsed.arrow} ${parsed.act}${updatedTo}: ${parsed.text}`;
    }
    newLines.push(line);
  }

  return newLines.join("\n");
};

/**
 * Resolves theme configuration from a name or custom object.
 */
const resolveTheme = (
  theme?: MermaidTheme,
  transparent = true,
  renderOptions?: RenderOptions,
): RenderOptions => {
  const baseTheme =
    typeof theme === "string"
      ? (THEMES[theme as keyof typeof THEMES] ?? THEMES["zinc-light"])
      : (theme ?? THEMES["zinc-light"]);

  return {
    transparent,
    ...baseTheme,
    ...renderOptions,
  };
};

/**
 * Renders a Mermaid diagram into an SVG string using beautiful-mermaid.
 */
const renderDiagram = async (
  code: string,
  options?: IMermaidNodePluginOptions,
): Promise<RenderResultLike | undefined> => {
  const isTransparent =
    options?.transparent ?? options?.renderOptions?.transparent ?? true;
  const themeConfig = resolveTheme(
    options?.theme,
    isTransparent,
    options?.renderOptions,
  );
  const normalizedCode = normalizeSequenceDiagram(code);

  try {
    const rawSvg = await renderMermaidSVGAsync(normalizedCode, themeConfig);
    if (/viewBox="0\s+0\s+0\s+0"/.test(rawSvg)) {
      throw new Error("Empty diagram rendered (viewBox 0 0 0 0)");
    }
    const svg = inlineSvgCssVariables(rawSvg, isTransparent);
    return { svg, diagramType: "mermaid" };
  } catch (error) {
    if (options?.fixMermaid) {
      try {
        const fixed = options.fixMermaid(code, error as Error);
        const fixedNormalized = normalizeSequenceDiagram(fixed);
        const rawSvg = await renderMermaidSVGAsync(
          fixedNormalized,
          themeConfig,
        );
        if (/viewBox="0\s+0\s+0\s+0"/.test(rawSvg)) {
          throw new Error("Empty diagram rendered (viewBox 0 0 0 0)");
        }
        const svg = inlineSvgCssVariables(rawSvg, isTransparent);
        return { svg, diagramType: "mermaid" };
      } catch (fixErr) {
        console.warn(
          "[m2d/mermaid-node] Custom fixMermaid attempt failed:",
          fixErr,
        );
      }
    }
    console.warn("[m2d/mermaid-node] Failed to render diagram:", error);
    return undefined;
  }
};

/**
 * Recursively walks AST to replace mermaid code blocks with SVG nodes.
 */
const walkAndTransform = (
  node: Root | RootContent | PhrasingContent,
  renderFn: (code: string) => Promise<RenderResultLike | undefined>,
): void => {
  (node as Parent).children?.forEach((child) => {
    walkAndTransform(child, renderFn);
  });

  if (node.type === "code" && /(mindmap|mermaid|mmd)/.test(node.lang ?? "")) {
    const code = node.value.trim();
    const svgNode: SVG = {
      type: "svg",
      value: renderFn(code),
      data: {
        ...node.data,
        mermaid: code,
      },
    };
    Object.assign(node, {
      type: "paragraph",
      children: [svgNode],
      data: { alignment: "center" },
    });
  }
};

/**
 * Server-side Mermaid plugin for @m2d/core using beautiful-mermaid.
 * Replaces mermaid code blocks with SVG nodes without requiring a DOM.
 */
export const mermaidNodePlugin: (
  options?: IMermaidNodePluginOptions,
) => IPlugin = (options) => {
  const cacheConfig = {
    cache: options?.cache ?? undefined,
    ...defaultCacheConfig,
    ...options?.cacheConfig,
  } as CacheConfigType<RenderResultLike | undefined>;

  const cachedRenderer = createPersistentCache(
    (code: string) => renderDiagram(code, options),
    NAMESPACE,
    {
      ...cacheConfig,
      shouldCache: (res) => Boolean(res?.svg?.length),
    },
  );

  return {
    preprocess: async (root: Root) => {
      walkAndTransform(root, cachedRenderer);
    },
  };
};

/** Alias for mermaidNodePlugin */
export const nodeMermaidPlugin = mermaidNodePlugin;
