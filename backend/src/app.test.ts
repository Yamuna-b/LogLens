import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

const mockPrisma = {
  $queryRaw: vi.fn(),
  logEvent: {
    create: vi.fn(),
    createMany: vi.fn(),
    count: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
    groupBy: vi.fn(),
  },
  incident: {
    create: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    groupBy: vi.fn(),
  },
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
};

vi.mock("./prisma.js", () => ({
  prisma: mockPrisma,
}));

vi.mock("./redis.js", () => ({
  getRedis: () => null,
  connectRedis: async () => undefined,
  pingRedis: async () => "skipped" as const,
}));

const { createApp, parseAllowedOrigins } = await import("./app.js");
const { resetMemoryCounters } = await import("./rateLimit.js");
const { hashPassword } = await import("./auth.js");

let server: Server;
let baseUrl = "";

beforeAll(async () => {
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

beforeEach(() => {
  vi.clearAllMocks();
  resetMemoryCounters();
});

describe("LogLens HTTP API", () => {
  it("GET /api/health reports healthy status when DB responds", async () => {
    mockPrisma.$queryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);
    const res = await fetch(`${baseUrl}/api/health`);
    const body = (await res.json()) as { ok: boolean; service: string; checks: { db: string } };
    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.service).toBe("loglens");
    expect(body.checks.db).toBe("up");
  });

  it("GET /metrics exposes Prometheus counters", async () => {
    const res = await fetch(`${baseUrl}/metrics`);
    const text = await res.text();
    expect(res.status).toBe(200);
    expect(text).toContain("loglens_http_requests_total");
  });

  it("POST /api/logs rejects invalid payloads with 400", async () => {
    const res = await fetch(`${baseUrl}/api/logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serviceName: "", level: "TRACE", message: "" }),
    });
    expect(res.status).toBe(400);
  });

  it("POST /api/logs stores valid events and emits rate-limit headers", async () => {
    const created = {
      id: "log_1",
      serviceName: "checkout-service",
      level: "ERROR",
      message: "Payment timeout",
      timestamp: new Date("2026-03-31T12:00:00.000Z").toISOString(),
      context: { requestId: "req-1" },
      incidentId: null,
      createdAt: new Date().toISOString(),
    };
    mockPrisma.logEvent.create.mockResolvedValueOnce(created);

    const res = await fetch(`${baseUrl}/api/logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceName: "checkout-service",
        level: "ERROR",
        message: "Payment timeout",
        timestamp: "2026-03-31T12:00:00.000Z",
        context: { requestId: "req-1" },
      }),
    });
    expect(res.status).toBe(201);
    expect(res.headers.get("x-ratelimit-limit")).toBeTruthy();
    expect(res.headers.get("x-ratelimit-remaining")).toBeTruthy();
    expect(await res.json()).toMatchObject({ id: "log_1", serviceName: "checkout-service" });
  });

  it("GET /api/logs returns paginated records", async () => {
    mockPrisma.logEvent.count.mockResolvedValueOnce(1);
    mockPrisma.logEvent.findMany.mockResolvedValueOnce([
      { id: "log_1", serviceName: "checkout-service", level: "INFO", message: "ok" },
    ]);
    const res = await fetch(`${baseUrl}/api/logs?serviceName=checkout-service&page=1&pageSize=10`);
    const body = (await res.json()) as { total: number; data: unknown[] };
    expect(res.status).toBe(200);
    expect(body.total).toBe(1);
    expect(body.data).toHaveLength(1);
  });

  it("POST /api/incidents & PATCH /api/incidents/:id support incident lifecycle", async () => {
    mockPrisma.incident.create.mockResolvedValueOnce({
      id: "inc_1",
      title: "Checkout 504s",
      serviceName: "checkout-service",
      severity: "P1",
      status: "OPEN",
    });
    const createRes = await fetch(`${baseUrl}/api/incidents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Checkout 504s", serviceName: "checkout-service", severity: "P1" }),
    });
    expect(createRes.status).toBe(201);

    mockPrisma.incident.update.mockResolvedValueOnce({
      id: "inc_1",
      status: "INVESTIGATING",
    });
    const patchRes = await fetch(`${baseUrl}/api/incidents/inc_1`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "INVESTIGATING" }),
    });
    expect(patchRes.status).toBe(200);
    expect(await patchRes.json()).toMatchObject({ status: "INVESTIGATING" });
  });

  it("GET /api/stats returns aggregated telemetry", async () => {
    mockPrisma.logEvent.count.mockResolvedValueOnce(10);
    mockPrisma.logEvent.groupBy.mockResolvedValueOnce([
      { level: "ERROR", _count: { _all: 3 } },
      { level: "INFO", _count: { _all: 7 } },
    ]);
    mockPrisma.incident.groupBy.mockResolvedValueOnce([{ status: "OPEN", _count: { _all: 2 } }]);
    mockPrisma.logEvent.findMany.mockResolvedValueOnce([{ serviceName: "checkout-service" }]);
    mockPrisma.incident.findMany.mockResolvedValueOnce([]);

    const res = await fetch(`${baseUrl}/api/stats`);
    const body = (await res.json()) as { totalLogs: number; levels: { ERROR: number }; services: string[] };
    expect(res.status).toBe(200);
    expect(body.totalLogs).toBe(10);
    expect(body.levels.ERROR).toBe(3);
    expect(body.services).toEqual(["checkout-service"]);
  });

  it("POST /api/demo/seed populates sample incidents and logs when empty", async () => {
    mockPrisma.logEvent.count.mockResolvedValueOnce(0);
    mockPrisma.incident.create
      .mockResolvedValueOnce({ id: "inc_1" })
      .mockResolvedValueOnce({ id: "inc_2" })
      .mockResolvedValueOnce({ id: "inc_3" });
    mockPrisma.logEvent.createMany.mockResolvedValueOnce({ count: 10 });

    const res = await fetch(`${baseUrl}/api/demo/seed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const body = (await res.json()) as { seeded: boolean; logsCreated: number; incidentsCreated: number };
    expect(res.status).toBe(201);
    expect(body.seeded).toBe(true);
    expect(body.logsCreated).toBe(10);
    expect(body.incidentsCreated).toBe(3);
  });

  it("POST /api/auth/register creates a user and returns a JWT", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    mockPrisma.user.create.mockResolvedValueOnce({
      id: "usr_1",
      name: "Alice SRE",
      email: "alice@loglens.dev",
      passwordHash: "salt:hash",
      role: "ENGINEER",
      createdAt: new Date(),
    });

    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Alice SRE", email: "alice@loglens.dev", password: "secret123" }),
    });
    const body = (await res.json()) as { token: string; user: { email: string; role: string } };
    expect(res.status).toBe(201);
    expect(body.token).toContain(".");
    expect(body.user.email).toBe("alice@loglens.dev");
  });

  it("POST /api/auth/login verifies credentials and rejects invalid passwords", async () => {
    const stored = {
      id: "usr_1",
      name: "Alice SRE",
      email: "alice@loglens.dev",
      passwordHash: hashPassword("secret123"),
      role: "ENGINEER",
      createdAt: new Date(),
    };
    mockPrisma.user.findUnique.mockResolvedValueOnce(stored);

    const okRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "alice@loglens.dev", password: "secret123" }),
    });
    expect(okRes.status).toBe(200);

    mockPrisma.user.findUnique.mockResolvedValueOnce(stored);
    const badRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "alice@loglens.dev", password: "wrong" }),
    });
    expect(badRes.status).toBe(401);
  });

  it("POST /api/auth/guest issues a Guest SRE session and GET /api/auth/me verifies it", async () => {
    const guestUser = {
      id: "usr_guest",
      name: "Guest SRE",
      email: "guest@loglens.dev",
      passwordHash: "x:y",
      role: "GUEST",
      createdAt: new Date(),
    };
    mockPrisma.user.findUnique.mockResolvedValueOnce(guestUser);

    const guestRes = await fetch(`${baseUrl}/api/auth/guest`, { method: "POST" });
    const guestBody = (await guestRes.json()) as { token: string; user: { role: string } };
    expect(guestRes.status).toBe(200);
    expect(guestBody.user.role).toBe("GUEST");

    const unauthMe = await fetch(`${baseUrl}/api/auth/me`);
    expect(unauthMe.status).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(guestUser);
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${guestBody.token}` },
    });
    expect(meRes.status).toBe(200);
    expect(await meRes.json()).toMatchObject({ user: { email: "guest@loglens.dev" } });
  });

  it("parseAllowedOrigins normalizes trailing slashes, quotes, and whitespace", () => {
    expect(parseAllowedOrigins(undefined)).toBe(true);
    expect(parseAllowedOrigins("  ")).toBe(true);
    expect(parseAllowedOrigins(' "https://log-lens-umber.vercel.app/" , https://loglens.vercel.app ')).toEqual([
      "https://log-lens-umber.vercel.app",
      "https://loglens.vercel.app",
    ]);
  });
});
