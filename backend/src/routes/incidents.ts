import { Router } from "express";
import { IncidentStatus, Severity } from "@prisma/client";
import { prisma } from "../prisma.js";
import { incidentsCreatedTotal } from "../metrics.js";
import {
  buildIncidentWhere,
  createIncidentSchema,
  incidentsQuerySchema,
  patchIncidentSchema,
} from "../schemas/incidents.js";

export const incidentsRouter = Router();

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
    incidentsCreatedTotal.inc({ severity: incident.severity });
    res.status(201).json(incident);
  } catch (e) {
    next(e);
  }
});

incidentsRouter.get("/", async (req, res, next) => {
  try {
    const parsed = incidentsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const where = buildIncidentWhere(parsed.data);
    const data = await prisma.incident.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { logs: true } } },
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
