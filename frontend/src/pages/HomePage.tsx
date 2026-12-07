import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, Database, Play, RefreshCw, ShieldAlert } from "lucide-react";
import { apiRequest, type HealthResponse, type StatsResponse } from "../api";
import { SeverityBadge, StatusBadge, formatTimestamp } from "../components/Badges";

const CURL_SAMPLE = `curl -X POST http://localhost:3000/api/logs \\
  -H "Content-Type: application/json" \\
  -d '{
    "serviceName": "checkout-service",
    "level": "ERROR",
    "message": "Payment gateway timeout after 12000ms",
    "timestamp": "2026-04-01T10:15:00.000Z",
    "context": { "requestId": "req_demo_01", "region": "us-east-1" }
  }'`;

export default function HomePage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedNote, setSeedNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, h] = await Promise.all([
        apiRequest<StatsResponse>("/api/stats"),
        apiRequest<HealthResponse>("/api/health"),
      ]);
      setStats(s);
      setHealth(h);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load telemetry");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function seedDemo(force = false) {
    setSeeding(true);
    setSeedNote(null);
    setError(null);
    try {
      const res = await apiRequest<{
        seeded: boolean;
        alreadyPopulated?: boolean;
        logsCreated?: number;
        incidentsCreated?: number;
        message?: string;
      }>("/api/demo/seed", {
        method: "POST",
        data: { force },
      });
      if (res.seeded) {
        setSeedNote(`Loaded ${res.logsCreated} sample logs and ${res.incidentsCreated} incidents.`);
      } else {
        setSeedNote(res.message ?? "Sample data is already present.");
      }
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Seed failed");
    } finally {
      setSeeding(false);
    }
  }

  function copyCurl() {
    navigator.clipboard.writeText(CURL_SAMPLE).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  const total = stats?.totalLogs ?? 0;
  const errCount = stats?.levels.ERROR ?? 0;
  const warnCount = stats?.levels.WARN ?? 0;
  const infoCount = stats?.levels.INFO ?? 0;
  const activeIncidents =
    (stats?.incidentStatus.OPEN ?? 0) + (stats?.incidentStatus.INVESTIGATING ?? 0);

  const errPct = total > 0 ? Math.round((errCount / total) * 100) : 0;
  const warnPct = total > 0 ? Math.round((warnCount / total) * 100) : 0;
  const infoPct = total > 0 ? Math.max(0, 100 - errPct - warnPct) : 0;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-md p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 rounded">
              Guest Demo Session
            </span>
            <span className="font-mono text-xs text-slate-500">
              No login required · Read/Write enabled
            </span>
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            LogLens Operational Desk
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Structured log ingestion with Zod validation, PostgreSQL/Prisma filtering, Redis rate
            limiting, and incident triage workflows.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => seedDemo(total > 0)}
            disabled={seeding}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            {seeding ? "Seeding…" : total > 0 ? "Append Sample Batch" : "Load Sample Workspace"}
          </button>
          <Link
            to="/ingest"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-700 text-white rounded hover:bg-blue-800"
          >
            <Play className="w-3.5 h-3.5" />
            Send Sample Log
          </Link>
          <Link
            to="/logs"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white text-slate-800 border border-slate-300 rounded hover:bg-slate-50"
          >
            Open Logs
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {seedNote && (
        <div className="px-4 py-2.5 text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 rounded">
          {seedNote}
        </div>
      )}
      {error && (
        <div className="px-4 py-2.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 border-l-[3px] border-l-slate-800 rounded-md p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Ingested Logs
          </div>
          <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {loading ? "—" : total}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Across {stats?.services.length ?? 0} services
          </div>
        </div>

        <div className="bg-white border border-slate-200 border-l-[3px] border-l-red-600 rounded-md p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Error Events
          </div>
          <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-red-700">
            {loading ? "—" : errCount}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono">{errPct}% of stream</div>
        </div>

        <div className="bg-white border border-slate-200 border-l-[3px] border-l-amber-600 rounded-md p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Active Incidents
          </div>
          <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-amber-700">
            {loading ? "—" : activeIncidents}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats?.incidentStatus.RESOLVED ?? 0} resolved
          </div>
        </div>

        <div className="bg-white border border-slate-200 border-l-[3px] border-l-emerald-600 rounded-md p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Rate Limiter
          </div>
          <div className="mt-1.5 text-2xl font-semibold font-mono uppercase text-slate-900">
            {health?.rateLimitMode ?? "—"}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono">
            DB: {health?.checks?.db ?? "—"} · Redis: {health?.checks?.redis ?? "—"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-md overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-slate-600" />
              <h2 className="text-sm font-semibold text-slate-900">Recent Incidents</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={load}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                title="Refresh"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <Link to="/incidents" className="text-xs font-medium text-blue-700 hover:underline">
                View all
              </Link>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-xs text-slate-500 font-mono">Loading incidents…</div>
            ) : !stats?.recentIncidents.length ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No incidents recorded yet. Click{" "}
                <button
                  type="button"
                  onClick={() => seedDemo(false)}
                  className="text-blue-700 font-medium underline cursor-pointer"
                >
                  Load Sample Workspace
                </button>{" "}
                to populate realistic demo data.
              </div>
            ) : (
              stats.recentIncidents.map((inc) => (
                <Link
                  key={inc.id}
                  to={`/incidents/${inc.id}`}
                  className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={inc.severity} />
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {inc.title}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 font-mono">
                      <span>{inc.serviceName}</span>
                      <span>·</span>
                      <span>{inc._count?.logs ?? 0} linked logs</span>
                      <span>·</span>
                      <span>{formatTimestamp(inc.updatedAt)}</span>
                    </div>
                  </div>
                  <StatusBadge status={inc.status} />
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-md p-4">
            <h2 className="text-sm font-semibold text-slate-900">Stream Breakdown</h2>
            <div className="mt-3 h-2.5 w-full bg-slate-100 rounded-sm overflow-hidden flex">
              {total > 0 && (
                <>
                  <div style={{ width: `${infoPct}%` }} className="bg-slate-500" title={`INFO ${infoCount}`} />
                  <div style={{ width: `${warnPct}%` }} className="bg-amber-500" title={`WARN ${warnCount}`} />
                  <div style={{ width: `${errPct}%` }} className="bg-red-600" title={`ERROR ${errCount}`} />
                </>
              )}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs font-mono">
              <Link to="/logs?level=INFO" className="p-2 bg-slate-50 border border-slate-200 rounded hover:border-slate-300">
                <div className="text-slate-500">INFO</div>
                <div className="font-semibold text-slate-900 mt-0.5">{infoCount}</div>
              </Link>
              <Link to="/logs?level=WARN" className="p-2 bg-amber-50/50 border border-amber-200 rounded hover:border-amber-300">
                <div className="text-amber-800">WARN</div>
                <div className="font-semibold text-amber-900 mt-0.5">{warnCount}</div>
              </Link>
              <Link to="/logs?level=ERROR" className="p-2 bg-red-50/60 border border-red-200 rounded hover:border-red-300">
                <div className="text-red-700">ERROR</div>
                <div className="font-semibold text-red-800 mt-0.5">{errCount}</div>
              </Link>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2">
                Active Services
              </div>
              {stats?.services.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {stats.services.map((svc) => (
                    <Link
                      key={svc}
                      to={`/logs?serviceName=${encodeURIComponent(svc)}`}
                      className="px-2 py-0.5 text-xs font-mono bg-slate-100 text-slate-700 border border-slate-200 rounded hover:bg-slate-200"
                    >
                      {svc}
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No services ingested yet.</p>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-md p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-slate-900">Quick Ingest Payload</h2>
              <button
                type="button"
                onClick={copyCurl}
                className="inline-flex items-center gap-1 text-xs font-mono text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy cURL"}
              </button>
            </div>
            <pre className="p-3 bg-slate-950 text-slate-100 rounded text-[11px] leading-relaxed overflow-x-auto font-mono">
              {CURL_SAMPLE}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
