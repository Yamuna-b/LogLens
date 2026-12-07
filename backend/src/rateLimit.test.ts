import { describe, expect, it, beforeEach } from "vitest";
import { memoryCounterStore, rateLimit, resetMemoryCounters } from "./rateLimit.js";
import type { Request, Response } from "express";

function mockReq(ip = "10.0.0.1"): Request {
  return {
    ip,
    headers: {},
    socket: { remoteAddress: ip },
  } as unknown as Request;
}

function mockRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body: unknown;
  const res = {
    setHeader(k: string, v: string) {
      headers[k] = v;
    },
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(payload: unknown) {
      body = payload;
      return this;
    },
  } as unknown as Response;
  return {
    res,
    headers: () => headers,
    status: () => statusCode,
    body: () => body,
  };
}

describe("memory rate limiter", () => {
  beforeEach(() => resetMemoryCounters());

  it("allows requests under the max", async () => {
    const mw = rateLimit({ windowSec: 60, max: 3, bucket: "test", store: memoryCounterStore });
    const nextCalls: number[] = [];
    const { res } = mockRes();
    await mw(mockReq(), res, () => nextCalls.push(1));
    await mw(mockReq(), res, () => nextCalls.push(1));
    expect(nextCalls).toHaveLength(2);
  });

  it("returns 429 after the max is exceeded", async () => {
    const mw = rateLimit({ windowSec: 60, max: 2, bucket: "test", store: memoryCounterStore });
    const { res, status, body } = mockRes();
    await mw(mockReq(), res, () => undefined);
    await mw(mockReq(), res, () => undefined);
    await mw(mockReq(), res, () => undefined);
    expect(status()).toBe(429);
    expect(body()).toMatchObject({ error: "Too many requests", bucket: "test" });
  });

  it("tracks different clients separately", async () => {
    const mw = rateLimit({ windowSec: 60, max: 1, bucket: "test", store: memoryCounterStore });
    let next = 0;
    const a = mockRes();
    const b = mockRes();
    await mw(mockReq("1.1.1.1"), a.res, () => {
      next += 1;
    });
    await mw(mockReq("2.2.2.2"), b.res, () => {
      next += 1;
    });
    expect(next).toBe(2);
  });
});
