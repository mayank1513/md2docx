import { AVAILABLE_PLUGINS } from "./constants";
import type { CodeEngine, ExecutionMode, PluginId, TargetId } from "./types";

/**
 * Triggers a client-side file download from a Blob.
 */
export const downloadBlob = (blob: Blob, filename: string): void => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

/**
 * Generates standard filename for demo preset downloads.
 */
export const getPresetDocxFilename = (
  preset: string,
  target: string,
  mode: "client" | "server",
): string =>
  preset === "full"
    ? `full-sample-${target}-${mode}.docx`
    : `md2docx-${preset}-${target}-${mode}.docx`;

/**
 * Returns import statements, initializers, and plugin expressions for alternative code engines.
 */
const getCustomCodePluginSnippet = (codeEngine: CodeEngine) => {
  if (codeEngine === "lowlight") {
    return {
      importStatement:
        'import { codeLowlightPlugin } from "@m2d/code-lowlight";',
      pluginExpr: "codeLowlightPlugin()",
      preCode: "",
      desc: "Highlight.js AST parser",
    };
  }
  if (codeEngine === "shiki") {
    return {
      importStatement:
        'import { createCodeShikiPlugin } from "@m2d/code-shiki";',
      pluginExpr: "codePlugin",
      preCode:
        "\n// Pre-initialize Shiki TextMate highlighter\nconst codePlugin = await createCodeShikiPlugin();\n",
      desc: "VS Code TextMate grammar engine",
    };
  }
  return null;
};

/**
 * Formats plugin configuration properties into a serialized object snippet string.
 */
const formatPluginProps = (
  enabledPlugins: Record<PluginId, boolean>,
  coverPage: boolean,
  infoBox: boolean,
  indent = "    ",
  codeEngine: CodeEngine = "code",
): string | null => {
  const lines: string[] = [];
  for (const p of AVAILABLE_PLUGINS) {
    if (enabledPlugins[p.id] === false) {
      lines.push(`${indent}${p.id}: false,`);
    } else if (p.id === "code" && codeEngine !== "code") {
      lines.push(
        `${indent}code: false, // Disables built-in @m2d/code to use ${codeEngine}`,
      );
    }
  }
  if (enabledPlugins.frontmatter !== false && (coverPage || !infoBox)) {
    const opts: string[] = [];
    if (coverPage) opts.push("coverPage: true");
    if (!infoBox) opts.push("infoBox: false");
    lines.push(`${indent}frontmatter: { ${opts.join(", ")} },`);
  }
  if (lines.length === 0) return null;
  return `{\n${lines.join("\n")}\n${indent.slice(2)}}`;
};

/**
 * Constructs the imports and pipeline invocation code snippet for the mdast2docx target.
 */
