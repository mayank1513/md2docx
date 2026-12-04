import { type IPlugin, toDocx } from "@m2d/core";
import type { InlineCode, RootContent, Text } from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { describe, it, vi } from "vitest";
import { emojiPlugin } from "./index";

const callInline = (plugin: IPlugin, node: RootContent) =>
  plugin.inline?.({} as never, node, {}, {}, {}, (() => []) as never);

describe.concurrent("@m2d/emoji", () => {
  it("converts markdown with emoji shortcodes to a DOCX Blob without console.log", async ({
    expect,
  }) => {
    const markdown =
      "# Emoji Showcase :rocket:\n\nHello :smile: :tada: :+1: and :unknown_shortcode_xyz:!";
    const mdast = unified().use(remarkParse).use(remarkGfm).parse(markdown);

    const consoleSpy = vi.spyOn(console, "log");
    const docxBlob = await toDocx(mdast, {}, { plugins: [emojiPlugin()] });

    expect(consoleSpy).not.toHaveBeenCalled();
    expect(docxBlob).toBeInstanceOf(Blob);
    consoleSpy.mockRestore();
  });

  it("replaces known shortcodes and preserves unknown ones in text nodes", ({
    expect,
  }) => {
    const plugin = emojiPlugin();
    const node: Text = {
      type: "text",
      value: "Shipped :rocket: with :heart: and :not_a_real_emoji_123:",
    };

    const result = callInline(plugin, node);

    expect(result).toEqual([]);
    expect(node.value).toBe("Shipped 🚀 with ❤️ and :not_a_real_emoji_123:");
  });

  it("supports custom emoji additions and overrides via options", ({
    expect,
  }) => {
    const plugin = emojiPlugin({
      emojis: {
        custom_badge: "🏅",
        rocket: "🛸",
      },
    });
    const node: Text = {
      type: "text",
      value: "Award :custom_badge: launched :rocket:",
    };

    callInline(plugin, node);

    expect(node.value).toBe("Award 🏅 launched 🛸");
  });

  it("ignores non-text inline nodes", ({ expect }) => {
    const plugin = emojiPlugin();
    const codeNode: InlineCode = {
      type: "inlineCode",
      value: ":rocket:",
    };

    const result = callInline(plugin, codeNode);

    expect(result).toEqual([]);
    expect(codeNode.value).toBe(":rocket:");
  });
});
