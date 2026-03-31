import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../prisma.js";
import { IncidentStatus, Severity } from "@prisma/client";
import { summarizeLogsWithOpenAI } from "../services/aiService.js";

export const incidentsRouter = Router();

const statusEnum = z.enum(["OPEN", "INVESTIGATING", "RESOLVED"]);
const severityEnum = z.enum(["P1", "P2", "P3"]);

const createIncidentSchema = z.object({
  title: z.string().min(1).max(512),
  serviceName: z.string().min(1).max(256),
  severity: severityEnum.optional(),
  status: statusEnum.optional(),
});

incidentsRouter.post("/", async (req, res, next) => {
  try {
    const parsed = createIncidentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const incident = await prisma.incident.create({
      data: {
        title: parsed.data.title,
        serviceName: parsed.data.serviceName,
        severity: (parsed.data.severity as Severity) ?? "P3",
        status: (parsed.data.status as IncidentStatus) ?? "OPEN",
      },
    });
    res.status(201).json(incident);
  } catch (e) {
    next(e);
  }
});

incidentsRouter.get("/", async (req, res, next) => {
  try {
    const querySchema = z.object({
      serviceName: z.string().optional(),
      status: statusEnum.optional(),
      severity: severityEnum.optional(),
    });
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const query = parsed.data;

    const where: Prisma.IncidentWhereInput = {};
    if (query.serviceName) where.serviceName = query.serviceName;
    if (query.status) where.status = query.status as IncidentStatus;
    if (query.severity) where.severity = query.severity as Severity;

    const data = await prisma.incident.findMany({
      where,
      orderBy: { updatedAt: "desc" },
    });
    res.json({ data });
  } catch (e) {
    next(e);
  }
});

incidentsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = req.params.id;
    const incident = await prisma.incident.findUnique({
      where: { id },
      include: {
        logs: { orderBy: { timestamp: "desc" } },
      },
    });
    if (!incident) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }
    res.json(incident);
  } catch (e) {
    next(e);
  }
});

const patchIncidentSchema = z.object({
  title: z.string().min(1).max(512).optional(),
  status: statusEnum.optional(),
  severity: severityEnum.optional(),
  summary: z.string().max(32_000).nullable().optional(),
  serviceName: z.string().min(1).max(256).optional(),
});

incidentsRouter.patch("/:id", async (req, res, next) => {
  try {
    const id = req.params.id;
    const parsed = patchIncidentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    try {
      const d = parsed.data;
      const data: {
        title?: string;
        status?: IncidentStatus;
        severity?: Severity;
        summary?: string | null;
        serviceName?: string;
      } = {};
      if (d.title !== undefined) data.title = d.title;
      if (d.status !== undefined) data.status = d.status as IncidentStatus;
      if (d.severity !== undefined) data.severity = d.severity as Severity;
      if (d.summary !== undefined) data.summary = d.summary;
      if (d.serviceName !== undefined) data.serviceName = d.serviceName;

      const incident = await prisma.incident.update({
        where: { id },
        data,
      });
      res.json(incident);
    } catch {
      res.status(404).json({ error: "Incident not found" });
    }
  } catch (e) {
    next(e);
  }
});

incidentsRouter.post("/:id/summarize", async (req, res, next) => {
  try {
    const id = req.params.id;
    const incident = await prisma.incident.findUnique({
      where: { id },
      include: { logs: { orderBy: { timestamp: "asc" } } },
    });
    if (!incident) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }
    if (incident.logs.length === 0) {
      res.status(400).json({ error: "No logs linked to this incident" });
      return;
    }

    try {
      const summary = await summarizeLogsWithOpenAI(incident.logs);
      const updated = await prisma.incident.update({
        where: { id },
        data: { summary },
      });
      res.json({ summary: updated.summary, incident: updated });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Summarization failed";
      if (msg.includes("OPENAI_API_KEY")) {
        res.status(503).json({
          error: "AI summarization is not configured. Set OPENAI_API_KEY on the server.",
        });
        return;
      }
      res.status(502).json({ error: msg });
    }
  } catch (e) {
    next(e);
  }
});
