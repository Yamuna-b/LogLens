import { z } from "zod";
import type { Prisma } from "@prisma/client";

export const statusEnum = z.enum(["OPEN", "INVESTIGATING", "RESOLVED"]);
export const severityEnum = z.enum(["P1", "P2", "P3"]);

export const createIncidentSchema = z.object({
  title: z.string().min(1).max(512),
  serviceName: z.string().min(1).max(256),
  severity: severityEnum.optional(),
  status: statusEnum.optional(),
});

export const incidentsQuerySchema = z.object({
  serviceName: z.string().optional(),
  status: statusEnum.optional(),
  severity: severityEnum.optional(),
});

export const patchIncidentSchema = z.object({
  title: z.string().min(1).max(512).optional(),
  status: statusEnum.optional(),
  severity: severityEnum.optional(),
  summary: z.string().max(32_000).nullable().optional(),
  serviceName: z.string().min(1).max(256).optional(),
});

export type IncidentsQuery = z.infer<typeof incidentsQuerySchema>;

export function buildIncidentWhere(query: IncidentsQuery): Prisma.IncidentWhereInput {
  const where: Prisma.IncidentWhereInput = {};
  if (query.serviceName) where.serviceName = query.serviceName;
  if (query.status) where.status = query.status;
  if (query.severity) where.severity = query.severity;
  return where;
}
