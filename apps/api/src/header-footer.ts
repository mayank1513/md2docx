import type { Root } from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

export type HeaderFooterMode =
  "docx" | "ast" | "markdown" | "frontmatter" | "section" | "none";

export const DOCX_LOGO_URL =
  "https://raw.githubusercontent.com/md2docx/md2docx/main/apps/web/public/logo.png";

export const DEFAULT_DOCX_HEADER_MD = `![md2docx](${DOCX_LOGO_URL})\t**md2docx** — Markdown to Word Engine`;

export const DEFAULT_DOCX_FOOTER_MD =
  "with 💖 by [Mayank Kumar Chaudhari](https://mayankchaudhari.com)\tPage %page% of %pages%";

const mdastParser = unified().use(remarkParse).use(remarkGfm);

export const parseMarkdownToAst = (md: string): Root =>
  mdastParser.runSync(mdastParser.parse(md)) as Root;

export const DEFAULT_DOCX_HEADER_AST_JSON = JSON.stringify(
  parseMarkdownToAst(DEFAULT_DOCX_HEADER_MD),
  null,
  2,
);

export const DEFAULT_DOCX_FOOTER_AST_JSON = JSON.stringify(
  parseMarkdownToAst(DEFAULT_DOCX_FOOTER_MD),
  null,
  2,
);

export interface BuildHeaderFooterOptions {
  mode?: HeaderFooterMode;
  headerMarkdown?: string;
  footerMarkdown?: string;
  headerAstJson?: string;
  footerAstJson?: string;
}

export const buildDocxHeaderFooterSectionProps = ({
  mode = "docx",
  headerMarkdown = DEFAULT_DOCX_HEADER_MD,
  footerMarkdown = DEFAULT_DOCX_FOOTER_MD,
  headerAstJson = DEFAULT_DOCX_HEADER_AST_JSON,
  footerAstJson = DEFAULT_DOCX_FOOTER_AST_JSON,
}: BuildHeaderFooterOptions): Record<string, unknown> => {
  if (mode === "none") {
    return { headerAst: false, footerAst: false };
  }

  if (mode === "frontmatter" || mode === "section") {
    return {};
  }

  if (mode === "ast") {
    let parsedHeader: Root;
    let parsedFooter: Root;
    try {
      parsedHeader = JSON.parse(headerAstJson) as Root;
    } catch {
      parsedHeader = parseMarkdownToAst(headerMarkdown);
    }
    try {
      parsedFooter = JSON.parse(footerAstJson) as Root;
    } catch {
      parsedFooter = parseMarkdownToAst(footerMarkdown);
    }
    return {
      headerAst: parsedHeader,
      footerAst: parsedFooter,
    };
  }

  if (mode === "markdown") {
    return {
      headerMarkdown,
      footerMarkdown,
    };
  }

  return {
    headerAst: parseMarkdownToAst(headerMarkdown),
    footerAst: parseMarkdownToAst(footerMarkdown),
  };
};
