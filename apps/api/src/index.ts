import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { codePlugin } from "@m2d/code";
import { codeLowlightPlugin } from "@m2d/code-lowlight";
import { createCodeShikiPlugin } from "@m2d/code-shiki";
import {
  type Mdast2DocxNodePluginProps,
  remarkDocx as remarkDocxNode,
} from "@m2d/remark-docx-node";
import { remarkSection } from "@m2d/remark-section";
import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Root } from "mdast";
import { toDocx } from "mdast2docx";
import {
  emojiPlugin,
  frontmatterPlugin,
  listPlugin,
  mathPlugin,
  tablePlugin,
} from "mdast2docx/plugins";
import {
  mermaidNodePlugin,
  nodeHtmlPlugin,
  nodeImagePlugin,
} from "mdast2docx/plugins/node";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { buildDocxHeaderFooterSectionProps } from "../../web/src/components/docx-demo/header-footer";
import type { HeaderFooterMode } from "../../web/src/components/docx-demo/types";
import {
  checkGitHubSponsor,
  createOAuthState,
  exchangeCodeForGitHubUser,
  loadGitHubAuthConfig,
  signAuthToken,
  verifyAuthToken,
  verifyOAuthState,
} from "./github-auth";
import {
  checkRateLimit,
  loadRateLimitConfig,
  QueueFullError,
  RenderQueue,
  resolveSponsorId,
} from "./rate-limit";

const DEFAULT_ORIGINS = [
  "https://md2docx.js.org",
  "https://md2docx.mayankchaudhari.com",
  "http://localhost:3000",
  "http://localhost:3001",
];

const renderQueue = new RenderQueue();

interface DocxRequestBody {
  markdown?: string;
  target?: string;
  codeEngine?: string;
  plugins?: Record<string, boolean>;
  coverPage?: boolean;
  infoBox?: boolean;
  headerFooterMode?: HeaderFooterMode;
  headerMarkdown?: string;
  footerMarkdown?: string;
  headerAstJson?: string;
  footerAstJson?: string;
}

const docxProcessor = unified()
  .use(remarkFrontmatter)
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkSection);

interface LayoutOptions {
  coverPage?: boolean;
  infoBox?: boolean;
}

let cachedServerShiki: ReturnType<typeof createCodeShikiPlugin> | null = null;

/**
 * Retrieves or initializes the shared server-side Shiki highlighter plugin singleton.
 */
const getServerShikiPlugin = () => {
  if (!cachedServerShiki) {
    cachedServerShiki = createCodeShikiPlugin({
      langs: [
        "javascript",
        "typescript",
        "python",
        "json",
        "html",
        "css",
        "sql",
        "sh",
        "diff",
        "markdown",
      ],
      themes: ["github-light", "github-dark", "monokai"],
    });
  }
  return cachedServerShiki;
};

/**
 * Resolves the server-side code highlighting plugin based on the selected syntax engine.
 */
const resolveServerCodePlugin = async (codeEngine = "code") => {
  if (codeEngine === "lowlight") {
    return codeLowlightPlugin();
  }
  if (codeEngine === "shiki") {
    return await getServerShikiPlugin();
  }
  return codePlugin();
};

/**
 * Constructs the server-side plugin array based on enabled flags, layout options, and code engine.
 */
const getServerPlugins = async (
  enabled?: Record<string, boolean>,
  layoutOptions?: LayoutOptions,
  codeEngine = "code",
) => {
  const plugins = [];
  if (enabled?.frontmatter !== false) {
    plugins.push(
      frontmatterPlugin({
        coverPage: layoutOptions?.coverPage,
        infoBox: layoutOptions?.infoBox,
      }),
    );
  }
  if (enabled?.code !== false) {
    plugins.push(await resolveServerCodePlugin(codeEngine));
  }
  if (enabled?.html !== false) plugins.push(nodeHtmlPlugin());
  if (enabled?.list !== false) plugins.push(listPlugin());
  if (enabled?.table !== false) plugins.push(tablePlugin());
  if (enabled?.math === true || enabled?.math !== false) {
    plugins.push(mathPlugin());
  }
  if (enabled?.mermaid !== false) plugins.push(mermaidNodePlugin());
  if (enabled?.image !== false) plugins.push(nodeImagePlugin());
  if (enabled?.emoji !== false) plugins.push(emojiPlugin());
  return plugins;
};

