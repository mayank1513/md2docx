// @vitest-environment node
import { readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { inflateRawSync } from "node:zlib";
import { detectPlaceholders } from "@m2d/patch";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { describe, expect, it } from "vitest";
import { parseArgs } from "./cli";
import { patchDocx, toDocxFile } from "./shared";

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

describe("@m2d/cli template patching", () => {
  it("parses --template and --patch-key CLI flags", () => {
    const parsed = parseArgs([
      "report.md",
      "--template",
      "brand.docx",
      "--patch-key=report_body",
      "-o",
      "out.docx",
    ]);
    expect(parsed.input).toBe("report.md");
    expect(parsed.template).toBe("brand.docx");
    expect(parsed.patchKey).toBe("report_body");
    expect(parsed.output).toBe("out.docx");
  });

  it("patches a .docx template programmatically on Node", async () => {
    const template = await createTemplate(["{{title}}", "{{body}}"]);
    const out = await patchDocx({
      data: template,
      patches: {
        title: "Node **Patch**",
        body: "## Section\n\n- Alpha\n- Beta",
      },
    });

    const remaining = await detectPlaceholders({ data: out });
    expect(remaining).toEqual([]);

    const xml = readDocXml(out);
    expect(xml).toContain("Patch");
    expect(xml).toContain("Section");
    expect(xml).toContain("Alpha");
  });

  it("patches a template via toDocxFile with frontmatter + CLI overrides", async () => {
    const tmpTemplate = resolve(__dirname, "temp-template.docx");
    const tmpMd = resolve(__dirname, "temp-patch-input.md");
    const tmpOut = resolve(__dirname, "temp-patch-output.docx");

    try {
      const tpl = await createTemplate([
        "{{title}}",
        "Author: {{author}}",
        "{{body}}",
      ]);
      await writeFile(tmpTemplate, tpl);
      await writeFile(
        tmpMd,
        '---\ntitle: "FM Title"\nauthor: "FM Author"\n---\n\nMain **content** here.',
      );

      await toDocxFile({
        input: tmpMd,
        output: tmpOut,
        template: tmpTemplate,
        title: "CLI Override Title",
      });

      const outBytes = await readFile(tmpOut);
      const remaining = await detectPlaceholders({ data: outBytes });
      expect(remaining).toEqual([]);

      const xml = readDocXml(outBytes);
      expect(xml).toContain("CLI Override Title");
      expect(xml).toContain("FM Author");
      expect(xml).toContain("content");
    } finally {
      await rm(tmpTemplate, { force: true });
      await rm(tmpMd, { force: true });
      await rm(tmpOut, { force: true });
    }
  });
});
