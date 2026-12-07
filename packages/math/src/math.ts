import type { EmptyNode, IPlugin } from "@m2d/core";
// skipcq: JS-C1003
import type * as latex from "@unified-latex/unified-latex-types";
import {
  createMathAccentCharacter,
  createMathBase,
  Math as DOCXMath,
  type IRunOptions,
  MathCurlyBrackets,
  MathFraction,
  MathRadical,
  MathRoundBrackets,
  MathRun,
  MathSquareBrackets,
  MathSubScript,
  MathSubSuperScript,
  MathSum,
  MathSuperScript,
  Paragraph,
  TextRun,
  XmlComponent,
} from "docx";
import { parseMath } from "latex-math";

/**
 * Checks if the AST argument node is enclosed by curly brackets (`{...}`).
 *
 * @param arg - LaTeX argument node to check.
 * @returns `true` if the argument is bounded by curly braces, otherwise `false`.
 */
const hasCurlyBrackets = (
  arg: latex.Argument | undefined,
): arg is latex.Argument =>
  Boolean(arg && arg.openMark === "{" && arg.closeMark === "}");

/**
 * Converts a plain string to a DOCX MathRun instance.
 *
 * @param s - String to convert.
 * @returns A new DOCX MathRun node.
 */
const mapString = (s: string): MathRun => new MathRun(s);

const LATEX_SYMBOLS: Record<string, string> = {
  textasciitilde: "~",
  textasciicircum: "^",
  textbackslash: "∖",
  textbar: "|",
  textless: "<",
  textgreater: ">",
  neq: "≠",
  sim: "∼",
  simeq: "≃",
  approx: "≈",
  fallingdotseq: "≒",
  risingdotseq: "≓",
  equiv: "≡",
  geq: "≥",
  geqq: "≧",
  leq: "≤",
  leqq: "≦",
  gg: "≫",
  ll: "≪",
  times: "×",
  div: "÷",
  pm: "±",
  mp: "∓",
  oplus: "⊕",
  ominus: "⊖",
  otimes: "⊗",
  oslash: "⊘",
  circ: "∘",
  cdot: "⋅",
  bullet: "∙",
  ltimes: "⋉",
  rtimes: "⋊",
  in: "∈",
  ni: "∋",
  notin: "∉",
  subset: "⊂",
  supset: "⊃",
  subseteq: "⊆",
  supseteq: "⊇",
  nsubseteq: "⊈",
  nsupseteq: "⊉",
  subsetneq: "⊊",
  supsetneq: "⊋",
  cap: "∩",
  cup: "∪",
  emptyset: "∅",
  infty: "∞",
  partial: "∂",
  aleph: "ℵ", // promptshield-ignore
  hbar: "ℏ", // promptshield-ignore
  wp: "℘",
  Re: "ℜ", // promptshield-ignore
  Im: "ℑ", // promptshield-ignore
  alpha: "α",
  beta: "β",
  gamma: "γ",
  delta: "δ",
  epsilon: "ϵ", // promptshield-ignore
  zeta: "ζ",
  eta: "η",
  theta: "θ",
  iota: "ι",
  kappa: "κ",
  lambda: "λ",
  mu: "μ",
  nu: "ν",
  xi: "ξ",
  pi: "π",
  rho: "ρ",
  sigma: "σ",
  tau: "τ",
  upsilon: "υ",
  phi: "ϕ", // promptshield-ignore
  chi: "χ",
  psi: "ψ",
  omega: "ω",
  varepsilon: "ε",
  vartheta: "ϑ", // promptshield-ignore
  varrho: "ϱ", // promptshield-ignore
  varsigma: "ς",
  varphi: "φ",
  Gamma: "Γ",
  Delta: "Δ",
  Theta: "Θ",
  Lambda: "Λ",
  Xi: "Ξ",
  Pi: "Π",
  Sigma: "Σ",
  Upsilon: "Υ",
  Phi: "Φ",
  Psi: "Ψ",
  Omega: "Ω",
  int: "∫",
  oint: "∮",
  prod: "∏",
  coprod: "∐",
  sum: "∑",
  log: "log",
  exp: "exp",
  lim: "lim",
  inf: "∞",
  perp: "⊥",
  and: "∧",
  or: "∨",
  not: "¬",
  to: "→",
  gets: "⟹",
  implies: "⟹",
  impliedby: "⟸",
  forall: "∀",
  exists: "∃",
  empty: "∅",
  nabla: "∇",
  top: "⊤",
  bot: "⊥",
  angle: "∠",
  backslash: "∖",
  neg: "¬",
  lnot: "¬",
  flat: "♭",
  natural: "♮",
  sharp: "♯",
  clubsuit: "♣",
  diamondsuit: "♦",
  heartsuit: "♥",
  spadesuit: "♠",
  varnothing: "∅",
  S: "∖",
  P: "∏",
  bigcap: "⋀",
  bigcup: "⋁",
  bigwedge: "⊓",
  bigvee: "⊔",
  bigsqcap: "⊓",
  bigsqcup: "⊔",
  biguplus: "⊕",
  bigoplus: "⊕",
  bigotimes: "⊗",
  bigodot: "⊙",
  biginterleave: "⊺",
  bigtimes: "⨯",
};

