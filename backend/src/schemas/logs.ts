import { z } from "zod";
import type { Prisma } from "@prisma/client";

export const logLevelEnum = z.enum(["INFO", "WARN", "ERROR"]);

export const createLogSchema = z.object({
  serviceName: z.string().min(1).max(256),
  level: logLevelEnum,
  message: z.string().min(1).max(16_000),
  timestamp: z.string().datetime(),
  context: z.record(z.string(), z.unknown()).optional(),
});

export const logsQuerySchema = z.object({
  serviceName: z.string().optional(),
  level: logLevelEnum.optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  search: z.string().max(500).optional(),
  incidentId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const patchLogSchema = z.object({
  incidentId: z.string().nullable(),
});

export type LogsQuery = z.infer<typeof logsQuerySchema>;

export function buildLogWhere(query: LogsQuery): Prisma.LogEventWhereInput {
  const where: Prisma.LogEventWhereInput = {};
  if (query.serviceName) where.serviceName = query.serviceName;
  if (query.level) where.level = query.level;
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
  return where;
}
