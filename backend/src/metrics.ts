import client from "prom-client";

export const register = new client.Registry();

client.collectDefaultMetrics({ register, prefix: "loglens_" });

export const httpRequestsTotal = new client.Counter({
  name: "loglens_http_requests_total",
  help: "HTTP requests by method, path, and status",
  labelNames: ["method", "route", "status"] as const,
  registers: [register],
});

export const httpRequestDuration = new client.Histogram({
  name: "loglens_http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status"] as const,
  buckets: [0.005, 0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
  registers: [register],
});

export const logIngestTotal = new client.Counter({
  name: "loglens_log_ingest_total",
  help: "Logs ingested",
  labelNames: ["level"] as const,
  registers: [register],
});

export const incidentsCreatedTotal = new client.Counter({
  name: "loglens_incidents_created_total",
  help: "Incidents created",
  labelNames: ["severity"] as const,
  registers: [register],
});

export const rateLimitHitsTotal = new client.Counter({
  name: "loglens_rate_limit_hits_total",
  help: "Requests rejected by rate limiting",
  labelNames: ["bucket"] as const,
  registers: [register],
});
