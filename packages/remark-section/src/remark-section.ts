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

/**
 * Converts a parsed section config record into `@m2d/core` `ISectionProps`.
 */
export const buildSectionProps = (
  rawConfig: Record<string, unknown>,
  parseMd?: (md: string) => Root,
  onError?: (error: Error, raw: string) => void,
): ISectionProps => {
  const props: ISectionProps = {};
  const pageProps: {
    size?: {
      width?: number;
      height?: number;
      orientation?: (typeof PageOrientation)[keyof typeof PageOrientation];
    };
    margin?: IPageMarginAttributes;
  } = {};

  let orientationRaw: "landscape" | "portrait" | undefined;
  if (rawConfig.orientation !== undefined) {
    if (typeof rawConfig.orientation === "string") {
      const normalized = rawConfig.orientation.toLowerCase();
      if (normalized === "landscape" || normalized === "portrait") {
        orientationRaw = normalized;
      } else {
        onError?.(
          new Error(
            `Unknown orientation "${rawConfig.orientation}"; expected "portrait" or "landscape".`,
          ),
          rawConfig.orientation,
        );
      }
    } else {
      onError?.(
        new Error(
          `Invalid orientation "${String(rawConfig.orientation)}"; expected "portrait" or "landscape".`,
        ),
        String(rawConfig.orientation),
      );
    }
  }

  let preset = PAGE_PRESETS.A4;
  let hasPageSize = false;
  if (rawConfig.pageSize !== undefined) {
    if (typeof rawConfig.pageSize === "string") {
      const pageSizeKey = rawConfig.pageSize.toUpperCase();
      if (isPagePreset(pageSizeKey)) {
        preset = PAGE_PRESETS[pageSizeKey];
        hasPageSize = true;
      } else {
        onError?.(
          new Error(`Unknown pageSize "${rawConfig.pageSize}"; ignoring.`),
          rawConfig.pageSize,
        );
      }
    } else {
      onError?.(
        new Error(
          `Invalid pageSize "${String(rawConfig.pageSize)}"; falling back to "A4".`,
        ),
        String(rawConfig.pageSize),
      );
    }
  }

  const explicitW = toPositiveDimension(rawConfig.width, "width", onError);
  const explicitH = toPositiveDimension(rawConfig.height, "height", onError);

  if (
    orientationRaw !== undefined ||
    explicitW !== undefined ||
    explicitH !== undefined ||
    hasPageSize
  ) {
    const isLandscape = orientationRaw === "landscape";
    const isPortrait = orientationRaw === "portrait";
    const baseW = explicitW ?? preset.width;
    const baseH = explicitH ?? preset.height;

    // docx swaps width & height internally when orientation === PageOrientation.LANDSCAPE,
    // so when an orientation is specified we normalize to portrait dimensions (min x max).
    pageProps.size = {
      width: isLandscape || isPortrait ? Math.min(baseW, baseH) : baseW,
      height: isLandscape || isPortrait ? Math.max(baseW, baseH) : baseH,
      ...(isLandscape
        ? { orientation: PageOrientation.LANDSCAPE }
        : isPortrait
          ? { orientation: PageOrientation.PORTRAIT }
          : {}),
    };
  }

  const validatedMargin = validateMargins(
    rawConfig.margin ?? rawConfig.margins,
    onError,
  );
  if (validatedMargin) {
    pageProps.margin = validatedMargin;
  }

  let sectionType: (typeof SectionType)[keyof typeof SectionType] | undefined;
  if (rawConfig.type !== undefined) {
    if (typeof rawConfig.type === "string") {
      const typeKey = rawConfig.type.toLowerCase();
      if (Object.hasOwn(SECTION_TYPES, typeKey)) {
        sectionType = SECTION_TYPES[typeKey];
      } else {
        onError?.(
          new Error(`Unknown section type "${rawConfig.type}".`),
          rawConfig.type,
        );
      }
    } else {
      onError?.(
        new Error(`Invalid section type "${String(rawConfig.type)}".`),
        String(rawConfig.type),
      );
    }
  }

  let userProperties: ISectionPropertiesOptions | undefined;
  if (rawConfig.properties !== undefined) {
    if (isPlainObject(rawConfig.properties)) {
      const { page: rawPage, ...restProps } = rawConfig.properties;
      if (rawPage !== undefined && !isPlainObject(rawPage)) {
        onError?.(
          new Error("Invalid properties.page; expected a plain object."),
          String(rawPage),
        );
        userProperties = restProps as ISectionPropertiesOptions;
      } else {
        userProperties = rawConfig.properties as ISectionPropertiesOptions;
      }
    } else {
      onError?.(
        new Error("Invalid properties; expected a plain object."),
        String(rawConfig.properties),
      );
    }
  }

  let resolvedProperties: ISectionPropertiesOptions | undefined;
  if (userProperties || sectionType || pageProps.size || pageProps.margin) {
    const existingSize = isPlainObject(userProperties?.page?.size)
      ? userProperties.page.size
      : undefined;
    const existingMargin = isPlainObject(userProperties?.page?.margin)
      ? userProperties.page.margin
      : undefined;

    resolvedProperties = {
      ...userProperties,
      ...(sectionType ? { type: sectionType } : {}),
      ...(pageProps.size || pageProps.margin
        ? {
            page: {
              ...userProperties?.page,
              ...(pageProps.size
                ? { size: { ...existingSize, ...pageProps.size } }
                : {}),
              ...(pageProps.margin
                ? { margin: { ...existingMargin, ...pageProps.margin } }
                : {}),
            },
          }
        : {}),
    };
  }

  if (rawConfig.useTitle !== undefined) {
    if (typeof rawConfig.useTitle === "boolean") {
      props.useTitle = rawConfig.useTitle;
    } else {
      onError?.(
        new Error(
          `Invalid useTitle "${String(rawConfig.useTitle)}"; expected boolean.`,
        ),
        String(rawConfig.useTitle),
      );
    }
  }

  if (rawConfig.trimInnerSpaces !== undefined) {
    if (typeof rawConfig.trimInnerSpaces === "boolean") {
      props.trimInnerSpaces = rawConfig.trimInnerSpaces;
    } else {
      onError?.(
        new Error(
          `Invalid trimInnerSpaces "${String(rawConfig.trimInnerSpaces)}"; expected boolean.`,
        ),
        String(rawConfig.trimInnerSpaces),
      );
    }
  }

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

  return resolvedProperties
    ? { ...props, properties: resolvedProperties }
    : props;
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
