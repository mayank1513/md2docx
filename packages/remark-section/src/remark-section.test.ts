import type { ISectionProps } from "@m2d/core";
import { toDocx } from "@m2d/core";
import { PageOrientation, SectionType } from "docx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { describe, expect, it } from "vitest";
import {
  buildSectionProps,
  parseSectionConfig,
  remarkLayout,
  remarkSection,
} from "./remark-section";

const transformMd = async (
  md: string,
  options?: Parameters<typeof remarkSection>[0],
) => {
  const processor = unified().use(remarkParse).use(remarkSection, options);
  const parsed = processor.parse(md);
  return processor.run(parsed);
};

describe("@m2d/remark-section", () => {
  it("exports remarkLayout as an alias for remarkSection", () => {
    expect(remarkLayout).toBe(remarkSection);
  });

  it("leaves AST untouched when no section or layout fences exist", async () => {
    const md = "# Hello\n\nJust normal markdown.\n\n```ts\nconst x = 1;\n```";
    const tree = await transformMd(md);
    expect(
      tree.children.every((n) => (n as { type: string }).type !== "section"),
    ).toBe(true);
    expect(tree.children).toHaveLength(3);
  });

  it("splits AST on ~~~section and ~~~layout fences with simple YAML", async () => {
    const md = [
      "# Intro",
      "",
      "Portrait text.",
      "",
      "~~~layout",
      "orientation: landscape",
      'header: "Appendix Header"',
      "footer: false",
      "~~~",
      "",
      "Landscape text.",
      "",
      "~~~section",
      "orientation: portrait",
      "type: continuous",
      "~~~",
      "",
      "Final text.",
    ].join("\n");

    const tree = await transformMd(md);
    expect(tree.children).toHaveLength(3);

    const [s1, s2, s3] = tree.children as unknown as Array<{
      type: string;
      data?: ISectionProps;
      children: unknown[];
    }>;

    expect(s1.type).toBe("section");
    expect(s1.children).toHaveLength(2);

    expect(s2.type).toBe("section");
    expect(s2.data?.properties?.page?.size?.orientation).toBe(
      PageOrientation.LANDSCAPE,
    );
    // docx swaps width & height internally when orientation === LANDSCAPE
    expect(s2.data?.properties?.page?.size?.width).toBe(11906);
    expect(s2.data?.properties?.page?.size?.height).toBe(16838);
    expect(s2.data?.headerAst).toBeDefined();
    expect(s2.data?.footerAst).toBe(false);

    expect(s3.type).toBe("section");
    expect(s3.data?.properties?.page?.size?.orientation).toBe(
      PageOrientation.PORTRAIT,
    );
    expect(s3.data?.properties?.type).toBe(SectionType.CONTINUOUS);
  });

  it("supports JSON config inside ~~~section blocks", async () => {
    const md = [
      "~~~section",
      '{"orientation":"landscape","margin":{"top":720,"bottom":720},"useTitle":false}',
      "~~~",
      "",
      "# Landscape JSON Section",
    ].join("\n");

    const tree = await transformMd(md);
    expect(tree.children).toHaveLength(1);
    const sec = tree.children[0] as unknown as {
      type: string;
      data?: ISectionProps;
    };
    expect(sec.type).toBe("section");
    expect(sec.data?.properties?.page?.margin).toEqual({
      top: 720,
      bottom: 720,
    });
    expect(sec.data?.useTitle).toBe(false);
  });

  it("supports custom parser option", () => {
    const parsed = parseSectionConfig("custom: value", () => ({
      orientation: "landscape",
    }));
    expect(parsed).toEqual({ orientation: "landscape" });
  });

  it("compiles split sections into a valid multi-section DOCX Blob via toDocx", async () => {
    const md = [
      "# Section 1",
      "",
      "~~~layout",
      "orientation: landscape",
      "footer: false",
      "~~~",
      "",
      "# Section 2",
    ].join("\n");

    const tree = await transformMd(md);
    const blob = await toDocx(tree);
    expect(blob).toBeInstanceOf(Blob);
    expect((blob as Blob).size).toBeGreaterThan(0);
  });

  it("preserves empty sections for consecutive and trailing fences", async () => {
    const md = [
      "~~~section",
      "pageSize: A4",
      "~~~",
      "",
      "~~~section",
      "orientation: landscape",
      "~~~",
      "",
      "Middle content.",
      "",
      "~~~layout",
      "type: nextPage",
      "~~~",
    ].join("\n");

    const tree = await transformMd(md);
    expect(tree.children).toHaveLength(3);
    expect(tree.children[0].type).toBe("section");
    expect((tree.children[0] as { children: unknown[] }).children).toHaveLength(
      0,
    );
    expect(tree.children[2].type).toBe("section");
    expect((tree.children[2] as { children: unknown[] }).children).toHaveLength(
      0,
    );
  });

  it("normalizes explicit landscape width/height and validates margin fields", async () => {
    const md = [
      "~~~section",
      '{"orientation":"landscape","width":16838,"height":11906,"margin":{"top":720,"bad":"ignored"},"type":"EVENPAGE"}',
      "~~~",
      "",
      "Body",
    ].join("\n");

    const tree = await transformMd(md);
    const sec = tree.children[0] as { data?: ISectionProps };
    expect(sec.data?.properties?.page?.size).toEqual({
      width: 11906,
      height: 16838,
      orientation: PageOrientation.LANDSCAPE,
    });
    expect(sec.data?.properties?.page?.margin).toEqual({ top: 720 });
    expect(sec.data?.properties?.type).toBe(SectionType.EVEN_PAGE);
  });

  it("invokes onError and falls back cleanly on invalid JSON, throwing parser, or unknown pageSize", async () => {
    const errors: string[] = [];
    const onError = (err: Error) => errors.push(err.message);

    const invalidJsonTree = await transformMd("~~~section\n{bad json\n~~~", {
      onError,
    });
    expect(invalidJsonTree.children).toHaveLength(1);
    expect(errors).toHaveLength(1);

    const throwingParserTree = await transformMd("~~~section\nx: 1\n~~~", {
      parser: () => {
        throw new Error("boom");
      },
      onError,
    });
    expect(throwingParserTree.children).toHaveLength(1);
    expect(errors).toContain("boom");

    const unknownPresetTree = await transformMd(
      "~~~section\npageSize: TABLOID\n~~~",
      { onError },
    );
    const sec = unknownPresetTree.children[0] as { data?: ISectionProps };
    expect(sec.data?.properties?.page?.size).toBeUndefined();
    expect(errors.some((e) => e.includes("TABLOID"))).toBe(true);
  });

  it("respects fenceLangs: [] and case-insensitive fence languages", async () => {
    const disabledTree = await transformMd(
      "~~~section\norientation: landscape\n~~~",
      { fenceLangs: [] },
    );
    expect(disabledTree.children[0].type).toBe("code");

    const upperTree = await transformMd(
      "~~~SECTION\norientation: landscape\n~~~\n\nHi",
    );
    expect(upperTree.children[0].type).toBe("section");

    const trimmedLangTree = await transformMd("~~~custom\npageSize: A4\n~~~", {
      fenceLangs: ["  CUSTOM  ", ""],
    });
    expect(trimmedLangTree.children[0].type).toBe("section");
  });

  it("rejects prototype-chain keys, non-plain parser objects, invalid orientation/dimensions, and malformed properties.page", async () => {
    const errors: string[] = [];
    const onError = (err: Error) => errors.push(err.message);

    const protoTree = await transformMd(
      "~~~section\npageSize: toString\ntype: constructor\norientation: horizontal\nwidth: -100\nheight: 0\n~~~",
      { onError },
    );
    const protoSec = protoTree.children[0] as { data?: ISectionProps };
    expect(protoSec.data?.properties?.type).toBeUndefined();
    expect(protoSec.data?.properties?.page?.size).toBeUndefined();
    expect(errors.length).toBeGreaterThanOrEqual(5);

    const dateParserTree = await transformMd("~~~section\nx: 1\n~~~", {
      parser: () => new Date() as unknown as Record<string, unknown>,
      onError,
    });
    expect((dateParserTree.children[0] as { data?: unknown }).data).toEqual({});

    const badPagePropTree = await transformMd(
      '~~~section\n{"properties":{"page":"bad","column":{"space":720}}}\n~~~',
      { onError },
    );
    const badPageSec = badPagePropTree.children[0] as { data?: ISectionProps };
    expect(badPageSec.data?.properties?.page).toBeUndefined();
    expect(
      (badPageSec.data?.properties as Record<string, unknown>)?.column,
    ).toEqual({ space: 720 });
  });

  it("inherits matching preset dimension when only width or height is specified", async () => {
    const tree = await transformMd("~~~section\nwidth: 10000\n~~~\n\nBody");
    const sec = tree.children[0] as { data?: ISectionProps };
    expect(sec.data?.properties?.page?.size).toEqual({
      width: 10000,
      height: 16838,
    });
  });

  it("reports invalid margin values via onError", async () => {
    const errors: string[] = [];
    await transformMd('~~~section\n{"margin":{"top":720,"left":"bad"}}\n~~~', {
      onError: (err) => errors.push(err.message),
    });
    expect(errors.some((e) => e.includes("margin.left"))).toBe(true);
  });

  it("handles parseSectionConfig edge cases and buildSectionProps diagnostics", () => {
    const errors: string[] = [];
    const onError = (err: Error) => errors.push(err.message);

    expect(parseSectionConfig("   \n  ", undefined, onError)).toEqual({});
    expect(parseSectionConfig("[1, 2]", undefined, onError)).toEqual({});
    expect(
      parseSectionConfig(
        "null",
        () => null as unknown as Record<string, unknown>,
        onError,
      ),
    ).toEqual({});
    expect(errors).toHaveLength(2);

    const propErrors: string[] = [];
    const built = buildSectionProps(
      {
        properties: "not-an-object",
        useTitle: "yes",
        trimInnerSpaces: 1,
        header: "**Title**",
        footer: 42,
      },
      () => {
        throw new Error("md parse failed");
      },
      (err) => propErrors.push(err.message),
    );

    expect(built.headerAst).toBeUndefined();
    expect(built.footerAst).toBeUndefined();
    expect(propErrors.some((e) => e.includes("Invalid properties"))).toBe(true);
    expect(propErrors.some((e) => e.includes("Invalid useTitle"))).toBe(true);
    expect(propErrors.some((e) => e.includes("Invalid trimInnerSpaces"))).toBe(
      true,
    );
    expect(propErrors.some((e) => e.includes("md parse failed"))).toBe(true);
    expect(propErrors.some((e) => e.includes("Invalid footer"))).toBe(true);
  });

  it("preserves pre-existing SectionNode entries alongside fenced sections", async () => {
    const processor = unified().use(remarkParse).use(remarkSection);
    const tree = processor.parse(
      "~~~section\norientation: landscape\n~~~\n\nA",
    );
    tree.children.unshift({
      type: "section",
      children: [
        { type: "paragraph", children: [{ type: "text", value: "Pre" }] },
      ],
    });
    const out = await processor.run(tree);
    expect(out.children).toHaveLength(2);
    expect(out.children[0].type).toBe("section");
    expect(out.children[1].type).toBe("section");
  });

  it("reports non-string orientation, pageSize, type and preserves valid user properties", () => {
    const errors: string[] = [];
    const built = buildSectionProps(
      {
        orientation: 123,
        pageSize: 456,
        type: true,
        properties: { page: { margin: { top: 360 } } },
      },
      (md) => unified().use(remarkParse).parse(md),
      (err) => errors.push(err.message),
    );

    expect(errors.some((e) => e.includes("Invalid orientation"))).toBe(true);
    expect(errors.some((e) => e.includes("Invalid pageSize"))).toBe(true);
    expect(errors.some((e) => e.includes("Invalid section type"))).toBe(true);
    expect(built.properties?.page?.margin?.top).toBe(360);
  });
});
