import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../prisma.js";
import { LogLevel } from "@prisma/client";

export const logsRouter = Router();

const logLevelEnum = z.enum(["INFO", "WARN", "ERROR"]);

const createLogSchema = z.object({
  serviceName: z.string().min(1).max(256),
  level: logLevelEnum,
  message: z.string().min(1).max(16_000),
  timestamp: z.string().datetime(),
  context: z.record(z.string(), z.unknown()).optional(),
});

logsRouter.post("/", async (req, res, next) => {
  try {
    const requiredKey = process.env.LOGBEACON_INGEST_API_KEY;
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
    res.status(201).json(log);
  } catch (e) {
    next(e);
  }
});

logsRouter.get("/", async (req, res, next) => {
  try {
    const querySchema = z.object({
      serviceName: z.string().optional(),
      level: logLevelEnum.optional(),
      from: z.string().optional(),
      to: z.string().optional(),
      search: z.string().max(500).optional(),
      incidentId: z.string().optional(),
      page: z.coerce.number().int().min(1).default(1),
      pageSize: z.coerce.number().int().min(1).max(100).default(20),
    });
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const query = parsed.data;

    const where: Prisma.LogEventWhereInput = {};
    if (query.serviceName) where.serviceName = query.serviceName;
    if (query.level) where.level = query.level as LogLevel;
    if (query.incidentId) where.incidentId = query.incidentId;
    if (query.from || query.to) {
      where.timestamp = {};
      if (query.from) {
        const d = new Date(query.from);
        if (!Number.isNaN(d.getTime())) where.timestamp.gte = d;
      }
      if (query.to) {
        const d = new Date(query.to);
        if (!Number.isNaN(d.getTime())) where.timestamp.lte = d;
      }
    }
    if (query.search?.trim()) {
      where.message = { contains: query.search.trim(), mode: "insensitive" };
    }

    const skip = (query.page - 1) * query.pageSize;

    const [total, data] = await Promise.all([
      prisma.logEvent.count({ where }),
      prisma.logEvent.findMany({
        where,
        orderBy: { timestamp: "desc" },
        skip,
        take: query.pageSize,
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

const patchLogSchema = z.object({
  incidentId: z.string().nullable(),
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