/**
 * Serializes an AST node or argument back into its raw LaTeX string representation.
 *
 * @param node - The LaTeX AST node or argument to serialize.
 * @returns Serialized LaTeX string.
 */
export const printRawNode = (
  node: latex.Node | latex.Argument | null | undefined,
): string => {
  if (!node) return "";
  switch (node.type) {
    case "string":
      return node.content;
    case "whitespace":
      return " ";
    case "group":
      return `{${node.content.map(printRawNode).join("")}}`;
    case "argument": {
      const open = node.openMark ?? "{";
      const close = node.closeMark ?? "}";
      return `${open}${node.content.map(printRawNode).join("")}${close}`;
    }
    case "macro": {
      const escapeToken =
        node.escapeToken !== undefined ? node.escapeToken : "\\";
      const args = (node.args || []).map(printRawNode).join("");
      return `${escapeToken}${node.content}${args}`;
    }
    case "inlinemath":
      return `$${node.content.map(printRawNode).join("")}$`;
    case "displaymath":
      return `\\[${node.content.map(printRawNode).join("")}\\]`;
    case "environment":
    case "mathenv": {
      const envName =
        typeof node.env === "string" ? node.env : printRawNode(node.env);
      return `\\begin{${envName}}${node.content.map(printRawNode).join("")}\\end{${envName}}`;
    }
    case "comment":
      return `%${node.content}\n`;
    case "parbreak":
      return "\n\n";
    default:
      if (
        "content" in node &&
        Array.isArray((node as { content?: unknown }).content)
      ) {
        return (node as { content: (latex.Node | latex.Argument)[] }).content
          .map(printRawNode)
          .join("");
      }
      return "content" in node &&
        typeof (node as { content?: unknown }).content === "string"
        ? (node as { content: string }).content
        : "";
  }
};

/**
 * Serializes an array of AST nodes or arguments into a contiguous raw LaTeX string.
 *
 * @param nodes - Array of LaTeX AST nodes or arguments.
 * @returns Combined LaTeX string.
 */
export const printRawNodes = (nodes: (latex.Node | latex.Argument)[]): string =>
  nodes.map(printRawNode).join("");

/**
 * Recursively inspects an AST subtree for unparsed script operators (`^` or `_`).
 *
 * @param nodes - Array of LaTeX AST nodes to inspect.
 * @returns `true` if any string or nested group node contains `^` or `_`, otherwise `false`.
 */
export const hasUnparsedScript = (nodes: latex.Node[]): boolean =>
  nodes.some((n) => {
    if (
      n.type === "string" &&
      (n.content.includes("^") || n.content.includes("_"))
    ) {
      return true;
    }
    return Boolean(n.type === "group" && hasUnparsedScript(n.content));
  });

/**
 * Re-parses script argument nodes through `parseMath` if text-mode parsing left
 * nested superscripts or subscripts (`^` or `_`) as unparsed literal strings.
 *
 * @param nodes - Array of LaTeX AST nodes within the script argument.
 * @param parser - Parser function, defaulting to `parseMath`.
 * @returns Re-parsed AST nodes in math mode, or original nodes on error or when no scripts exist.
 */
export const resolveScriptArg = (
  nodes: latex.Node[],
  parser: (str: string) => latex.Node[] = parseMath,
): latex.Node[] => {
  if (hasUnparsedScript(nodes)) {
    try {
      return parser(printRawNodes(nodes));
    } catch {
      return nodes;
    }
  }
  return nodes;
};

/**
 * Converts an array of LaTeX AST nodes into an array of DOCX MathRun/math elements.
 *
 * @param nodes - Array of LaTeX AST nodes.
 * @returns Array of converted DOCX MathRun nodes.
 */
