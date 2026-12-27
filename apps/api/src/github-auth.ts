import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export interface GitHubAuthConfig {
  clientId?: string;
  clientSecret?: string;
  sponsorsToken?: string;
  maintainers: string[];
  authSecret?: string;
  frontendUrl: string;
  tokenTtlSec: number;
  sponsorCacheTtlMs: number;
}

export interface AuthTokenPayload {
  sub: string;
  avatarUrl?: string;
  sponsor: boolean;
  exp: number;
}

const sponsorCache = new Map<string, { sponsor: boolean; expiresAt: number }>();

/**
 * Loads GitHub OAuth and GitHub Sponsors verification settings from environment variables.
 */
export const loadGitHubAuthConfig = (): GitHubAuthConfig => {
  const maintainersRaw =
    process.env.GITHUB_SPONSOR_MAINTAINERS ||
    process.env.GITHUB_SPONSOR_OWNER ||
    "mayank1513,md2docx";

  return {
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    sponsorsToken: process.env.GITHUB_SPONSORS_TOKEN,
    maintainers: maintainersRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    authSecret: process.env.API_AUTH_SECRET,
    frontendUrl: (process.env.FRONTEND_URL || "https://md2docx.js.org").replace(
      /\/$/,
      "",
    ),
    tokenTtlSec: Number.parseInt(process.env.API_AUTH_TTL_SEC || "86400", 10),
    sponsorCacheTtlMs: Number.parseInt(
      process.env.GITHUB_SPONSORS_CACHE_TTL_MS || "600000",
      10,
    ),
  };
};

const base64UrlEncode = (input: string | Buffer): string =>
  Buffer.from(input).toString("base64url");

const signHmac = (data: string, secret: string): string =>
  createHmac("sha256", secret).update(data).digest("base64url");

/**
 * Signs a compact HMAC-SHA256 bearer token containing the GitHub login and sponsor status.
 */
export const signAuthToken = (
  payload: AuthTokenPayload,
  secret: string,
): string => {
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const sig = signHmac(encoded, secret);
  return `${encoded}.${sig}`;
};

/**
 * Verifies an HMAC-SHA256 bearer token and returns its payload if valid and unexpired.
 */
export const verifyAuthToken = (
  token: string,
  secret: string,
): AuthTokenPayload | null => {
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expected = signHmac(encoded, secret);

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as AuthTokenPayload;
    if (!parsed?.sub || typeof parsed.exp !== "number") return null;
    if (Date.now() / 1000 > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
};

/**
 * Creates a signed short-lived OAuth CSRF `state` token.
 */
export const createOAuthState = (
  secret: string,
  redirectTo?: string,
): string => {
  const payload = {
    nonce: randomBytes(12).toString("hex"),
    exp: Math.floor(Date.now() / 1000) + 600,
    ...(redirectTo ? { redirectTo } : {}),
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  return `${encoded}.${signHmac(encoded, secret)}`;
};

/**
 * Verifies a signed OAuth `state` token and returns the optional safe redirect path.
 */
export const verifyOAuthState = (
  state: string | undefined,
  secret: string,
): { valid: boolean; redirectTo?: string } => {
  if (!state) return { valid: false };
  const dotIdx = state.indexOf(".");
  if (dotIdx <= 0) return { valid: false };
  const encoded = state.slice(0, dotIdx);
  const sig = state.slice(dotIdx + 1);
  const expected = signHmac(encoded, secret);

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as { exp?: number; redirectTo?: string };
    if (!parsed?.exp || Date.now() / 1000 > parsed.exp) {
      return { valid: false };
    }
    return { valid: true, redirectTo: parsed.redirectTo };
  } catch {
    return { valid: false };
  }
};

/**
 * Exchanges a GitHub OAuth authorization `code` for the authenticated user's profile.
 */
export const exchangeCodeForGitHubUser = async (
  code: string,
  config: GitHubAuthConfig,
): Promise<{ login: string; avatarUrl?: string }> => {
  if (!config.clientId || !config.clientSecret) {
    throw new Error("GitHub OAuth is not configured on this server.");
  }

  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error(`GitHub OAuth token exchange failed (${tokenRes.status})`);
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };
  if (!tokenData.access_token) {
    throw new Error(
      tokenData.error_description ||
        tokenData.error ||
        "Missing GitHub access_token",
    );
  }

  const userRes = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "md2docx-api",
    },
  });

  if (!userRes.ok) {
    throw new Error(`GitHub user lookup failed (${userRes.status})`);
  }

  const userData = (await userRes.json()) as {
    login?: string;
    avatar_url?: string;
  };
  if (!userData.login) {
    throw new Error("GitHub user response missing login");
  }

  return { login: userData.login, avatarUrl: userData.avatar_url };
};

/**
 * Checks via GitHub GraphQL whether `sponsorLogin` actively sponsors any configured maintainer account/org.
 */
export const checkGitHubSponsor = async (
  sponsorLogin: string,
  config: GitHubAuthConfig,
): Promise<boolean> => {
  if (!config.sponsorsToken || config.maintainers.length === 0) {
    return false;
  }

  const cacheKey = sponsorLogin.toLowerCase();
  const cached = sponsorCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.sponsor;
  }

  const query = `
    query CheckSponsor($maintainer: String!, $sponsor: String!) {
      repositoryOwner(login: $maintainer) {
        ... on Sponsorable {
          isSponsoredBy(accountByLogin: $sponsor)
        }
      }
    }
  `;

  let isSponsor = false;
  for (const maintainer of config.maintainers) {
    if (maintainer.toLowerCase() === cacheKey) {
      isSponsor = true;
      break;
    }
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.sponsorsToken}`,
        "Content-Type": "application/json",
        "User-Agent": "md2docx-api",
      },
      body: JSON.stringify({
        query,
        variables: { maintainer, sponsor: sponsorLogin },
      }),
    });

    if (!res.ok) continue;
    const json = (await res.json()) as {
      data?: { repositoryOwner?: { isSponsoredBy?: boolean } | null };
    };
    if (json.data?.repositoryOwner?.isSponsoredBy === true) {
      isSponsor = true;
      break;
    }
  }

  sponsorCache.set(cacheKey, {
    sponsor: isSponsor,
    expiresAt: Date.now() + config.sponsorCacheTtlMs,
  });
  return isSponsor;
};