/**
 * Renders Markdown AST to DOCX and returns a binary response with profiling headers.
 */
const generateDocxResponse = async (
  markdown: string,
  filename: string,
  fileProps: NonNullable<Parameters<typeof toDocx>[1]>["docxProps"] = {},
  pluginsConfig?: Record<string, boolean>,
  layoutOptions?: LayoutOptions,
  target = "md2docx",
  codeEngine = "code",
  sectionProps?: Record<string, unknown>,
  isSponsor = false,
): Promise<Response> => {
  const config = loadRateLimitConfig();
  const { result, queueWaitMs } = await renderQueue.enqueue(
    isSponsor,
    config.maxConcurrentRenders,
    config.maxQueueSize,
    async () => {
      const start = performance.now();
      let buffer: unknown;

      if (target === "md2docx" || target === "remark-docx") {
        const pluginProps: Mdast2DocxNodePluginProps = {};
        if (pluginsConfig?.frontmatter === false) {
          pluginProps.frontmatter = false;
        } else if (
          layoutOptions?.coverPage ||
          layoutOptions?.infoBox !== undefined
        ) {
          pluginProps.frontmatter = {
            coverPage: layoutOptions?.coverPage,
            infoBox: layoutOptions?.infoBox,
          };
        }

        // biome-ignore lint/suspicious/noExplicitAny: generic AST plugin compatibility
        let customPlugins: Array<any> | undefined;
        if (pluginsConfig?.code === false) {
          pluginProps.code = false;
        } else if (codeEngine !== "code") {
          pluginProps.code = false;
          const activeCodePlugin = await resolveServerCodePlugin(codeEngine);
          customPlugins = [activeCodePlugin];
        }

        if (pluginsConfig?.html === false) pluginProps.html = false;
        if (pluginsConfig?.list === false) pluginProps.list = false;
        if (pluginsConfig?.table === false) pluginProps.table = false;
        if (pluginsConfig?.math === false) pluginProps.math = false;
        if (pluginsConfig?.mermaid === false) pluginProps.mermaid = false;
        if (pluginsConfig?.image === false) pluginProps.image = false;
        if (pluginsConfig?.emoji === false) pluginProps.emoji = false;

        if (customPlugins) {
          pluginProps.plugins = customPlugins;
        }

        const processor = unified()
          .use(remarkParse)
          .use(remarkGfm)
          .use(remarkMath)
          .use(remarkFrontmatter)
          .use(remarkSection)
          .use(
            remarkDocxNode,
            "arraybuffer",
            fileProps,
            // biome-ignore lint/suspicious/noExplicitAny: sectionProps header/footer compatibility
            sectionProps as any,
            pluginProps,
          );

        const res = await processor.process(markdown);
        buffer = await res.result;
      } else {
        const mdast = docxProcessor.runSync(
          docxProcessor.parse(markdown),
        ) as Root;
        buffer = await toDocx(mdast, {
          docxProps: fileProps,
          // biome-ignore lint/suspicious/noExplicitAny: sectionProps header/footer compatibility
          sectionProps: sectionProps as any,
          plugins: (await getServerPlugins(
            pluginsConfig,
            layoutOptions,
            codeEngine,
            // biome-ignore lint/suspicious/noExplicitAny: generic AST plugin compatibility
          )) as any,
          outputType: "arraybuffer",
        });
      }

      return {
        buffer: buffer as ArrayBuffer,
        renderTimeMs: Math.round(performance.now() - start),
      };
    },
  );

  return new Response(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "X-Render-Time": `${result.renderTimeMs}`,
      "X-Render-Queue-Wait": `${queueWaitMs}`,
      "Server-Timing": `queue;dur=${queueWaitMs}, render;dur=${result.renderTimeMs}`,
    },
  });
};

type AppEnv = {
  Variables: {
    sponsorId: string | null;
  };
};

const app = new Hono<AppEnv>();

const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((s) => s.trim())
  : DEFAULT_ORIGINS;