const mapGroup = (nodes: latex.Node[]): MathRun[] => {
  const group: MathRun[] = [];
  for (const c of nodes) {
    // skipcq: JS-0357
    group.push(...(mapNode(c, group) || []));
  }
  return group;
};

/**
 * Handles mapping of LaTeX macro nodes (e.g. `^`, `_`, `\frac`, `\sqrt`, `\textcolor`) to DOCX math nodes.
 *
 * @param node - The LaTeX macro node to map.
 * @param runs - Accumulated preceding MathRun nodes in the current scope.
 * @returns Converted DOCX MathRun node(s), or `null` for line breaks.
 */
// skipcq: JS-R1005
const mapMacro = (
  node: latex.Macro,
  runs: MathRun[],
): MathRun[] | MathRun | null => {
  let returnVal: MathRun[] | MathRun | null = null;
  switch (node.content) {
    case "newline":
    case "\\":
      // line break
      return null;
    case "textcolor": {
      const args = node.args ?? [];
      // const _color = (hasCurlyBrackets(args[1]) && args[1]?.content?.[0]?.content) || "";
      if (hasCurlyBrackets(args[2])) {
        returnVal = mapGroup(args[2].content);
      }
      break;
    }
    case "text": {
      const args = node.args ?? [];
      if (hasCurlyBrackets(args[0])) {
        returnVal = mapGroup(args[0].content);
      }
      break;
    }
    case "^": {
      const prev = runs.pop();
      if (!prev) break;
      const superScript = mapGroup(
        resolveScriptArg(node.args?.[0]?.content ?? []),
      );
      // @ts-expect-error -- using extra vars
      if (prev.isSum) {
        const docNode = new MathSum({
          children: [],
          superScript,
          // @ts-expect-error -- reading extra field
          subScript: prev.sub,
        });

        // @ts-expect-error -- attaching extra field
        docNode.sub = prev.sub;
        // @ts-expect-error -- attaching extra field
        docNode.sup = superScript;
        // @ts-expect-error -- attaching extra field
        docNode.isSum = 1;
        return docNode;
        // @ts-expect-error -- attaching extra field
      } else if (prev.sub) {
        return new MathSubSuperScript({
          // @ts-expect-error -- attaching extra field
          subScript: prev.sub,
          superScript,
          // @ts-expect-error -- attaching extra field
          children: [prev.prev],
        });
      }
      const docxNode = new MathSuperScript({
        children: [prev],
        superScript,
      });
      // @ts-expect-error -- attaching extra field
      docxNode.sup = superScript;
      // @ts-expect-error -- attaching extra field
      docxNode.prev = prev;
      return docxNode;
    }
    case "_": {
      const prev = runs.pop();
      if (!prev) break;
      const subScript = mapGroup(
        resolveScriptArg(node.args?.[0]?.content ?? []),
      );
      // @ts-expect-error -- attaching extra field
      if (prev.isSum) {
        const docNode = new MathSum({
          children: [],
          subScript,
          // @ts-expect-error -- reading extra field
          superScript: prev.sup,
        });
        // @ts-expect-error -- attaching extra field
        docNode.sup = prev.sup;
        // @ts-expect-error -- attaching extra field
        docNode.sub = subScript;
        // @ts-expect-error -- attaching extra field
        docNode.isSum = 1;
        return docNode;
        // @ts-expect-error -- attaching extra field
      } else if (prev.sup) {
        return new MathSubSuperScript({
          subScript,
          // @ts-expect-error -- attaching extra field
          superScript: prev.sup,
          // @ts-expect-error -- attaching extra field
          children: [prev.prev],
        });
      }
      const docxNode = new MathSubScript({
        children: [prev],
        subScript,
      });
      // @ts-expect-error -- attaching extra field
      docxNode.sub = subScript;
      // @ts-expect-error -- attaching extra field
      docxNode.prev = prev;
      return docxNode;
    }
    case "hat":
    case "widehat":
      // returnVal = DOCXMathAccentCharacter(n)
      returnVal = createMathAccentCharacter({ accent: "^" });
      break;
    case "sum": {
      const docNode = new MathSum({
        children: [],
      });
      // @ts-expect-error - extra var
      docNode.isSum = 1;
      return docNode;
    }
    case "frac":
    case "tfrac":
    case "dfrac": {
      const args = node.args ?? [];
      if (
        args.length === 2 &&
        hasCurlyBrackets(args[0]) &&
        hasCurlyBrackets(args[1])
      ) {
        returnVal = new MathFraction({
          numerator: mapGroup(args[0].content),
          denominator: mapGroup(args[1].content),
        });
      }
      break;
    }
    case "sqrt": {
      const args = node.args ?? [];
      if (args.length === 1) {
        returnVal = new MathRadical({
          children: mapGroup(args[0].content),
        });
      } else if (args.length === 2) {
        returnVal = new MathRadical(
          args[0].content
            ? {
                children: mapGroup(args[1].content),
                degree: mapGroup(args[0].content),
              }
            : { children: mapGroup(args[1].content) },
        );
      }
      break;
    }
    case "left":
    case "right":
    case "vec":
      return [];
    case "mathbf":
      return mapGroup(node.args?.[0]?.content ?? []);
    default:
      returnVal = mapString(LATEX_SYMBOLS[node.content] ?? node.content);
  }
  // @ts-expect-error -- reading extra field
  if (runs[runs.length - 1]?.isSum && returnVal) {
    const prev = runs.pop();
    return [
      new MathSum({
        children: Array.isArray(returnVal) ? returnVal : [returnVal],
        // @ts-expect-error -- reading extra field
        superScript: prev.sup,
        // @ts-expect-error -- reading extra field
        subScript: prev.sub,
      }),
    ];
  }
  return returnVal;
};

