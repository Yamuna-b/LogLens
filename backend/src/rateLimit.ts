import type { NextFunction, Request, Response } from "express";
import { rateLimitHitsTotal } from "./metrics.js";
import { getRedis } from "./redis.js";

export type CounterStore = {
  incr(key: string, windowSec: number): Promise<number>;
};

const memory = new Map<string, { count: number; resetAt: number }>();

export const memoryCounterStore: CounterStore = {
  async incr(key, windowSec) {
    const now = Date.now();
    const current = memory.get(key);
    if (!current || current.resetAt <= now) {
      const next = { count: 1, resetAt: now + windowSec * 1000 };
      memory.set(key, next);
      return 1;
    }
    current.count += 1;
    return current.count;
  },
};

export const redisCounterStore: CounterStore = {
  async incr(key, windowSec) {
    const redis = getRedis();
    if (!redis || redis.status !== "ready") {
      return memoryCounterStore.incr(key, windowSec);
    }
    const n = await redis.incr(key);
    if (n === 1) await redis.expire(key, windowSec);
    return n;
  },
};

export function clientKey(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

export type RateLimitOptions = {
  windowSec: number;
  max: number;
  bucket: string;
  store?: CounterStore;
};

export function rateLimit(opts: RateLimitOptions) {
  const store = opts.store ?? redisCounterStore;
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const key = `loglens:rl:${opts.bucket}:${clientKey(req)}`;
      const count = await store.incr(key, opts.windowSec);
      res.setHeader("X-RateLimit-Limit", String(opts.max));
      res.setHeader("X-RateLimit-Remaining", String(Math.max(0, opts.max - count)));
      if (count > opts.max) {
        rateLimitHitsTotal.inc({ bucket: opts.bucket });
        res.setHeader("Retry-After", String(opts.windowSec));
        res.status(429).json({
          error: "Too many requests",
          bucket: opts.bucket,
          retryAfterSec: opts.windowSec,
        });
        return;
      }
      next();
    } catch {
      next();
    }
  };
}

/** Exposed for tests */
export function resetMemoryCounters() {
  memory.clear();
}
