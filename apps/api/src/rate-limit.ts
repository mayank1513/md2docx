import { createHash } from "node:crypto";
import { verifyAuthToken } from "./github-auth.js";

/**
 * Rate-limit and quota configuration resolved from environment variables.
 */
export interface RateLimitConfig {
  windowMs: number;
  anonIpMax: number;
  sponsorMax: number;
  globalAnonMax: number;
  globalSponsorMax: number;
  maxAnonBytes: number;
  maxSponsorBytes: number;
  maxConcurrentRenders: number;
  maxQueueSize: number;
  sponsorTokens: Set<string>;
}

interface Bucket {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSec: number;
  scope?: "ip" | "sponsor" | "global-anon" | "global-sponsor";
}

/**
 * Parses a positive integer environment variable with a safe fallback.
 */
const parsePositiveInt = (
  raw: string | undefined,
  fallback: number,
): number => {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

/**
 * Loads rate-limiting, payload quota, concurrency, and sponsor token config from `process.env`.
 */
export const loadRateLimitConfig = (): RateLimitConfig => {
  const tokenSet = new Set<string>();
  const rawList = [
    process.env.API_SPONSOR_TOKEN,
    process.env.API_SPONSOR_TOKENS,
  ]
    .filter(Boolean)
    .join(",");

  for (const token of rawList.split(",")) {
    const trimmed = token.trim();
    if (trimmed) tokenSet.add(trimmed);
  }

  return {
    windowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 60_000),
    anonIpMax: parsePositiveInt(process.env.RATE_LIMIT_ANON_MAX, 15),
    sponsorMax: parsePositiveInt(process.env.RATE_LIMIT_SPONSOR_MAX, 120),
    globalAnonMax: parsePositiveInt(process.env.RATE_LIMIT_GLOBAL_MAX, 100),
    globalSponsorMax: parsePositiveInt(
      process.env.RATE_LIMIT_GLOBAL_SPONSOR_MAX,
      500,
    ),
    maxAnonBytes: parsePositiveInt(process.env.API_MAX_ANON_BYTES, 150 * 1024),
    maxSponsorBytes: parsePositiveInt(
      process.env.API_MAX_SPONSOR_BYTES,
      5 * 1024 * 1024,
    ),
    maxConcurrentRenders: parsePositiveInt(
      process.env.API_MAX_CONCURRENT_RENDERS,
      4,
    ),
    maxQueueSize: parsePositiveInt(process.env.API_MAX_QUEUE_SIZE, 32),
    sponsorTokens: tokenSet,
  };
};

const buckets = new Map<string, Bucket>();
let lastPruneAt = 0;

/**
 * Removes expired rate-limit buckets to prevent unbounded memory growth.
 */
const pruneExpiredBuckets = (now: number, windowMs: number) => {
  if (now - lastPruneAt < windowMs) return;
  lastPruneAt = now;
  for (const [key, bucket] of buckets) {
    if (now > bucket.resetAt) buckets.delete(key);
  }
};

/**
 * Consumes one token from the named fixed-window bucket without exceeding `max`.
 */
const consumeBucket = (
  key: string,
  max: number,
  windowMs: number,
  now: number,
): { allowed: boolean; remaining: number; resetAt: number } => {
  const existing = buckets.get(key);
  if (!existing || now > existing.resetAt) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: Math.max(0, max - 1), resetAt };
  }
  if (existing.count >= max) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }
  existing.count++;
  return {
    allowed: true,
    remaining: Math.max(0, max - existing.count),
    resetAt: existing.resetAt,
  };
};

/**
 * Extracts and validates a sponsor Bearer token from the `Authorization` header.
 * Supports both signed GitHub OAuth session tokens (`sponsor: true`) and static `API_SPONSOR_TOKEN(S)`.
 */
export const resolveSponsorId = (
  authHeader: string | undefined,
  config: RateLimitConfig,
  authSecret?: string,
): string | null => {
  if (!authHeader) return null;
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) return null;
  const token = match[1].trim();

  if (authSecret) {
    const payload = verifyAuthToken(token, authSecret);
    if (payload?.sponsor) {
      return `gh:${payload.sub}`;
    }
  }

  if (config.sponsorTokens.has(token)) {
    return createHash("sha256").update(token).digest("hex").slice(0, 12);
  }
  return null;
};