/** OMML `<m:mr>` matrix row component containing `<m:e>` cell elements. */
class MathMatrixRow extends XmlComponent {
  constructor(cells: MathRun[][]) {
    super("m:mr");
    for (const cell of cells) {
      this.root.push(createMathBase({ children: cell }));
    }
  }
}

/** OMML `<m:m>` matrix component containing `<m:mr>` rows. */
class MathMatrix extends XmlComponent {
  constructor(rows: MathRun[][][]) {
    super("m:m");
    for (const row of rows) {
      this.root.push(new MathMatrixRow(row));
    }
  }
}

/** OMML `<m:eqArr>` equation array component for multi-line aligned/cases blocks. */
class MathEqArr extends XmlComponent {
  constructor(rows: MathRun[][]) {
    super("m:eqArr");
    for (const row of rows) {
      this.root.push(createMathBase({ children: row }));
    }
  }
}

/**
 * Splits a LaTeX math environment's AST nodes into rows (`\\` / `\newline`) and cells (`&`).
 *
 * @param nodes - Inner AST nodes of a LaTeX environment.
 * @returns 2D grid of cell node arrays (`rows[rowIdx][colIdx]`).
 */
const splitEnvironmentCells = (nodes: latex.Node[]): latex.Node[][][] => {
  const rows: latex.Node[][][] = [[[]]];
  for (const n of nodes) {
    if (n.type === "macro" && (n.content === "\\" || n.content === "newline")) {
      rows.push([[]]);
      continue;
    }
    if (n.type === "string" && n.content === "&") {
      rows[rows.length - 1].push([]);
      continue;
    }
    const currentRow = rows[rows.length - 1];
    currentRow[currentRow.length - 1].push(n);
  }
  return rows.filter(
    (row) => row.length > 1 || row[0].some((n) => n.type !== "whitespace"),
  );
};

/**
 * Converts supported LaTeX math environments (`pmatrix`, `bmatrix`, `aligned`, `cases`, etc.)
 * into OMML matrix or equation-array nodes.
 *
 * @param envName - LaTeX environment name.
 * @param content - Inner LaTeX AST nodes.
 * @returns Array of DOCX math components.
 */
const mapEnvironment = (
  envName: string,
  content: latex.Node[],
): MathRun[] | false => {
  const rows = splitEnvironmentCells(content);
  const mappedRows = rows.map((row) => row.map((cell) => mapGroup(cell)));

  switch (envName) {
    case "matrix":
    case "smallmatrix":
      return [new MathMatrix(mappedRows) as unknown as MathRun];
    case "pmatrix":
      return [
        new MathRoundBrackets({
          children: [new MathMatrix(mappedRows) as unknown as MathRun],
        }) as unknown as MathRun,
      ];
    case "bmatrix":
      return [
        new MathSquareBrackets({
          children: [new MathMatrix(mappedRows) as unknown as MathRun],
        }) as unknown as MathRun,
      ];
    case "Bmatrix":
      return [
        new MathCurlyBrackets({
          children: [new MathMatrix(mappedRows) as unknown as MathRun],
        }) as unknown as MathRun,
      ];
    case "vmatrix":
      return [
        mapString("|"),
        new MathMatrix(mappedRows) as unknown as MathRun,
        mapString("|"),
      ];
    case "Vmatrix":
      return [
        mapString("‖"),
        new MathMatrix(mappedRows) as unknown as MathRun,
        mapString("‖"),
      ];
    case "cases": {
      const lineRuns = mappedRows.map((row) => row.flat());
      return [
        new MathCurlyBrackets({
          children: [new MathEqArr(lineRuns) as unknown as MathRun],
        }) as unknown as MathRun,
      ];
    }
    case "aligned":
    case "align":
    case "align*":
    case "gather":
    case "gather*":
    case "split":
    case "eqnarray": {
      const lineRuns = mappedRows.map((row) => row.flat());
      return [new MathEqArr(lineRuns) as unknown as MathRun];
    }
    default:
      throw new Error(`Unsupported math environment "${envName}"`);
  }
};

