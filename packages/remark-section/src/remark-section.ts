import type { ISectionProps, SectionNode } from "@m2d/core";
import { parseFrontmatter } from "@m2d/frontmatter";
import type { IPageMarginAttributes, ISectionPropertiesOptions } from "docx";
import { PageOrientation, SectionType } from "docx";
import type { Root } from "mdast";
import type { Plugin } from "unified";

type PagePreset = "A4" | "LETTER" | "LEGAL" | "A3";

const PAGE_PRESETS: Record<PagePreset, { width: number; height: number }> = {
  A4: { width: 11906, height: 16838 },
  LETTER: { width: 12240, height: 15840 },
  LEGAL: { width: 12240, height: 20160 },
  A3: { width: 16838, height: 23811 },
};

/** Type guard checking whether a string matches a named page size preset (`A4`, `LETTER`, `LEGAL`, `A3`). */
const isPagePreset = (key: string): key is PagePreset =>
  Object.hasOwn(PAGE_PRESETS, key);

const MARGIN_KEYS = [
  "top",
  "right",
  "bottom",
  "left",
  "header",
  "footer",
  "gutter",
] as const;

const SECTION_TYPES: Record<
  string,
  (typeof SectionType)[keyof typeof SectionType]
> = {
  nextpage: SectionType.NEXT_PAGE,
  continuous: SectionType.CONTINUOUS,
  evenpage: SectionType.EVEN_PAGE,
  oddpage: SectionType.ODD_PAGE,
  nextcolumn: SectionType.NEXT_COLUMN,
};

/** Checks whether a value is a non-null plain object record. */
const isPlainObject = (val: unknown): val is Record<string, unknown> => {
  if (val === null || typeof val !== "object") return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
};

/** Validates and returns a positive finite numeric dimension (`width` or `height`), reporting invalid values via `onError`. */
const toPositiveDimension = (
  val: unknown,
  field: "width" | "height",
  onError?: (error: Error, raw: string) => void,
): number | undefined => {
  if (val === undefined) return undefined;
  if (typeof val === "number" && Number.isFinite(val) && val > 0) {
    return val;
  }
  onError?.(
    new Error(`Invalid ${field} "${String(val)}"; expected a positive number.`),
    String(val),
  );
  return undefined;
};

/** Validates page margin attributes, filtering to known numeric margin keys. */
const validateMargins = (
  raw: unknown,
  onError?: (error: Error, raw: string) => void,
): IPageMarginAttributes | undefined => {
  if (raw === undefined) return undefined;
  if (!isPlainObject(raw)) {
    onError?.(
      new Error("Invalid margin config; expected a plain object."),
      String(raw),
    );
    return undefined;
  }
  const validated: Partial<Record<(typeof MARGIN_KEYS)[number], number>> = {};
  let hasAny = false;
  for (const key of MARGIN_KEYS) {
    const val = raw[key];
    if (val === undefined) continue;
    if (typeof val === "number" && Number.isFinite(val)) {
      validated[key] = val;
      hasAny = true;
    } else {
      onError?.(
        new Error(`Invalid margin.${key} "${String(val)}"; expected a number.`),
        String(val),
      );
    }
  }
  return hasAny ? (validated as IPageMarginAttributes) : undefined;
};

/**
 * Configuration options accepted by the `remarkSection` / `remarkLayout` Unified plugin.
 */
export interface RemarkSectionOptions {
  /**
   * Custom parser function to override the built-in simple YAML + JSON parser
   * (e.g. using `yaml` for full YAML 1.2 support). Must return a plain object.
   */
  readonly parser?: (raw: string) => Record<string, unknown>;
  /**
   * Fence `lang` identifiers that trigger a section boundary.
   * @default ["section", "layout"]
   */
  readonly fenceLangs?: readonly string[];
  /**
   * Optional error/diagnostic handler invoked when a section block fails to parse
   * or references an unknown `pageSize` preset. Defaults to silent fallback (`{}` / `"A4"`).
   */
  readonly onError?: (error: Error, raw: string) => void;
}

