// promptshield-ignore all

import { toDocx } from "@m2d/core";
import type { InlineCode, Text } from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { describe, it, vi } from "vitest";
import { emojiPlugin } from "./index";

const runInline = (
  plugin: ReturnType<typeof emojiPlugin>,
  node: Parameters<NonNullable<typeof plugin.inline>>[1],
) =>
  plugin.inline?.(
    {} as never,
    node,
    {} as never,
    {} as never,
    {} as never,
    {} as never,
  );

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

    const result = runInline(plugin, node);

    expect(result).toEqual([]);
    expect(node.value).toBe("Shipped 🚀 with ❤️ and :not_a_real_emoji_123:");
  });

  it("does not replace Object.prototype property names", ({ expect }) => {
    const plugin = emojiPlugin();
    const node: Text = {
      type: "text",
      value: ":constructor: :__proto__: :toString: :valueOf: :hasOwnProperty:",
    };

    runInline(plugin, node);

    expect(node.value).toBe(
      ":constructor: :__proto__: :toString: :valueOf: :hasOwnProperty:",
    );
  });

  it("does not append a trailing space for :zzz:", ({ expect }) => {
    const plugin = emojiPlugin();
    const node: Text = {
      type: "text",
      value: "[:zzz:]",
    };

    runInline(plugin, node);

    expect(node.value).toBe("[💤]");
  });

  it("supports all 30 GitHub emoji cheat-sheet alias shortcodes", ({
    expect,
  }) => {
    const plugin = emojiPlugin();
    const aliases: Record<string, string> = {
      blonde_woman: "👱‍♀️",
      bouncing_ball_man: "⛹️‍♂️",
      bouncing_ball_woman: "⛹️‍♀️",
      email: "📧",
      european_union: "🇪🇺",
      fist_oncoming: "👊",
      fist_raised: "✊",
      flipper: "🐬",
      heavy_exclamation_mark: "❗",
      honeybee: "🐝",
      knife: "🔪",
      middle_finger: "🖕",
      no_good_man: "🙅‍♂️",
      no_good_woman: "🙅‍♀️",
      open_book: "📖",
      orange: "🍊",
      paw_prints: "🐾",
      pencil: "📝",
      police_officer: "👮",
      red_car: "🚗",
      shoe: "👞",
      telephone: "☎️",
      tipping_hand_man: "💁‍♂️",
      tipping_hand_person: "💁",
      tipping_hand_woman: "💁‍♀️",
      tshirt: "👕",
      uk: "🇬🇧",
      waxing_gibbous_moon: "🌔",
      woman_dancing: "💃",
      woman_with_veil: "👰‍♀️",
    };

    for (const [shortcode, expected] of Object.entries(aliases)) {
      const node: Text = { type: "text", value: `:${shortcode}:` };
      runInline(plugin, node);
      expect(node.value).toBe(expected);
    }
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

    runInline(plugin, node);

    expect(node.value).toBe("Award 🏅 launched 🛸");
  });

  it("ignores non-text inline nodes", ({ expect }) => {
    const plugin = emojiPlugin();
    const codeNode: InlineCode = {
      type: "inlineCode",
      value: ":rocket:",
    };

    const result = runInline(plugin, codeNode);

    expect(result).toEqual([]);
    expect(codeNode.value).toBe(":rocket:");
  });
});