/**
 * Enforces both per-caller (IP or sponsor) and global rate limits.
 * Sponsors have dedicated, higher per-token and global quotas so anonymous traffic cannot starve them.
 */
export const checkRateLimit = (
  ip: string,
  sponsorId: string | null,
  config: RateLimitConfig,
): RateLimitResult => {
  const now = Date.now();
  pruneExpiredBuckets(now, config.windowMs);

  const callerKey = sponsorId ? `sponsor:${sponsorId}` : `ip:${ip}`;
  const callerLimit = sponsorId ? config.sponsorMax : config.anonIpMax;
  const globalKey = sponsorId ? "global:sponsor" : "global:anon";
  const globalLimit = sponsorId
    ? config.globalSponsorMax
    : config.globalAnonMax;

  const globalRes = consumeBucket(globalKey, globalLimit, config.windowMs, now);
  if (!globalRes.allowed) {
    return {
      allowed: false,
      limit: globalLimit,
      remaining: 0,
      resetAt: globalRes.resetAt,
      retryAfterSec: Math.max(1, Math.ceil((globalRes.resetAt - now) / 1000)),
      scope: sponsorId ? "global-sponsor" : "global-anon",
    };
  }

  const callerRes = consumeBucket(callerKey, callerLimit, config.windowMs, now);
  if (!callerRes.allowed) {
    return {
      allowed: false,
      limit: callerLimit,
      remaining: 0,
      resetAt: callerRes.resetAt,
      retryAfterSec: Math.max(1, Math.ceil((callerRes.resetAt - now) / 1000)),
      scope: sponsorId ? "sponsor" : "ip",
    };
  }

  return {
    allowed: true,
    limit: callerLimit,
    remaining: callerRes.remaining,
    resetAt: callerRes.resetAt,
    retryAfterSec: 0,
  };
};

interface QueueEntry {
  priority: number;
  enqueuedAt: number;
  run: () => void;
}

/**
 * Priority concurrency queue for CPU-intensive DOCX rendering.
 * Sponsor requests (`priority = 1`) are dequeued ahead of anonymous requests (`priority = 0`).
 */
export class RenderQueue {
  private active = 0;
  private readonly waiting: QueueEntry[] = [];

  /**
   * Executes `task` respecting concurrency limits and sponsor priority.
   * Rejects immediately with `QueueFullError` if the queue is at capacity.
   */
  async enqueue<T>(
    isSponsor: boolean,
    maxConcurrent: number,
    maxQueueSize: number,
    task: () => Promise<T>,
  ): Promise<{ result: T; queueWaitMs: number }> {
    const start = performance.now();

    if (this.active >= maxConcurrent) {
      // Sponsors may use a small extra buffer above maxQueueSize so anonymous traffic cannot block them
      const effectiveMaxQueue = isSponsor
        ? maxQueueSize + Math.max(4, Math.ceil(maxQueueSize * 0.25))
        : maxQueueSize;

      if (this.waiting.length >= effectiveMaxQueue) {
        throw new QueueFullError();
      }

      const priority = isSponsor ? 1 : 0;
      await new Promise<void>((resolve) => {
        const entry: QueueEntry = {
          priority,
          enqueuedAt: start,
          run: resolve,
        };
        if (priority > 0) {
          const insertIdx = this.waiting.findIndex(
            (item) => item.priority < priority,
          );
          if (insertIdx === -1) {
            this.waiting.push(entry);
          } else {
            this.waiting.splice(insertIdx, 0, entry);
          }
        } else {
          this.waiting.push(entry);
        }
      });
    }

    const queueWaitMs = Math.round(performance.now() - start);
    this.active++;
    try {
      const result = await task();
      return { result, queueWaitMs };
    } finally {
      this.active--;
      const next = this.waiting.shift();
      next?.run();
    }
  }
}

/**
 * Error thrown when the render queue is saturated.
 */
export class QueueFullError extends Error {
  constructor() {
    super("Render queue is currently full. Please retry shortly.");
    this.name = "QueueFullError";
  }
}