app.use(
  "/api/*",
  cors({
    origin: allowedOrigins,
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    exposeHeaders: [
      "X-Render-Time",
      "X-Render-Queue-Wait",
      "Server-Timing",
      "Content-Disposition",
      "X-RateLimit-Limit",
      "X-RateLimit-Remaining",
      "X-RateLimit-Reset",
      "Retry-After",
    ],
  }),
);

app.use("/api/*", async (c, next) => {
  if (c.req.path === "/api/health" || c.req.path.startsWith("/api/auth/")) {
    c.set("sponsorId", null);
    return next();
  }

  const config = loadRateLimitConfig();
  const ghConfig = loadGitHubAuthConfig();
  const sponsorId = resolveSponsorId(
    c.req.header("authorization"),
    config,
    ghConfig.authSecret,
  );
  c.set("sponsorId", sponsorId);

  const ip =
    c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ||
    c.req.header("x-real-ip") ||
    "unknown";

  const rl = checkRateLimit(ip, sponsorId, config);
  c.header("X-RateLimit-Limit", String(rl.limit));
  c.header("X-RateLimit-Remaining", String(rl.remaining));
  c.header("X-RateLimit-Reset", String(Math.ceil(rl.resetAt / 1000)));

  if (!rl.allowed) {
    c.header("Retry-After", String(rl.retryAfterSec));
    const isGlobal =
      rl.scope === "global-anon" || rl.scope === "global-sponsor";
    return c.json(
      {
        error: isGlobal
          ? "Server is experiencing high traffic. Please retry shortly or use browser Blob mode."
          : "Rate limit exceeded. Try again in a minute or use browser Blob mode.",
        scope: rl.scope,
      },
      429,
    );
  }

  return next();
});

app.get("/api/health", (c) =>
  c.json({ status: "ok", service: "@app/api", engine: "md2docx" }),
);

/**
 * Initiates GitHub OAuth login and redirects to GitHub's authorize page.
 */
app.get("/api/auth/github", (c) => {
  const ghConfig = loadGitHubAuthConfig();
  if (!ghConfig.clientId || !ghConfig.authSecret) {
    return c.json({ error: "GitHub OAuth is not configured" }, 503);
  }
  const returnTo = c.req.query("returnTo");
  const safeReturnTo =
    returnTo?.startsWith("/") && !returnTo.startsWith("//")
      ? returnTo
      : undefined;
  const state = createOAuthState(ghConfig.authSecret, safeReturnTo);
  const url = new URL(c.req.url);
  const callbackUrl = `${url.origin}/api/auth/github/callback`;
  const authorizeUrl = new URL("https://github.com/login/oauth/authorize");
  authorizeUrl.searchParams.set("client_id", ghConfig.clientId);
  authorizeUrl.searchParams.set("redirect_uri", callbackUrl);
  authorizeUrl.searchParams.set("scope", "read:user");
  authorizeUrl.searchParams.set("state", state);
  return c.redirect(authorizeUrl.toString(), 302);
});

/**
 * Handles GitHub OAuth callback, checks GitHub Sponsors status, and redirects to frontend with a signed token.
 */
app.get("/api/auth/github/callback", async (c) => {
  const ghConfig = loadGitHubAuthConfig();
  if (!ghConfig.clientId || !ghConfig.clientSecret || !ghConfig.authSecret) {
    return c.json({ error: "GitHub OAuth is not configured" }, 503);
  }

  const code = c.req.query("code");
  const state = c.req.query("state");
  const stateCheck = verifyOAuthState(state, ghConfig.authSecret);
  if (!code || !stateCheck.valid) {
    return c.json({ error: "Invalid or expired OAuth state" }, 400);
  }

  try {
    const user = await exchangeCodeForGitHubUser(code, ghConfig);
    const isSponsor = await checkGitHubSponsor(user.login, ghConfig);
    const exp = Math.floor(Date.now() / 1000) + ghConfig.tokenTtlSec;
    const token = signAuthToken(
      {
        sub: user.login,
        avatarUrl: user.avatarUrl,
        sponsor: isSponsor,
        exp,
      },
      ghConfig.authSecret,
    );

    const targetPath = stateCheck.redirectTo || "/";
    const redirectUrl = `${ghConfig.frontendUrl}${targetPath}#auth_token=${encodeURIComponent(token)}`;
    return c.redirect(redirectUrl, 302);
  } catch (error) {
    console.error("GitHub OAuth callback error:", error);
    return c.redirect(
      `${ghConfig.frontendUrl}/#auth_error=${encodeURIComponent("github_auth_failed")}`,
      302,
    );
  }
});