const buildMdast2DocxSnippet = (
  enabledPlugins: Record<PluginId, boolean>,
  coverPage: boolean,
  infoBox: boolean,
  isServer: boolean,
  codeEngine: CodeEngine = "code",
): string => {
  const activePlugins = AVAILABLE_PLUGINS.filter((p) => enabledPlugins[p.id]);
  const nodePluginIds = new Set(["html", "image", "mermaid"]);
  const coreImports: string[] = [];
  const nodeImports: string[] = [];
  const invocations: string[] = [];
  let hasCode = false;
  let hasFrontmatter = false;

  for (const p of activePlugins) {
    if (p.id === "code") {
      hasCode = true;
      if (codeEngine === "shiki") {
        invocations.push("codePlugin");
      } else if (codeEngine === "lowlight") {
        invocations.push("codeLowlightPlugin()");
      } else {
        invocations.push("codePlugin()");
      }
    } else if (p.id === "frontmatter") {
      hasFrontmatter = true;
      const opts: string[] = [];
      if (coverPage) opts.push("coverPage: true");
      if (!infoBox) opts.push("infoBox: false");
      invocations.push(
        opts.length > 0
          ? `frontmatterPlugin({ ${opts.join(", ")} })`
          : "frontmatterPlugin()",
      );
    } else if (isServer && nodePluginIds.has(p.id)) {
      const nodeFn =
        p.id === "mermaid"
          ? "mermaidNodePlugin"
          : `node${p.id[0].toUpperCase()}${p.id.slice(1)}Plugin`;
      nodeImports.push(nodeFn);
      invocations.push(`${nodeFn}()`);
    } else {
      coreImports.push(p.fnName);
      invocations.push(`${p.fnName}()`);
    }
  }

  const importLines: string[] = ['import { toDocx } from "mdast2docx";'];
  if (hasCode) {
    if (codeEngine === "lowlight") {
      importLines.push(
        'import { codeLowlightPlugin } from "@m2d/code-lowlight";',
      );
    } else if (codeEngine === "shiki") {
      importLines.push(
        'import { createCodeShikiPlugin } from "@m2d/code-shiki";',
      );
    } else {
      importLines.push('import { codePlugin } from "@m2d/code";');
    }
  }
  if (hasFrontmatter)
    importLines.push('import { frontmatterPlugin } from "@m2d/frontmatter";');
  if (nodeImports.length > 0) {
    importLines.push(
      `import {\n  ${nodeImports.join(",\n  ")},\n} from "mdast2docx/plugins/node";`,
    );
  }
  if (coreImports.length > 0) {
    importLines.push(
      `import {\n  ${coreImports.join(",\n  ")},\n} from "mdast2docx/plugins";`,
    );
  }
  if (isServer) importLines.push('import fs from "node:fs";');
  importLines.push(
    'import { unified } from "unified";',
    'import remarkParse from "remark-parse";',
    'import remarkGfm from "remark-gfm";',
    'import remarkMath from "remark-math";',
    'import remarkFrontmatter from "remark-frontmatter";',
  );

  const outFormat = isServer ? '"buffer"' : '"blob"';
  const outDocTitle = isServer ? "Server Document" : "My Document";
  const outVar = isServer ? "docxBuffer" : "docxBlob";
  const outComment = isServer
    ? "// 2. Compile to native Word Buffer on Node.js"
    : "// 2. Compile MDAST tree into Word OpenXML document (.docx)";
  const saveCall = isServer
    ? '\nfs.writeFileSync("output.docx", docxBuffer);'
    : "";

  const preInit =
    hasCode && codeEngine === "shiki"
      ? "\n// Initialize Shiki TextMate highlighter\nconst codePlugin = await createCodeShikiPlugin();\n"
      : "";

  return `${importLines.join("\n")}

// 1. Parse Markdown into MDAST tree
const mdast = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkFrontmatter)
  .parse(markdown);
${preInit}
${outComment}
const ${outVar} = await toDocx(mdast, {
  docxProps: { title: "${outDocTitle}" },
  plugins: [
    ${invocations.join(",\n    ")}
  ],
  outputType: ${outFormat},
});${saveCall}`;
};

const buildMd2DocxSnippet = (
  enabledPlugins: Record<PluginId, boolean>,
  coverPage: boolean,
  infoBox: boolean,
  isServer: boolean,
  codeEngine: CodeEngine,
  customCode: ReturnType<typeof getCustomCodePluginSnippet>,
): string => {
  const pkg = isServer ? "@m2d/cli" : "@m2d/md2docx";
  const fsImport = isServer ? 'import fs from "node:fs";\n' : "";
  const codeImport = customCode ? `${customCode.importStatement}\n` : "";
  const preInit = customCode ? `${customCode.preCode}` : "";
  const sectionPropsStr = customCode
    ? `{\n    plugins: [${customCode.pluginExpr}],\n  }`
    : "undefined";
  const pluginPropsStr = formatPluginProps(
    enabledPlugins,
    coverPage,
    infoBox,
    "    ",
    codeEngine,
  );
  const creator = isServer
    ? "md2docx Node.js Engine"
    : "md2docx Browser Engine";
  const outVar = isServer ? "docxBuffer" : "docxBlob";
  const outType = isServer ? '"nodebuffer"' : '"blob"';
  const comment = isServer
    ? "// High-throughput Node.js conversion powered by @m2d/remark-docx-node"
    : "// Client-side Markdown to DOCX conversion";
  const tail = isServer
    ? '\n\nfs.writeFileSync("output.docx", docxBuffer);'
    : "";

  if (pluginPropsStr || customCode) {
    return `${codeImport}import { md2docx } from "${pkg}";
${fsImport}${preInit}
${comment}
const ${outVar} = await md2docx(
  markdown,
  {
    title: "My Document",
    creator: "${creator}",
  },
  ${sectionPropsStr},
  ${outType},
  ${pluginPropsStr || "{}"}
);${tail}`;
  }

  return `import { md2docx } from "${pkg}";
${fsImport}
${comment} (default plugins enabled)
const ${outVar} = await md2docx(markdown, {
  title: "My Document",
  creator: "${creator}",
});${tail}`;
};

