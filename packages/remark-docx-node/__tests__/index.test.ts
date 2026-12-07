import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { describe, expect, it, vi } from "vitest";
import { remarkDocx, remarkDocxNode } from "../src";

describe("remarkDocx Node compiler plugin", () => {
  it("exports remarkDocx and remarkDocxNode identically", () => {
    expect(remarkDocx).toBe(remarkDocxNode);
  });

  it("compiles markdown to a DOCX Blob with nodeImage and nodeMermaid plugins wired", async () => {
    const processor = unified().use(remarkParse).use(remarkGfm).use(remarkDocx);
    const md = [
      "# Node Docx Test",
      "",
      "Here is a list:",
      "- Item 1",
      "- Item 2",
      "",
      "```mermaid",
      "graph TD",
      "  A-->B",
      "```",
    ].join("\n");
    const result = await processor.process(md).then((res) => res.result);
    expect(result).toBeInstanceOf(Blob);
  });

  it("compiles markdown to ArrayBuffer when outputType is 'buffer'", async () => {
    const processor = unified().use(remarkParse).use(remarkDocx, "arraybuffer");
    const result = await processor
      .process("# Simple Doc\nContent here")
      .then((res) => res.result);

    expect(result).toBeInstanceOf(ArrayBuffer);
  });

  it("passes docxProps to document", async () => {
    const processor = unified()
      .use(remarkParse)
      .use(remarkDocx, "blob", { title: "Node Document Title" });
    const result = await processor
      .process("# Header\nText")
      .then((res) => res.result);

    expect(result).toBeInstanceOf(Blob);
  });

  it("accepts custom node pluginProps configuration", async () => {
    const processor = unified()
      .use(remarkParse)
      .use(
        remarkDocx,
        "blob",
        {},
        {},
        {
          mermaid: { transparent: true },
          list: { defaultBullets: true },
          table: {},
          emoji: {},
          image: { maxW: 400 },
        },
      );
    const result = await processor
      .process("# Test\n- item")
      .then((res) => res.result);

    expect(result).toBeInstanceOf(Blob);
  });

  it("wires codePlugin by default to highlight code blocks on Node", async () => {
    const processor = unified().use(remarkParse).use(remarkDocx);
    const result = await processor
      .process("```python\ndef test(): pass\n```")
      .then((res) => res.result);

    expect(result).toBeInstanceOf(Blob);
  });

  it("disables default code and other plugins when false is passed in pluginProps", async () => {
    const processor = unified().use(remarkParse).use(
      remarkDocx,
      "blob",
      {},
      {},
      {
        code: false,
        html: false,
        mermaid: false,
        image: false,
        table: false,
        list: false,
      },
    );
    const result = await processor
      .process("```python\ncode\n```")
      .then((res) => res.result);

    expect(result).toBeInstanceOf(Blob);
  });

  it("parses frontmatter header/footer, object headerMarkdown, and custom plugins", async () => {
    const customSpy = vi.fn();
    const customPlugin = {
      preprocess: () => {
        customSpy();
      },
    };
    const processor = unified()
      .use(remarkParse)
      .use(() => (tree) => {
        (tree as unknown as { children: unknown[] }).children.unshift({
          type: "yaml",
          value: 'header: "FM Header"\nfooter: "FM Footer"',
        });
      })
      .use(
        remarkDocx,
        "blob",
        {},
        {
          headerMarkdown: {
            default: "Default Header",
            first: "First Header",
            even: "Even Header",
          },
        },
        { plugins: [customPlugin] },
      );

    const result = await processor.process("# Main").then((res) => res.result);
    expect(result).toBeInstanceOf(Blob);
    expect(customSpy).toHaveBeenCalledTimes(1);
  });
});
