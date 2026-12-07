/** biome-ignore-all lint/suspicious/noExplicitAny: Use of any is ok for test files */

import type { Root } from "@m2d/core";
import { toDocx } from "@m2d/core";
import { nodeImagePlugin } from "@m2d/image-node";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { describe, expect, it } from "vitest";
import { mermaidNodePlugin } from "./mermaid-node";

const processor = unified().use(remarkParse).use(remarkGfm);

describe("mermaidNodePlugin", () => {
  it("converts mermaid code block to an SVG node during preprocess", async () => {
    const md = "```mermaid\ngraph TD\nA-->B\n```";
    const tree = processor.parse(md);

    const plugin = mermaidNodePlugin();
    await plugin.preprocess?.(tree as unknown as Root, {});

    const para = (tree.children as any)[0];
    expect(para.type).toBe("paragraph");
    const svgNode = para.children[0];
    expect(svgNode.type).toBe("svg");
    const result = await svgNode.value;
    expect(result).toBeDefined();
    expect(result.svg).toContain("<svg");
  });

  it("supports custom theme selection", async () => {
    const md = "```mermaid\ngraph TD\nX-->Y\n```";
    const tree = processor.parse(md);

    const plugin = mermaidNodePlugin({ theme: "github-light" });
    await plugin.preprocess?.(tree as unknown as Root, {});

    const para = (tree.children as any)[0];
    const svgNode = para.children[0];
    const result = await svgNode.value;
    expect(result.svg).toContain("<svg");
  });

  it("handles mindmap code blocks with prefix addition", async () => {
    const md = "```mindmap\nroot((Root))\n  Child1\n```";
    const tree = processor.parse(md);

    const plugin = mermaidNodePlugin();
    await plugin.preprocess?.(tree as unknown as Root, {});

    const para = (tree.children as any)[0];
    const svgNode = para.children[0];
    expect(svgNode.type).toBe("svg");
  });

  it("recovers via fixMermaid when initial render fails", async () => {
    const md = "```mermaid\nbroken-syntax-code\n```";
    const tree = processor.parse(md);

    const plugin = mermaidNodePlugin({
      fixMermaid: (_code, _err) => "graph TD\nFixed-->Works",
    });
    await plugin.preprocess?.(tree as unknown as Root, {});

    const para = (tree.children as any)[0];
    const svgNode = para.children[0];
    const result = await svgNode.value;
    expect(result?.svg).toContain("<svg");
  });

  it("integrates end-to-end with toDocx and nodeImagePlugin", async () => {
    const md = `# Document With Diagram

\`\`\`mermaid
graph TD
  Start[Start Process] --> End[Finish]
\`\`\`
`;

    const tree = processor.parse(md);

    const docxBlob = (await toDocx(tree as any, {
      plugins: [mermaidNodePlugin(), nodeImagePlugin()],
      outputType: "blob",
    })) as Blob;

    expect(docxBlob).toBeInstanceOf(Blob);
    expect(docxBlob.size).toBeGreaterThan(1000);
  });

  it("inlines CSS variables into resolved hex values for librsvg/sharp", async () => {
    const md = "```mermaid\ngraph TD\nA-->B\n```";
    const tree = processor.parse(md);

    const plugin = mermaidNodePlugin();
    await plugin.preprocess?.(tree as unknown as Root, {});

    const para = (tree.children as any)[0];
    const svgNode = para.children[0];
    const result = await svgNode.value;
    expect(result.svg).not.toContain("var(--_text)");
    expect(result.svg).not.toContain("var(--_node-fill)");
    expect(result.svg).toContain("#");
  });

  it("normalizes sequence diagrams with spaces in actor names", async () => {
    const md = `\`\`\`mermaid
sequenceDiagram
    Client->>Server API: Request
    Server API-->>Client: Response
\`\`\``;
    const tree = processor.parse(md);

    const plugin = mermaidNodePlugin();
    await plugin.preprocess?.(tree as unknown as Root, {});

    const para = (tree.children as any)[0];
    const svgNode = para.children[0];
    const result = await svgNode.value;
    expect(result).toBeDefined();
    expect(result.svg).toContain("<svg");
    expect(result.svg).not.toContain('viewBox="0 0 0 0"');
    expect(result.svg).toContain("Server API");
  });

  it("renders state diagrams with dual-contrast outlines on start and end pseudostates", async () => {
    const md = `\`\`\`mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> [*]
\`\`\``;
    const tree = processor.parse(md);

    const plugin = mermaidNodePlugin();
    await plugin.preprocess?.(tree as unknown as Root, {});

    const para = (tree.children as any)[0];
    const svgNode = para.children[0];
    const result = await svgNode.value;
    expect(result).toBeDefined();
    expect(result.svg).toContain('data-shape="state-start"');
    expect(result.svg).toContain('data-shape="state-end"');
    expect(result.svg).toContain('stroke-width="1"');
    expect(result.svg).toContain('stroke-width="2"');
  });

  it("supports dark themes without forcing white node fill", async () => {
    const md = "```mermaid\ngraph TD\nA-->B\n```";
    const tree = processor.parse(md);

    const plugin = mermaidNodePlugin({ theme: "zinc-dark" });
    await plugin.preprocess?.(tree as unknown as Root, {});

    const para = (tree.children as any)[0];
    const svgNode = para.children[0];
    const result = await svgNode.value;
    expect(result).toBeDefined();
    expect(result.svg).not.toContain('fill="#FFFFFF"');
  });

  it("supports transparent: false option", async () => {
    const md = "```mermaid\ngraph TD\nA-->B\n```";
    const tree = processor.parse(md);

    const plugin = mermaidNodePlugin({ transparent: false });
    await plugin.preprocess?.(tree as unknown as Root, {});

    const para = (tree.children as any)[0];
    const svgNode = para.children[0];
    const result = await svgNode.value;
    expect(result).toBeDefined();
    expect(result.svg).toContain("background");
  });

  it("supports passing custom renderOptions like font, padding, and nodeSpacing", async () => {
    const md = "```mermaid\ngraph TD\nA-->B\n```";
    const tree = processor.parse(md);

    const plugin = mermaidNodePlugin({
      renderOptions: {
        font: "Comic Sans MS",
        padding: 60,
        nodeSpacing: 50,
      },
    });
    await plugin.preprocess?.(tree as unknown as Root, {});

    const para = (tree.children as any)[0];
    const svgNode = para.children[0];
    const result = await svgNode.value;
    expect(result).toBeDefined();
    expect(result.svg).toContain("Comic Sans MS");
  });

  it("handles malformed state-start markers without crashing", async () => {
    const { inlineSvgCssVariables } = await import("./mermaid-node");
    const malformed =
      '<svg style="--bg:#ffffff;--fg:#000000"><text data-shape="state-start">x</text></svg>';
    expect(inlineSvgCssVariables(malformed)).toContain(
      'data-shape="state-start"',
    );
  });
});
