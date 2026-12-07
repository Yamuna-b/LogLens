import { describe, expect, it } from "vitest";
import { buildLogWhere, createLogSchema, logsQuerySchema } from "./logs.js";

describe("createLogSchema", () => {
  const valid = {
    serviceName: "checkout",
    level: "ERROR",
    message: "payment timeout",
    timestamp: "2026-03-31T12:00:00.000Z",
  };

  it("accepts a well-formed log event", () => {
    const parsed = createLogSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
  });

  it("rejects an invalid level", () => {
    const parsed = createLogSchema.safeParse({ ...valid, level: "DEBUG" });
    expect(parsed.success).toBe(false);
  });

  it("rejects a missing message", () => {
    const parsed = createLogSchema.safeParse({ ...valid, message: "" });
    expect(parsed.success).toBe(false);
  });

  it("rejects a non-ISO timestamp", () => {
    const parsed = createLogSchema.safeParse({ ...valid, timestamp: "yesterday" });
    expect(parsed.success).toBe(false);
  });
});

describe("logsQuerySchema + buildLogWhere", () => {
  it("defaults page and pageSize", () => {
    const parsed = logsQuerySchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(20);
  });

  it("rejects pageSize over 100", () => {
    const parsed = logsQuerySchema.safeParse({ pageSize: "200" });
    expect(parsed.success).toBe(false);
  });

  it("builds a Prisma where with service, level, search, and time range", () => {
    const query = logsQuerySchema.parse({
      serviceName: "checkout",
      level: "ERROR",
      search: "timeout",
      from: "2026-01-01T00:00:00.000Z",
      to: "2026-12-31T00:00:00.000Z",
    });
    const where = buildLogWhere(query);
    expect(where.serviceName).toBe("checkout");
    expect(where.level).toBe("ERROR");
    expect(where.message).toEqual({ contains: "timeout", mode: "insensitive" });
    expect(where.timestamp).toMatchObject({
      gte: new Date("2026-01-01T00:00:00.000Z"),
      lte: new Date("2026-12-31T00:00:00.000Z"),
    });
  });
});
