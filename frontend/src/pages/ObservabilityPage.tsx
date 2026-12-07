import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import {
  apiRequest,
  subscribeRateLimit,
  type HealthResponse,
  type RateLimitMeta,
} from "../api";

function sumPrometheusSeries(metricsText: string, metricName: string): number {
  let total = 0;
  const prefix = `${metricName}`;
  for (const line of metricsText.split("\n")) {
    if (!line || line.startsWith("#")) continue;
    if (line.startsWith(`${prefix}{`) || line.startsWith(`${prefix} `)) {
      const parts = line.trim().split(/\s+/);
      const val = Number(parts[parts.length - 1]);
      if (!Number.isNaN(val)) total += val;
    }
  }
  return Math.round(total);
}

export default function ObservabilityPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [metricsText, setMetricsText] = useState<string>("");
  const [filter, setFilter] = useState("loglens_");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rateMeta, setRateMeta] = useState<RateLimitMeta | null>(null);

  useEffect(() => subscribeRateLimit(setRateMeta), []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [h, m] = await Promise.all([
        apiRequest<HealthResponse>("/api/health"),
        apiRequest<string>("/api/metrics", { responseType: "text", headers: { Accept: "text/plain" } }),
      ]);
      setHealth(h);
      setMetricsText(typeof m === "string" ? m : String(m));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load observability data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const parsedCounters = useMemo(
    () => ({
      httpRequests: sumPrometheusSeries(metricsText, "loglens_http_requests_total"),
      logsIngested: sumPrometheusSeries(metricsText, "loglens_log_ingest_total"),
      incidentsCreated: sumPrometheusSeries(metricsText, "loglens_incidents_created_total"),
      rateLimitHits: sumPrometheusSeries(metricsText, "loglens_rate_limit_hits_total"),
    }),
    [metricsText]
  );

  const filteredLines = metricsText
    .split("\n")
    .filter((line) => !filter.trim() || line.toLowerCase().includes(filter.trim().toLowerCase()))
    .join("\n");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            DevOps & SRE
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Health & Prometheus Metrics
          </h1>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Probes
        </button>
      </div>

      {error && (
        <div className="px-4 py-2.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 border-l-[3px] border-l-emerald-600 rounded-md p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            PostgreSQL Probe
          </div>
          <div className="mt-1.5 text-lg font-semibold font-mono uppercase text-slate-900">
            {health?.checks?.db ?? "—"}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono">SELECT 1 via Prisma</div>
        </div>

        <div className="bg-white border border-slate-200 border-l-[3px] border-l-blue-600 rounded-md p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Redis Probe
          </div>
          <div className="mt-1.5 text-lg font-semibold font-mono uppercase text-slate-900">
            {health?.checks?.redis ?? "—"}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono">
            Mode: {health?.rateLimitMode ?? "—"}
          </div>
        </div>

        <div className="bg-white border border-slate-200 border-l-[3px] border-l-slate-700 rounded-md p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            API Uptime
          </div>
          <div className="mt-1.5 text-lg font-semibold font-mono tabular-nums text-slate-900">
            {health?.uptimeSec !== undefined ? `${health.uptimeSec}s` : "—"}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono">GET /api/health</div>
        </div>

        <div className="bg-white border border-slate-200 border-l-[3px] border-l-amber-600 rounded-md p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Rate-Limit Window
          </div>
          <div className="mt-1.5 text-lg font-semibold font-mono tabular-nums text-slate-900">
            {rateMeta ? `${rateMeta.remaining ?? "?"} / ${rateMeta.limit ?? "?"}` : "—"}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono">X-RateLimit-Remaining</div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-md p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            loglens_http_requests_total
          </div>
          <div className="mt-1 text-xl font-mono font-semibold tabular-nums text-slate-900">
            {loading ? "—" : parsedCounters.httpRequests}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-md p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            loglens_log_ingest_total
          </div>
          <div className="mt-1 text-xl font-mono font-semibold tabular-nums text-slate-900">
            {loading ? "—" : parsedCounters.logsIngested}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-md p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            loglens_incidents_created_total
          </div>
          <div className="mt-1 text-xl font-mono font-semibold tabular-nums text-slate-900">
            {loading ? "—" : parsedCounters.incidentsCreated}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-md p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            loglens_rate_limit_hits_total
          </div>
          <div className="mt-1 text-xl font-mono font-semibold tabular-nums text-red-700">
            {loading ? "—" : parsedCounters.rateLimitHits}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-md p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Live Prometheus Exposition (<code className="text-xs font-mono">/metrics</code>)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Scraped by Prometheus every 15s and visualized via{" "}
              <code className="font-mono">observability/grafana/dashboards/loglens.json</code>.
            </p>
          </div>

          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter metric series…"
              className="w-full pl-8 pr-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
            />
          </div>
        </div>

        <pre className="p-3.5 bg-[#0b0f14] text-slate-100 rounded text-[11px] font-mono leading-relaxed overflow-auto max-h-[400px]">
          {loading ? "Loading Prometheus metrics…" : filteredLines || "# No matching metrics"}
        </pre>
      </div>
    </div>
  );
}
