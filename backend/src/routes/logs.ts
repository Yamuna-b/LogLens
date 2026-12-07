import { Router } from "express";
import type { Prisma } from "@prisma/client";
import { LogLevel } from "@prisma/client";
import { prisma } from "../prisma.js";
import { logIngestTotal } from "../metrics.js";
import { rateLimit } from "../rateLimit.js";
import { buildLogWhere, createLogSchema, logsQuerySchema, patchLogSchema } from "../schemas/logs.js";

export const logsRouter = Router();

const ingestWindow = Number(process.env.RATE_LIMIT_INGEST_WINDOW_SEC) || 60;
const ingestMax = Number(process.env.RATE_LIMIT_INGEST_MAX) || 60;

logsRouter.post(
  "/",
  rateLimit({ windowSec: ingestWindow, max: ingestMax, bucket: "ingest" }),
  async (req, res, next) => {
    try {
      const requiredKey = process.env.LOGLENS_INGEST_API_KEY;
      if (requiredKey && req.header("x-api-key") !== requiredKey) {
        res.status(401).json({ error: "Missing or invalid API key" });
        return;
      }

      const parsed = createLogSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.flatten() });
        return;
      }
      const { serviceName, level, message, timestamp, context } = parsed.data;
      const log = await prisma.logEvent.create({
        data: {
          serviceName,
          level: level as LogLevel,
          message,
          timestamp: new Date(timestamp),
          context: (context ?? {}) as Prisma.InputJsonValue,
        },
      });
      logIngestTotal.inc({ level });
      res.status(201).json(log);
    } catch (e) {
      next(e);
    }
  }
);

logsRouter.get("/", async (req, res, next) => {
  try {
    const parsed = logsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const query = parsed.data;
    const where = buildLogWhere(query);
    const skip = (query.page - 1) * query.pageSize;

    const [total, data] = await Promise.all([
      prisma.logEvent.count({ where }),
      prisma.logEvent.findMany({
        where,
        orderBy: { timestamp: "desc" },
        skip,
        take: query.pageSize,
        include: {
          incident: {
            select: { id: true, title: true, severity: true, status: true },
          },
        },
      }),
    ]);

    res.json({
      data,
      total,
      page: query.page,
      pageSize: query.pageSize,
    });
  } catch (e) {
    next(e);
  }
});

logsRouter.patch("/:id", async (req, res, next) => {
  try {
    const id = req.params.id;
    const parsed = patchLogSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    if (parsed.data.incidentId) {
      const incident = await prisma.incident.findUnique({
        where: { id: parsed.data.incidentId },
      });
      if (!incident) {
        res.status(404).json({ error: "Incident not found" });
        return;
      }
    }

    try {
      const log = await prisma.logEvent.update({
        where: { id },
        data: { incidentId: parsed.data.incidentId },
      });
      res.json(log);
    } catch {
      res.status(404).json({ error: "Log not found" });
    }
  } catch (e) {
    next(e);
  }
});