/**
 * Parses a section/layout block body into a plain key-value record.
 * Supports JSON objects (when starting with `{`) and simple YAML via `@m2d/frontmatter`.
 * Falls back to `{}` on invalid input and notifies `onError` if provided.
 */
export const parseSectionConfig = (
  raw: string,
  customParser?: (raw: string) => Record<string, unknown>,
  onError?: (error: Error, raw: string) => void,
): Record<string, unknown> => {
  const trimmed = raw.trim();
  if (!trimmed) return {};

  try {
    const parsed = customParser
      ? customParser(trimmed)
      : trimmed.startsWith("{") || trimmed.startsWith("[")
        ? JSON.parse(trimmed)
        : parseFrontmatter(trimmed, "yaml");

    if (!isPlainObject(parsed)) {
      onError?.(
        new Error("Section config must parse to a plain key-value object."),
        trimmed,
      );
      return {};
    }
    return parsed;
  } catch (err) {
    onError?.(err instanceof Error ? err : new Error(String(err)), trimmed);
    return {};
  }
};

/** Resolves a `header` or `footer` directive value into a parsed MDAST `Root`, `false` (suppress), or `undefined`. */
const resolveHeaderFooter = (
  raw: unknown,
  field: "header" | "footer",
  parseMd?: (md: string) => Root,
  onError?: (error: Error, raw: string) => void,
): Root | false | undefined => {
  if (raw === undefined) return undefined;
  if (raw === false) return false;
  if (typeof raw !== "string") {
    onError?.(
      new Error(
        `Invalid ${field} "${String(raw)}"; expected markdown or false.`,
      ),
      String(raw),
    );
    return undefined;
  }
  if (!parseMd) return undefined;
  try {
    return parseMd(raw);
  } catch (err) {
    onError?.(err instanceof Error ? err : new Error(String(err)), raw);
    return undefined;
  }
};

/** Resolves and validates a `portrait` or `landscape` orientation value. */
const resolveOrientation = (
  raw: unknown,
  onError?: (error: Error, raw: string) => void,
): "landscape" | "portrait" | undefined => {
  if (raw === undefined) return undefined;
  if (typeof raw !== "string") {
    onError?.(
      new Error(
        `Invalid orientation "${String(raw)}"; expected "portrait" or "landscape".`,
      ),
      String(raw),
    );
    return undefined;
  }
  const normalized = raw.toLowerCase();
  if (normalized === "landscape" || normalized === "portrait") {
    return normalized;
  }
  onError?.(
    new Error(
      `Unknown orientation "${raw}"; expected "portrait" or "landscape".`,
    ),
    raw,
  );
  return undefined;
};

/** Resolves a page size preset (`A4`, `LETTER`, `LEGAL`, `A3`) and whether it was explicitly specified. */
const resolvePageSizePreset = (
  raw: unknown,
  onError?: (error: Error, raw: string) => void,
): { preset: { width: number; height: number }; hasPageSize: boolean } => {
  if (raw === undefined) return { preset: PAGE_PRESETS.A4, hasPageSize: false };
  if (typeof raw !== "string") {
    onError?.(
      new Error(`Invalid pageSize "${String(raw)}"; falling back to "A4".`),
      String(raw),
    );
    return { preset: PAGE_PRESETS.A4, hasPageSize: false };
  }
  const pageSizeKey = raw.toUpperCase();
  if (isPagePreset(pageSizeKey)) {
    return { preset: PAGE_PRESETS[pageSizeKey], hasPageSize: true };
  }
  onError?.(new Error(`Unknown pageSize "${raw}"; ignoring.`), raw);
  return { preset: PAGE_PRESETS.A4, hasPageSize: false };
};