/**
 * Processes a single LaTeX AST node and converts it into corresponding DOCX MathRun nodes.
 *
 * @param node - LaTeX AST node to process.
 * @param runs - Accumulated preceding MathRun nodes in the current scope.
 * @returns Array of converted DOCX MathRun nodes, or `false` on line break.
 */
const mapNode = (node: latex.Node, runs: MathRun[]): MathRun[] | false => {
  let docxNodes: MathRun[] = [];
  switch (node.type) {
    case "string":
      docxNodes = [mapString(node.content)];
      break;
    case "whitespace":
      docxNodes = [mapString(" ")];
      break;
    case "macro": {
      const run = mapMacro(node, runs);
      if (!run) {
        // line break
        return false;
      } else {
        docxNodes = Array.isArray(run) ? run : [run];
      }
      break;
    }
    case "group":
      docxNodes = mapGroup(node.content);
      break;
    case "environment":
    case "mathenv": {
      const envName = typeof node.env === "string" ? node.env : "unknown";
      return mapEnvironment(envName, node.content ?? []);
    }
    default:
  }

  // @ts-expect-error -- reading extra field
  if (node.type !== "macro" && runs[runs.length - 1]?.isSum) {
    const prev = runs.pop();
    return [
      new MathSum({
        children: docxNodes,
        // @ts-expect-error -- reading extra field
        superScript: prev.sup,
        // @ts-expect-error -- reading extra field
        subScript: prev.sub,
      }),
    ];
  }

  return docxNodes;
};

/**
 * Parses a LaTeX mathematical expression string and converts it into grouped DOCX MathRun arrays (paragraphs).
 *
 * @param value - Raw LaTeX string.
 * @returns 2D array of DOCX MathRun nodes grouped into paragraphs.
 */
export const parseLatex = (value: string): MathRun[][] => {
  const latexNodes = parseMath(value);

  const paragraphs: MathRun[][] = [[]];
  let runs: MathRun[] = paragraphs[0];

  for (const node of latexNodes) {
    const res = mapNode(node, runs);
    if (!res) {
      // line break
      runs = [];
      paragraphs.push(runs);
    } else {
      runs.push(...res);
    }
  }
  return paragraphs;
};

export type MathErrorMode = "warn" | "raw" | "throw";

export interface IMathPluginOptions {
  /**
   * Error handling strategy when LaTeX parsing fails or runaway syntax is detected.
   * - "warn": Emits a styled warning text badge: `⚠️ [Math Syntax Error: ...]`
   * - "raw": Emits the raw formula string as monospace code text
   * - "throw": Re-throws the underlying parse error
   * @default "warn"
   */
  errorMode?: MathErrorMode;
  /**
   * Maximum character length allowed for inline equations.
   * Prevents runaway AST nodes when unclosed dollar signs occur.
   * @default 1000
   */
  maxInlineLength?: number;
}