const buildRemarkDocxSnippet = (
  enabledPlugins: Record<PluginId, boolean>,
  coverPage: boolean,
  infoBox: boolean,
  isServer: boolean,
  codeEngine: CodeEngine,
  customCode: ReturnType<typeof getCustomCodePluginSnippet>,
): string => {
  const pkg = isServer ? "@m2d/remark-docx-node" : "@m2d/remark-docx";
  const fsImport = isServer ? 'import fs from "node:fs";\n' : "";
  const codeImport = customCode ? `${customCode.importStatement}\n` : "";
  const preInit = customCode ? `${customCode.preCode}` : "";
  const pluginPropsStr = formatPluginProps(
    enabledPlugins,
    coverPage,
    infoBox,
    "    ",
    codeEngine,
  );
  const sectionPropsStr = customCode
    ? `,\n    {\n      plugins: [${customCode.pluginExpr}],\n    }`
    : "";
  const pluginPropsArg =
    pluginPropsStr || customCode
      ? `${sectionPropsStr || ", undefined"},\n    ${pluginPropsStr || "{}"}`
      : "";
  const outType = isServer ? '"buffer"' : '"blob"';
  const title = isServer ? "Server Document" : "My Document";
  const comment = isServer
    ? "// Server-side Unified pipeline with Sharp image and beautiful-mermaid diagram rendering"
    : "// Unified compiler pipeline in browser";
  const tail = isServer
    ? 'fs.writeFileSync("output.docx", result.result as Buffer);'
    : "const docxBlob = result.result;";

  if (pluginPropsStr || customCode) {
    return `${codeImport}import { remarkDocx } from "${pkg}";
${fsImport}import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkFrontmatter from "remark-frontmatter";
${preInit}
${comment}
const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkFrontmatter)
  .use(
    remarkDocx,
    ${outType},
    {
      title: "${title}",
    }${pluginPropsArg}
  );

const result = await processor.process(markdown);
${tail}`;
  }

  return `import { remarkDocx } from "${pkg}";
${fsImport}import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkFrontmatter from "remark-frontmatter";

${comment} (default plugins enabled)
const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkFrontmatter)
  .use(remarkDocx, ${outType}, {
    title: "${title}",
  });

const result = await processor.process(markdown);
${tail}`;
};

/**
 * Dynamically generates code snippet tailored to the user's selected Target, Plugins, and Execution Mode.
 */
export const generateSnippet = (
  selectedTarget: TargetId,
  enabledPlugins: Record<PluginId, boolean>,
  executionMode: ExecutionMode = "client",
  coverPage: boolean = false,
  infoBox: boolean = false,
  codeEngine: CodeEngine = "code",
): string => {
  const customCode =
    enabledPlugins.code !== false
      ? getCustomCodePluginSnippet(codeEngine)
      : null;
  const isServer = executionMode === "server";

  if (selectedTarget === "md2docx") {
    return buildMd2DocxSnippet(
      enabledPlugins,
      coverPage,
      infoBox,
      isServer,
      codeEngine,
      customCode,
    );
  }

  if (selectedTarget === "remark-docx") {
    return buildRemarkDocxSnippet(
      enabledPlugins,
      coverPage,
      infoBox,
      isServer,
      codeEngine,
      customCode,
    );
  }

  return buildMdast2DocxSnippet(
    enabledPlugins,
    coverPage,
    infoBox,
    isServer,
    codeEngine,
  );
};