/** Computes normalized `page.size` dimensions and orientation from config inputs. */
const resolvePageSize = (
  rawConfig: Record<string, unknown>,
  onError?: (error: Error, raw: string) => void,
) => {
  const orientationRaw = resolveOrientation(rawConfig.orientation, onError);
  const { preset, hasPageSize } = resolvePageSizePreset(
    rawConfig.pageSize,
    onError,
  );
  const explicitW = toPositiveDimension(rawConfig.width, "width", onError);
  const explicitH = toPositiveDimension(rawConfig.height, "height", onError);

  if (
    orientationRaw === undefined &&
    explicitW === undefined &&
    explicitH === undefined &&
    !hasPageSize
  ) {
    return undefined;
  }

  const isLandscape = orientationRaw === "landscape";
  const isPortrait = orientationRaw === "portrait";
  const baseW = explicitW ?? preset.width;
  const baseH = explicitH ?? preset.height;

  // docx swaps width & height internally when orientation === PageOrientation.LANDSCAPE,
  // so when an orientation is specified we normalize to portrait dimensions (min x max).
  return {
    width: isLandscape || isPortrait ? Math.min(baseW, baseH) : baseW,
    height: isLandscape || isPortrait ? Math.max(baseW, baseH) : baseH,
    ...(isLandscape
      ? { orientation: PageOrientation.LANDSCAPE }
      : isPortrait
        ? { orientation: PageOrientation.PORTRAIT }
        : {}),
  };
};

/** Resolves and validates the DOCX `SectionType` break behavior. */
const resolveSectionType = (
  raw: unknown,
  onError?: (error: Error, raw: string) => void,
): (typeof SectionType)[keyof typeof SectionType] | undefined => {
  if (raw === undefined) return undefined;
  if (typeof raw !== "string") {
    onError?.(new Error(`Invalid section type "${String(raw)}".`), String(raw));
    return undefined;
  }
  const typeKey = raw.toLowerCase();
  if (Object.hasOwn(SECTION_TYPES, typeKey)) return SECTION_TYPES[typeKey];
  onError?.(new Error(`Unknown section type "${raw}".`), raw);
  return undefined;
};

/** Validates and extracts custom `properties` passed directly in section config. */
const resolveUserProperties = (
  raw: unknown,
  onError?: (error: Error, raw: string) => void,
): ISectionPropertiesOptions | undefined => {
  if (raw === undefined) return undefined;
  if (!isPlainObject(raw)) {
    onError?.(
      new Error("Invalid properties; expected a plain object."),
      String(raw),
    );
    return undefined;
  }
  const { page: rawPage, ...restProps } = raw;
  if (rawPage !== undefined && !isPlainObject(rawPage)) {
    onError?.(
      new Error("Invalid properties.page; expected a plain object."),
      String(rawPage),
    );
    return restProps as ISectionPropertiesOptions;
  }
  return raw as ISectionPropertiesOptions;
};

/** Validates an optional boolean configuration property. */
const resolveBooleanOption = (
  raw: unknown,
  field: string,
  onError?: (error: Error, raw: string) => void,
): boolean | undefined => {
  if (raw === undefined) return undefined;
  if (typeof raw === "boolean") return raw;
  onError?.(
    new Error(`Invalid ${field} "${String(raw)}"; expected boolean.`),
    String(raw),
  );
  return undefined;
};

/**
 * Converts a parsed section config record into `@m2d/core` `ISectionProps`.
 */