const BLOCK_MARKER_REGEX =
  /\n[ \t]*(?:#{1,6}[ \t]+|---|\*\*\*|___|```|>|[-*+][ \t]+|\d+\.[ \t]+|\|)/;

/**
 * Validates a math string against length constraints and markdown block marker collisions.
 *
 * @param value - Raw equation text to validate.
 * @param isInline - Whether the equation is inline math (`$..$`).
 * @param maxInlineLength - Maximum permitted length for inline math.
 * @returns Error message string if invalid, or `null` if valid.
 */
const validateMathString = (
  value: string,
  isInline: boolean,
  maxInlineLength: number,
): string | null => {
  if (isInline && value.length > maxInlineLength) {
    return `Inline equation length (${value.length}) exceeds maximum allowed (${maxInlineLength})`;
  }
  if (BLOCK_MARKER_REGEX.test(value)) {
    return "Unclosed equation delimiter: content contains structural markdown block markers";
  }
  return null;
};

/**
 * Generates fallback DOCX TextRun nodes when an inline equation fails parsing or validation.
 *
 * @param errorMessage - Description of the syntax/validation error.
 * @param rawValue - Original unparsed formula string.
 * @param options - Math plugin configuration options.
 * @param runProps - Optional run properties from markdown AST.
 * @returns Array of fallback TextRun nodes.
 */
const createMathErrorRuns = (
  errorMessage: string,
  rawValue: string,
  options?: IMathPluginOptions,
  runProps?: IRunOptions,
): TextRun[] => {
  const errorMode = options?.errorMode ?? "warn";
  if (errorMode === "raw") {
    return [
      new TextRun({
        text: `$${rawValue}$`,
        font: "Consolas",
        ...runProps,
      }),
    ];
  }
  return [
    new TextRun({
      text: `⚠️ [Math Error: ${errorMessage}]`,
      color: "C00000",
      italics: true,
      ...runProps,
    }),
  ];
};

/**
 * Generates fallback DOCX Paragraph nodes when a block equation fails parsing or validation.
 *
 * @param errorMessage - Description of the syntax/validation error.
 * @param rawValue - Original unparsed formula string.
 * @param options - Math plugin configuration options.
 * @returns Array of fallback Paragraph nodes.
 */
const createMathErrorParagraphs = (
  errorMessage: string,
  rawValue: string,
  options?: IMathPluginOptions,
): Paragraph[] => {
  const errorMode = options?.errorMode ?? "warn";
  if (errorMode === "raw") {
    return [
      new Paragraph({
        children: [
          new TextRun({
            text: rawValue,
            font: "Consolas",
          }),
        ],
      }),
    ];
  }
  return [
    new Paragraph({
      children: [
        new TextRun({
          text: `⚠️ [Math Syntax Error: ${errorMessage}]`,
          color: "C00000",
          italics: true,
        }),
      ],
    }),
  ];
};

/**
 * Creates the md2docx math plugin for compiling LaTeX math expressions (MDAST `math` and `inlineMath`)
 * to native Microsoft Word OpenXML Math elements (`m:oMath`).
 *
 * @param options - Configuration options for error modes and inline length constraints.
 * @returns Configured md2docx plugin object with inline and block handlers.
 */
export const mathPlugin: (options?: IMathPluginOptions) => IPlugin<{
  type: "" | "math" | "inlineMath";
  value?: string;
}> = (options) => {
  const errorMode = options?.errorMode ?? "warn";
  const maxInlineLength = options?.maxInlineLength ?? 1000;

  return {
    inline: (node, runProps) => {
      if (node.type !== "inlineMath" && node.type !== "math") return [];
      (node as unknown as EmptyNode)._type = node.type;
      node.type = "";
      const rawValue = node.value ?? "";

      const validationError = validateMathString(
        rawValue,
        true,
        maxInlineLength,
      );
      if (validationError) {
        if (errorMode === "throw") {
          throw new Error(`[m2d/math] ${validationError}`);
        }
        return createMathErrorRuns(
          validationError,
          rawValue,
          options,
          runProps as IRunOptions | undefined,
        );
      }

      try {
        const paragraphs = parseLatex(rawValue);
        return [new DOCXMath({ children: paragraphs.flat() })];
      } catch (err) {
        if (errorMode === "throw") {
          throw err;
        }
        const message = err instanceof Error ? err.message : String(err);
        return createMathErrorRuns(
          message,
          rawValue,
          options,
          runProps as IRunOptions | undefined,
        );
      }
    },
    block: (node) => {
      if (node.type !== "math" && node.type !== "inlineMath") return [];
      node.type = "";
      const rawValue = node.value ?? "";

      const validationError = validateMathString(
        rawValue,
        false,
        maxInlineLength,
      );
      if (validationError) {
        if (errorMode === "throw") {
          throw new Error(`[m2d/math] ${validationError}`);
        }
        return createMathErrorParagraphs(validationError, rawValue, options);
      }

      try {
        const paragraphs = parseLatex(rawValue);
        return paragraphs.map(
          (runs) =>
            new Paragraph({
              children: [new DOCXMath({ children: runs })],
            }),
        );
      } catch (err) {
        if (errorMode === "throw") {
          throw err;
        }
        const message = err instanceof Error ? err.message : String(err);
        return createMathErrorParagraphs(message, rawValue, options);
      }
    },
  };
};
