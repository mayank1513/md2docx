import { inflateRawSync } from "node:zlib";
import { detectPlaceholders } from "@m2d/patch";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { describe, expect, it } from "vitest";
import { patchDocx } from "./patch";

const createTemplate = async (lines: string[]): Promise<Buffer> => {
  const doc = new Document({
    sections: [
      {
        children: lines.map(
          (line) => new Paragraph({ children: [new TextRun(line)] }),
        ),
      },
    ],
  });
  return Packer.toBuffer(doc);
};

const readDocXml = (buf: Buffer): string => {
  const target = Buffer.from("word/document.xml");
  let offset = 0;
  while (offset < buf.length - 30) {
    if (buf.readUInt32LE(offset) === 0x04034b50) {
      const compression = buf.readUInt16LE(offset + 8);
      const compSize = buf.readUInt32LE(offset + 18);
      const nameLen = buf.readUInt16LE(offset + 26);
      const extraLen = buf.readUInt16LE(offset + 28);
      const nameStart = offset + 30;
      const dataStart = nameStart + nameLen + extraLen;
      if (buf.subarray(nameStart, nameStart + nameLen).equals(target)) {
        const compressed = buf.subarray(dataStart, dataStart + compSize);
        return (
          compression === 8 ? inflateRawSync(compressed) : compressed
        ).toString("utf8");
      }
      offset = dataStart + compSize;
    } else {
      offset++;
    }
  }
  return "";
};

describe("@m2d/md2docx patchDocx", () => {
  it("infers inline vs block patches from markdown strings and handles empty string", async () => {
    const template = await createTemplate([
      "Org: {{company}}",
      "Optional: {{empty_slot}}",
      "{{body}}",
    ]);

    const result = await patchDocx({
      data: template,
      outputType: "nodebuffer",
      patches: {
        company: "**Acme Corp** :rocket:",
        empty_slot: "",
        body: ["# Report", "", "| A | B |", "|---|---|", "| 1 | 2 |"].join(
          "\n",
        ),
      },
    });

    const remaining = await detectPlaceholders({ data: result });
    expect(remaining).toEqual([]);

    const xml = readDocXml(result);
    expect(xml).toContain("Acme Corp");
    expect(xml).toContain("🚀");
    expect(xml).toContain("Report");
  });

  it("auto-fills unmapped template placeholders from frontmatter", async () => {
    const template = await createTemplate([
      "{{title}}",
      "By {{author}}",
      "{{body}}",
    ]);

    const markdownWithFm = [
      "---",
      'title: "Q4 Architecture Brief"',
      'author: "Mayank"',
      "---",
      "",
      "Executive **summary** content.",
    ].join("\n");

    const result = await patchDocx({
      data: template,
      outputType: "nodebuffer",
      frontmatter: markdownWithFm,
      patches: {
        body: { markdown: markdownWithFm, type: "document" },
      },
    });

    const remaining = await detectPlaceholders({ data: result });
    expect(remaining).toEqual([]);

    const xml = readDocXml(result);
    expect(xml).toContain("Q4 Architecture Brief");
    expect(xml).toContain("Mayank");
    expect(xml).toContain("summary");
    expect(xml).not.toContain("title: ");
  });
});