/**
 * Verifies the current Bearer token and returns the authenticated GitHub user and sponsor status.
 */
app.get("/api/auth/me", (c) => {
  const ghConfig = loadGitHubAuthConfig();
  const auth = c.req.header("authorization");
  const match = auth ? /^Bearer\s+(.+)$/i.exec(auth.trim()) : null;
  const token = match?.[1]?.trim();

  if (token && ghConfig.authSecret) {
    const payload = verifyAuthToken(token, ghConfig.authSecret);
    if (payload) {
      return c.json({
        authenticated: true,
        login: payload.sub,
        avatarUrl: payload.avatarUrl,
        isSponsor: payload.sponsor,
        expiresAt: payload.exp,
      });
    }
  }

  return c.json({
    authenticated: false,
    isSponsor: false,
  });
});

app.get("/api/docx", async (c) => {
  try {
    const cwd = process.cwd();
    const samplePath = [
      path.resolve(cwd, "../../sample.md"),
      path.resolve(cwd, "sample.md"),
    ].find((p) => existsSync(p));
    if (!samplePath) {
      return c.json({ error: "sample.md not found" }, 404);
    }
    const md = readFileSync(samplePath, "utf-8");
    const isSponsor = Boolean(c.get("sponsorId"));
    return await generateDocxResponse(
      md,
      "sample.docx",
      { title: "Markdown Syntax Showcase" },
      undefined,
      undefined,
      "md2docx",
      "code",
      undefined,
      isSponsor,
    );
  } catch (error) {
    if (error instanceof QueueFullError) {
      c.header("Retry-After", "5");
      return c.json({ error: error.message }, 503);
    }
    console.error("Error generating DOCX:", error);
    return c.json({ error: "Failed to generate DOCX document" }, 500);
  }
});

app.post("/api/docx", async (c) => {
  try {
    const body = await c.req.json<DocxRequestBody>();
    const md = body?.markdown || "# Empty Document";

    const config = loadRateLimitConfig();
    const isSponsor = Boolean(c.get("sponsorId"));
    const maxBytes = isSponsor ? config.maxSponsorBytes : config.maxAnonBytes;
    const payloadBytes = Buffer.byteLength(md, "utf8");
    if (payloadBytes > maxBytes) {
      return c.json(
        {
          error: `Payload exceeds ${Math.round(maxBytes / 1024)}KB limit for ${isSponsor ? "sponsor" : "anonymous"} server requests.`,
        },
        413,
      );
    }

    const target = body?.target || "md2docx";
    const codeEngine = body?.codeEngine || "code";
    const plugins = body?.plugins;
    const coverPage = body?.coverPage;
    const infoBox = body?.infoBox;
    const headerFooterMode = body?.headerFooterMode ?? "frontmatter";
    const resolvedMode =
      headerFooterMode === "markdown" && target === "mdast2docx"
        ? "docx"
        : headerFooterMode;
    const sectionProps = buildDocxHeaderFooterSectionProps({
      mode: resolvedMode,
      headerMarkdown: body?.headerMarkdown,
      footerMarkdown: body?.footerMarkdown,
      headerAstJson: body?.headerAstJson,
      footerAstJson: body?.footerAstJson,
    });
    return await generateDocxResponse(
      md,
      "document.docx",
      {},
      plugins,
      {
        coverPage,
        infoBox,
      },
      target,
      codeEngine,
      sectionProps,
      isSponsor,
    );
  } catch (error) {
    if (error instanceof QueueFullError) {
      c.header("Retry-After", "5");
      return c.json({ error: error.message }, 503);
    }
    console.error("Error generating DOCX from body:", error);
    return c.json({ error: "Failed to generate DOCX document" }, 500);
  }
});

export default app;