export const buildSectionProps = (
  rawConfig: Record<string, unknown>,
  parseMd?: (md: string) => Root,
  onError?: (error: Error, raw: string) => void,
): ISectionProps => {
  const props: ISectionProps = {};
  const size = resolvePageSize(rawConfig, onError);
  const margin = validateMargins(
    rawConfig.margin ?? rawConfig.margins,
    onError,
  );
  const sectionType = resolveSectionType(rawConfig.type, onError);
  const userProperties = resolveUserProperties(rawConfig.properties, onError);

  const useTitle = resolveBooleanOption(
    rawConfig.useTitle,
    "useTitle",
    onError,
  );
  if (useTitle !== undefined) props.useTitle = useTitle;

  const trimInnerSpaces = resolveBooleanOption(
    rawConfig.trimInnerSpaces,
    "trimInnerSpaces",
    onError,
  );
  if (trimInnerSpaces !== undefined) props.trimInnerSpaces = trimInnerSpaces;

  const headerAst = resolveHeaderFooter(
    rawConfig.header,
    "header",
    parseMd,
    onError,
  );
  if (headerAst !== undefined) props.headerAst = headerAst;

  const footerAst = resolveHeaderFooter(
    rawConfig.footer,
    "footer",
    parseMd,
    onError,
  );
  if (footerAst !== undefined) props.footerAst = footerAst;

  if (!userProperties && !sectionType && !size && !margin) {
    return props;
  }

  const existingSize = isPlainObject(userProperties?.page?.size)
    ? userProperties.page.size
    : undefined;
  const existingMargin = isPlainObject(userProperties?.page?.margin)
    ? userProperties.page.margin
    : undefined;

  return {
    ...props,
    properties: {
      ...userProperties,
      ...(sectionType ? { type: sectionType } : {}),
      ...(size || margin
        ? {
            page: {
              ...userProperties?.page,
              ...(size ? { size: { ...existingSize, ...size } } : {}),
              ...(margin ? { margin: { ...existingMargin, ...margin } } : {}),
            },
          }
        : {}),
    },
  };
};

/**
 * Unified/Remark plugin that splits a Markdown AST into discrete `type: "section"`
 * container nodes wherever a `~~~section` or `~~~layout` fenced block appears.
 *
 * Supports simple YAML (via `@m2d/frontmatter`), JSON objects, or a custom `parser`.
 */
export const remarkSection: Plugin<[RemarkSectionOptions?], Root> =
  function remarkSectionPlugin(options) {
    const allowedLangs = new Set(
      (options?.fenceLangs ?? ["section", "layout"])
        .map((l) => l.trim().toLowerCase())
        .filter(Boolean),
    );
    const parseMd =
      typeof this?.parse === "function"
        ? (md: string) => this.parse(md) as Root
        : undefined;

    return (tree: Root) => {
      if (allowedLangs.size === 0) return tree;

      const hasSectionFence = tree.children.some(
        (node) =>
          node.type === "code" &&
          typeof node.lang === "string" &&
          allowedLangs.has(node.lang.toLowerCase()),
      );

      if (!hasSectionFence) return tree;

      const sections: SectionNode[] = [];
      let currentChildren: SectionNode["children"] = [];
      let currentData: ISectionProps | undefined;
      let hasStartedSection = false;

      /** Pushes accumulated nodes as a `SectionNode` and resets the current section buffer. */
      const flushSection = () => {
        if (hasStartedSection || currentChildren.length > 0) {
          sections.push({
            type: "section",
            ...(currentData ? { data: currentData } : {}),
            children: currentChildren,
          });
        }
        currentChildren = [];
        currentData = undefined;
        hasStartedSection = false;
      };

      for (const node of tree.children) {
        if (
          node.type === "code" &&
          typeof node.lang === "string" &&
          allowedLangs.has(node.lang.toLowerCase())
        ) {
          flushSection();
          const rawConfig = parseSectionConfig(
            node.value,
            options?.parser,
            options?.onError,
          );
          currentData = buildSectionProps(rawConfig, parseMd, options?.onError);
          hasStartedSection = true;
        } else if (node.type === "section") {
          flushSection();
          sections.push(node);
        } else {
          currentChildren.push(node);
        }
      }

      flushSection();

      tree.children = sections;
      return tree;
    };
  };

/** Alias for {@link remarkSection}. */
export const remarkLayout = remarkSection;
