/** biome-ignore-all lint/suspicious/noExplicitAny: Use of any is ok for test files */

import { listPlugin } from "@m2d/list";
import { tablePlugin } from "@m2d/table";
import { Document, Packer, PageOrientation, Paragraph, TextRun } from "docx";
import JSZip from "jszip";
import type { Root } from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { describe, expect, it } from "vitest";
import { detectPlaceholders, PatchType, patch, patchDocx } from "./patch";

const parseMd = (md: string): Root =>
  unified().use(remarkParse).use(remarkGfm).parse(md) as Root;

const createTemplateBuffer = async (paragraphs: string[]): Promise<Buffer> => {
  const doc = new Document({
    sections: [
      {
        children: paragraphs.map(
          (text) => new Paragraph({ children: [new TextRun(text)] }),
        ),
      },
    ],
  });
  return Packer.toBuffer(doc);
};

const readDocXml = async (buffer: Buffer | Uint8Array): Promise<string> => {
  const zip = await JSZip.loadAsync(buffer);
  return (await zip.file("word/document.xml")?.async("string")) ?? "";
};

describe("@m2d/patch", () => {
  it("exports patch as alias for patchDocx", () => {
    expect(patch).toBe(patchDocx);
  });

  it("detects placeholders in a .docx template", async () => {
    const template = await createTemplateBuffer([
      "Title: {{title}}",
      "{{report_body}}",
    ]);
    const placeholders = await detectPlaceholders({ data: template });
    expect(placeholders).toContain("title");
    expect(placeholders).toContain("report_body");
  });

  it("patches document-level MDAST Root and inline paragraph ASTs", async () => {
    const template = await createTemplateBuffer([
      "Project: {{project_name}}",
      "{{report_body}}",
      "Signer: {{signer}}",
    ]);

    const patched = await patchDocx({
      data: template,
      outputType: "nodebuffer",
      docxProps: {
        plugins: [tablePlugin(), listPlugin()],
      },
      patches: {
        project_name: {
          ast: parseMd("**Md2Docx** *v2*"),
          type: "paragraph",
        },
        report_body: parseMd(
          [
            "# Executive Summary",
            "",
            "1. First item",
            "2. Second item",
            "",
            "| Package | Role |",
            "| :--- | :--- |",
            "| `@m2d/core` | AST Engine |",
            "| `@m2d/patch` | Template Patcher |",
          ].join("\n"),
        ),
        signer: {
          type: PatchType.PARAGRAPH,
          children: [new TextRun({ text: "Mayank", bold: true })],
        },
      },
    });

    const xml = await readDocXml(patched);
    expect(xml).toContain("Md2Docx");
    expect(xml).toContain("Executive Summary");
    expect(xml).toContain("First item");
    expect(xml).toContain("Template Patcher");
    expect(xml).toContain("Mayank");
    expect(xml).not.toContain("{{project_name}}");
    expect(xml).not.toContain("{{report_body}}");
    expect(xml).not.toContain("{{signer}}");
  });

  it("compiles footnotes referenced inside MDAST patches", async () => {
    const template = await createTemplateBuffer(["{{body}}"]);

    const patched = await patchDocx({
      data: template,
      outputType: "nodebuffer",
      patches: {
        body: parseMd("Claim with citation[^1].\n\n[^1]: Footnote source text"),
      },
    });

    const zip = await JSZip.loadAsync(patched);
    const footnotesXml =
      (await zip.file("word/footnotes.xml")?.async("string")) ?? "";
    expect(footnotesXml).toContain("Footnote source text");
  });

  it("supports custom placeholderDelimiters and trimPlaceholders", async () => {
    const template = await createTemplateBuffer(["Hello << name >>"]);

    const patched = await patchDocx({
      data: template,
      outputType: "nodebuffer",
      placeholderDelimiters: { start: "<<", end: ">>" },
      trimPlaceholders: true,
      patches: {
        name: {
          ast: parseMd("**World**"),
          type: "paragraph",
        },
      },
    });

    const xml = await readDocXml(patched);
    expect(xml).toContain("Hello ");
    expect(xml).toContain("World");
    expect(xml).not.toContain("<< name >>");
  });

  it("handles multi-line inline AST in paragraph patch mode", async () => {
    const template = await createTemplateBuffer(["Note: {{note}}"]);

    const patched = await patchDocx({
      data: template,
      outputType: "nodebuffer",
      patches: {
        note: {
          ast: parseMd("Line one\n\nLine two"),
          type: "paragraph",
        },
      },
    });

    const xml = await readDocXml(patched);
    expect(xml).toContain("Line one");
    expect(xml).toContain("Line two");
  });

  it("emits section break <w:sectPr> for SectionNode inside document patches", async () => {
    const template = await createTemplateBuffer(["{{body}}"]);
    const ast: Root = {
      type: "root",
      children: [
        {
          type: "paragraph",
          children: [{ type: "text", value: "Portrait intro" }],
        },
        {
          type: "section",
          data: {
            properties: {
              page: { size: { orientation: PageOrientation.LANDSCAPE } },
            },
          },
          children: [
            {
              type: "paragraph",
              children: [{ type: "text", value: "Landscape table" }],
            },
          ],
        },
        {
          type: "paragraph",
          children: [{ type: "text", value: "Portrait outro" }],
        },
      ],
    };

    const patched = await patchDocx({
      data: template,
      outputType: "nodebuffer",
      patches: { body: ast },
    });

    const xml = await readDocXml(patched);
    expect(xml).toContain("Portrait intro");
    expect(xml).toContain("Landscape table");
    expect(xml).toContain("Portrait outro");
    expect(xml).toContain('w:orient="landscape"');
  });
});
