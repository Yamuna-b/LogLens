import express from "express";
import cors from "cors";
import { logsRouter } from "./routes/logs.js";
import { incidentsRouter } from "./routes/incidents.js";
import { demoRouter } from "./routes/demo.js";
import { authRouter } from "./routes/auth.js";
import { prisma } from "./prisma.js";
import { getRedis, pingRedis } from "./redis.js";
import { register, httpRequestsTotal, httpRequestDuration } from "./metrics.js";
import { log } from "./logger.js";
import { rateLimit } from "./rateLimit.js";

export function parseAllowedOrigins(raw?: string): string[] | true {
  if (!raw?.trim()) return true;
  const list = raw
    .split(",")
    .map((s) => s.trim().replace(/^["']|["']$/g, "").replace(/\/+$/, ""))
    .filter(Boolean);
  return list.length > 0 ? list : true;
}

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);

  app.use(
    cors({
      origin: parseAllowedOrigins(process.env.FRONTEND_ORIGIN),
      credentials: true,
      exposedHeaders: ["X-RateLimit-Limit", "X-RateLimit-Remaining", "Retry-After"],
    })
  );
  app.use(express.json({ limit: "512kb" }));

  app.use((req, res, next) => {
    const start = process.hrtime.bigint();
    res.on("finish", () => {
      const elapsed = Number(process.hrtime.bigint() - start) / 1e9;
      const route = req.route?.path ? `${req.baseUrl}${req.route.path}` : req.path;
      const status = String(res.statusCode);
      httpRequestsTotal.inc({ method: req.method, route, status });
      httpRequestDuration.observe({ method: req.method, route, status }, elapsed);
      log.info("http_request", {
        method: req.method,
        path: req.originalUrl.split("?")[0],
        status: res.statusCode,
        ms: Math.round(elapsed * 1000),
      });
    });
    next();
  });

  app.get("/api/health", async (_req, res) => {
    let db: "up" | "down" = "down";
    try {
      await prisma.$queryRaw`SELECT 1`;
      db = "up";
    } catch {
      db = "down";
    }
    const redis = await pingRedis();
    const ok = db === "up" && redis !== "down";
    res.status(ok ? 200 : 503).json({
      ok,
      service: "loglens",
      uptimeSec: Math.round(process.uptime()),
      rateLimitMode: getRedis()?.status === "ready" ? "redis" : "memory",
      timestamp: new Date().toISOString(),
      checks: { db, redis },
    });
  });

  app.get("/api/stats", async (_req, res, next) => {
    try {
      const [totalLogs, logsByLevel, incidentsByStatus, services, recentIncidents] = await Promise.all([
        prisma.logEvent.count(),
        prisma.logEvent.groupBy({ by: ["level"], _count: { _all: true } }),
        prisma.incident.groupBy({ by: ["status"], _count: { _all: true } }),
        prisma.logEvent.findMany({
          distinct: ["serviceName"],
          select: { serviceName: true },
          orderBy: { serviceName: "asc" },
          take: 25,
        }),
        prisma.incident.findMany({
          orderBy: { updatedAt: "desc" },
          take: 5,
          include: { _count: { select: { logs: true } } },
        }),
      ]);

      const levels = { INFO: 0, WARN: 0, ERROR: 0 };
      for (const row of logsByLevel) {
        levels[row.level] = row._count._all;
      }

      const incidentStatus = { OPEN: 0, INVESTIGATING: 0, RESOLVED: 0 };
      for (const row of incidentsByStatus) {
        incidentStatus[row.status] = row._count._all;
      }

      res.json({
        totalLogs,
        levels,
        incidentStatus,
        services: services.map((s) => s.serviceName),
        recentIncidents,
      });
    } catch (e) {
      next(e);
    }
  });

  app.get("/metrics", async (_req, res) => {
    res.setHeader("Content-Type", register.contentType);
    res.end(await register.metrics());
  });

  app.get("/api/metrics", async (_req, res) => {
    res.setHeader("Content-Type", register.contentType);
    res.end(await register.metrics());
  });

  const apiWindow = Number(process.env.RATE_LIMIT_API_WINDOW_SEC) || 60;
  const apiMax = Number(process.env.RATE_LIMIT_API_MAX) || 300;
  app.use("/api", rateLimit({ windowSec: apiWindow, max: apiMax, bucket: "api" }));

  app.use("/api/auth", authRouter);
  app.use("/api/logs", logsRouter);
  app.use("/api/incidents", incidentsRouter);
  app.use("/api/demo", demoRouter);

  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    log.error("unhandled", { msg: err.message });
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
