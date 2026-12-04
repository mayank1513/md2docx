import type { IPlugin } from "@m2d/core";
import emojis from "./emoji.json";

/**
 * Configuration options for the `@m2d/emoji` plugin.
 */
export interface IEmojiPluginOptions {
  /**
   * A mapping of emoji shortcodes (without colons) to their corresponding Unicode characters.
   * Merged with the built-in shortcode table, allowing custom additions or overrides.
   */
  emojis?: Record<string, string>;
}

/**
 * Adds support for emoji shortcodes (e.g., `:smile:`, `:rocket:`) in the Markdown-to-DOCX
 * conversion pipeline. Replaces recognized shortcodes with their corresponding Unicode
 * characters during MDAST inline node traversal.
 */
export const emojiPlugin: (options?: IEmojiPluginOptions) => IPlugin = (
  options,
) => {
  // Use a Map so inherited Object.prototype keys (e.g. constructor, __proto__, toString) never match.
  const consolidatedEmojis = new Map<string, string>(Object.entries(emojis));
  if (options?.emojis) {
    for (const [shortcode, emoji] of Object.entries(options.emojis)) {
      consolidatedEmojis.set(shortcode, emoji);
    }
  }

  return {
    /**
     * Replaces recognized `:shortcode:` tokens inside MDAST `text` nodes with Unicode emojis.
     *
     * @param _docx - The DOCX context (unused by this plugin).
     * @param node - The MDAST node being processed.
     * @returns An empty array as replacement happens in place on the text node.
     */
    inline: (_docx, node) => {
      if (node.type === "text") {
        node.value = node.value.replace(
          /:[a-z0-9_+-]+:/g,
          (match) => consolidatedEmojis.get(match.slice(1, -1)) ?? match,
        );
      }
      return [];
    },
  };
};
