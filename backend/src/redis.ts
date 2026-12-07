import { Redis } from "ioredis";
import { log } from "./logger.js";

let client: Redis | null = null;

export function getRedis(): Redis | null {
  const url = process.env.REDIS_URL?.trim();
  if (!url) return null;
  if (client) return client;

  client = new Redis(url, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    lazyConnect: true,
  });

  client.on("error", (err) => {
    log.warn("redis_error", { msg: err.message });
  });

  return client;
}

export async function connectRedis(): Promise<void> {
  const redis = getRedis();
  if (!redis) {
    log.warn("redis_disabled", { reason: "REDIS_URL not set; using in-memory rate limits" });
    return;
  }
  try {
    if (redis.status === "wait") await redis.connect();
    await redis.ping();
    log.info("redis_connected");
  } catch (err) {
    log.error("redis_connect_failed", {
      msg: err instanceof Error ? err.message : "unknown",
    });
  }
}

export async function pingRedis(): Promise<"up" | "down" | "skipped"> {
  const redis = getRedis();
  if (!redis) return "skipped";
  try {
    if (redis.status === "wait") await redis.connect();
    const pong = await redis.ping();
    return pong === "PONG" ? "up" : "down";
  } catch {
    return "down";
  }
}
