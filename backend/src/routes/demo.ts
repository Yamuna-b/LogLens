import { Router } from "express";
import type { Prisma } from "@prisma/client";
import { IncidentStatus, LogLevel, Severity } from "@prisma/client";
import { prisma } from "../prisma.js";
import { incidentsCreatedTotal, logIngestTotal } from "../metrics.js";

export const demoRouter = Router();

function minutesAgo(mins: number): Date {
  return new Date(Date.now() - mins * 60_000);
}

demoRouter.post("/seed", async (req, res, next) => {
  try {
    const force = Boolean((req.body as { force?: unknown } | undefined)?.force);
    const existingCount = await prisma.logEvent.count();
    if (existingCount > 0 && !force) {
      res.json({
        seeded: false,
        alreadyPopulated: true,
        existingLogs: existingCount,
        message: "Workspace already contains logs. Pass { force: true } to append another sample batch.",
      });
      return;
    }

    const checkoutIncident = await prisma.incident.create({
      data: {
        title: "Stripe gateway 504 timeouts on checkout confirm",
        serviceName: "checkout-service",
        severity: Severity.P1,
        status: IncidentStatus.INVESTIGATING,
        summary:
          "Upstream payment processor latency spiked above 12s in us-east-1, causing checkout retries to exhaust worker pool connections.",
      },
    });
    incidentsCreatedTotal.inc({ severity: "P1" });

    const authIncident = await prisma.incident.create({
      data: {
        title: "JWT clock skew warnings from edge nodes",
        serviceName: "auth-gateway",
        severity: Severity.P2,
        status: IncidentStatus.OPEN,
      },
    });
    incidentsCreatedTotal.inc({ severity: "P2" });

    const billingIncident = await prisma.incident.create({
      data: {
        title: "Invoice webhook retry backoff resolved after queue drain",
        serviceName: "billing-worker",
        severity: Severity.P3,
        status: IncidentStatus.RESOLVED,
        summary: "Cleared dead-letter queue backlog after increasing Redis consumer concurrency.",
      },
    });
    incidentsCreatedTotal.inc({ severity: "P3" });

    const sampleLogs: Array<{
      serviceName: string;
      level: LogLevel;
      message: string;
      timestamp: Date;
      incidentId: string | null;
      context: Prisma.InputJsonValue;
    }> = [
      {
        serviceName: "checkout-service",
        level: LogLevel.ERROR,
        message: "Payment gateway timeout after 12000ms during POST /v2/charges",
        timestamp: minutesAgo(4),
        incidentId: checkoutIncident.id,
        context: { requestId: "req_98f2a1", region: "us-east-1", latencyMs: 12042, attempt: 3 },
      },
      {
        serviceName: "checkout-service",
        level: LogLevel.ERROR,
        message: "Circuit breaker OPEN for upstream payment-provider-primary",
        timestamp: minutesAgo(7),
        incidentId: checkoutIncident.id,
        context: { requestId: "req_98f1c9", failureRate: 0.42, windowSec: 60 },
      },
      {
        serviceName: "checkout-service",
        level: LogLevel.WARN,
        message: "Connection pool saturation at 88% (44/50 active)",
        timestamp: minutesAgo(11),
        incidentId: checkoutIncident.id,
        context: { pool: "pg-checkout-rw", active: 44, max: 50 },
      },
      {
        serviceName: "auth-gateway",
        level: LogLevel.WARN,
        message: "Token nbf claim skewed by +2.4s from edge-pop-bom02",
        timestamp: minutesAgo(18),
        incidentId: authIncident.id,
        context: { requestId: "req_74d09e", pop: "bom02", skewMs: 2410 },
      },
      {
        serviceName: "auth-gateway",
        level: LogLevel.ERROR,
        message: "JWKS cache refresh failed: upstream ETIMEDOUT",
        timestamp: minutesAgo(23),
        incidentId: authIncident.id,
        context: { requestId: "req_74c881", jwksUri: "https://auth.internal/.well-known/jwks.json" },
      },
      {
        serviceName: "inventory-db",
        level: LogLevel.INFO,
        message: "Read replica lag stabilized at 18ms",
        timestamp: minutesAgo(31),
        incidentId: null,
        context: { replica: "inv-ro-02", lagMs: 18 },
      },
      {
        serviceName: "checkout-service",
        level: LogLevel.INFO,
        message: "Order ord_449201 confirmed via fallback processor",
        timestamp: minutesAgo(39),
        incidentId: null,
        context: { requestId: "req_61b20a", orderId: "ord_449201", processor: "secondary" },
      },
      {
        serviceName: "billing-worker",
        level: LogLevel.WARN,
        message: "Webhook delivery retry #2 scheduled for tenant_819",
        timestamp: minutesAgo(54),
        incidentId: billingIncident.id,
        context: { jobId: "job_8812", tenantId: "tenant_819", backoffSec: 30 },
      },
      {
        serviceName: "billing-worker",
        level: LogLevel.INFO,
        message: "Dead-letter queue drained (142 events processed)",
        timestamp: minutesAgo(62),
        incidentId: billingIncident.id,
        context: { queue: "invoice.webhooks.dlq", drained: 142, durationMs: 4310 },
      },
      {
        serviceName: "api-edge",
        level: LogLevel.INFO,
        message: "Health probe succeeded across 4 availability zones",
        timestamp: minutesAgo(75),
        incidentId: null,
        context: { zones: ["az1", "az2", "az3", "az4"], status: 200 },
      },
    ];

    await prisma.logEvent.createMany({ data: sampleLogs });
    for (const item of sampleLogs) {
      logIngestTotal.inc({ level: item.level });
    }

    res.status(201).json({
      seeded: true,
      incidentsCreated: 3,
      logsCreated: sampleLogs.length,
    });
  } catch (e) {
    next(e);
  }
});
