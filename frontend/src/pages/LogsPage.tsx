import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check, Copy, RefreshCw, Search, X } from "lucide-react";
import { apiRequest, type Incident, type LogEvent, type LogLevel } from "../api";
import { LevelBadge, SeverityBadge, formatTimestamp } from "../components/Badges";

type LogsResponse = {
  data: LogEvent[];
  total: number;
  page: number;
  pageSize: number;
};

const QUICK_LEVELS: Array<"" | LogLevel> = ["", "ERROR", "WARN", "INFO"];

export default function LogsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [logs, setLogs] = useState<LogEvent[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [serviceName, setServiceName] = useState(searchParams.get("serviceName") ?? "");
  const [level, setLevel] = useState<"" | LogLevel>((searchParams.get("level") as LogLevel) ?? "");
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<LogEvent | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [creatingFromLog, setCreatingFromLog] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const loadIncidents = useCallback(async () => {
    const r = await apiRequest<{ data: Incident[] }>("/api/incidents");
    setIncidents(r.data);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams();
      if (serviceName.trim()) q.set("serviceName", serviceName.trim());
      if (level) q.set("level", level);
      if (search.trim()) q.set("search", search.trim());
      if (from) q.set("from", new Date(from).toISOString());
      if (to) q.set("to", new Date(to).toISOString());
      q.set("page", String(page));
      q.set("pageSize", String(pageSize));
      const r = await apiRequest<LogsResponse>(`/api/logs?${q.toString()}`);
      setLogs(r.data);
      setTotal(r.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load logs");
    } finally {
      setLoading(false);
    }
  }, [serviceName, level, search, from, to, page, pageSize]);

  useEffect(() => {
    loadIncidents().catch(() => {});
  }, [loadIncidents]);

  useEffect(() => {
    load();
  }, [load]);

  function clearFilters() {
    setServiceName("");
    setLevel("");
    setSearch("");
    setFrom("");
    setTo("");
    setPage(1);
    setSearchParams({});
  }

  async function assignIncident(logId: string, incidentId: string) {
    setError(null);
    try {
      await apiRequest(`/api/logs/${logId}`, {
        method: "PATCH",
        data: { incidentId: incidentId || null },
      });
      await load();
      if (selected?.id === logId) {
        const matched = incidents.find((i) => i.id === incidentId) ?? null;
        setSelected((s) =>
          s
            ? {
                ...s,
                incidentId: incidentId || null,
                incident: matched
                  ? { id: matched.id, title: matched.title, severity: matched.severity, status: matched.status }
                  : null,
              }
            : s
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Assign failed");
    }
  }

  async function createIncidentFromSelected(row: LogEvent) {
    setCreatingFromLog(true);
    setError(null);
    try {
      const inc = await apiRequest<Incident>("/api/incidents", {
        method: "POST",
        data: {
          title: row.message.slice(0, 120),
          serviceName: row.serviceName,
          severity: row.level === "ERROR" ? "P1" : row.level === "WARN" ? "P2" : "P3",
        },
      });
      await apiRequest(`/api/logs/${row.id}`, {
        method: "PATCH",
        data: { incidentId: inc.id },
      });
      navigate(`/incidents/${inc.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create incident");
    } finally {
      setCreatingFromLog(false);
    }
  }

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const hasFilters = Boolean(serviceName || level || search || from || to);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Log Stream</p>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">Logs Explorer</h1>
        </div>
        <div className="flex items-center gap-2">
          {QUICK_LEVELS.map((lvl) => (
            <button
              key={lvl || "ALL"}
              type="button"
              onClick={() => {
                setPage(1);
                setLevel(lvl);
              }}
              className={`px-2.5 py-1 text-xs font-mono border rounded cursor-pointer transition-colors ${
                level === lvl
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              {lvl || "ALL"}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-md p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <label className="block lg:col-span-2">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
            Message Search
          </span>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder="e.g. timeout, JWKS, pool"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              className="w-full pl-8 pr-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
            />
          </div>
        </label>

        <label className="block">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
            Service (exact)
          </span>
          <input
            placeholder="checkout-service"
            value={serviceName}
            onChange={(e) => {
              setPage(1);
              setServiceName(e.target.value);
            }}
            className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
          />
        </label>

        <label className="block">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
            From
          </span>
          <input
            type="datetime-local"
            value={from}
            onChange={(e) => {
              setPage(1);
              setFrom(e.target.value);
            }}
            className="w-full px-2 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
          />
        </label>

        <label className="block">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
            To
          </span>
          <input
            type="datetime-local"
            value={to}
            onChange={(e) => {
              setPage(1);
              setTo(e.target.value);
            }}
            className="w-full px-2 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
          />
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => load()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-600 border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
              title="Clear filters"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="px-4 py-2.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-slate-600 font-mono">
        <span>{loading ? "Querying PostgreSQL…" : `${total} events · page ${page} of ${pages}`}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-2.5 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            Prev
          </button>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
            className="px-2.5 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-4 ${selected ? "lg:grid-cols-3" : ""}`}>
        <div className={`${selected ? "lg:col-span-2" : ""} bg-white border border-slate-200 rounded-md overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3 font-medium">Timestamp</th>
                  <th className="py-2.5 px-3 font-medium">Service</th>
                  <th className="py-2.5 px-3 font-medium">Level</th>
                  <th className="py-2.5 px-3 font-medium">Message</th>
                  <th className="py-2.5 px-3 font-medium">Incident</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={5} className="py-12 px-4 text-center text-sm text-slate-500">
                      No matching logs.{" "}
                      <Link to="/ingest" className="text-blue-700 font-medium hover:underline">
                        Send a sample log
                      </Link>{" "}
                      or{" "}
                      <Link to="/" className="text-blue-700 font-medium hover:underline">
                        seed the demo workspace
                      </Link>
                      .
                    </td>
                  </tr>
                ) : (
                  logs.map((row) => {
                    const isSelected = selected?.id === row.id;
                    const levelEdge =
                      row.level === "ERROR"
                        ? "border-l-[3px] border-l-red-500"
                        : row.level === "WARN"
                          ? "border-l-[3px] border-l-amber-500"
                          : "border-l-[3px] border-l-slate-300";
                    return (
                      <tr
                        key={row.id}
                        className={`transition-colors ${levelEdge} ${
                          isSelected ? "bg-blue-50/70" : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="py-2.5 px-3 font-mono text-xs whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelected(row)}
                            className="text-blue-700 hover:underline cursor-pointer tabular-nums"
                          >
                            {formatTimestamp(row.timestamp)}
                          </button>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs text-slate-700 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setPage(1);
                              setServiceName(row.serviceName);
                            }}
                            className="hover:underline cursor-pointer"
                            title="Filter by this service"
                          >
                            {row.serviceName}
                          </button>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <LevelBadge level={row.level} />
                        </td>
                        <td
                          onClick={() => setSelected(row)}
                          className="py-2.5 px-3 text-slate-800 max-w-md cursor-pointer"
                        >
                          <div className="line-clamp-2">{row.message}</div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <select
                            aria-label="Link log to incident"
                            value={row.incidentId ?? ""}
                            onChange={(e) => assignIncident(row.id, e.target.value)}
                            className="max-w-[190px] px-2 py-1 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
                          >
                            <option value="">— unlinked —</option>
                            {incidents.map((i) => (
                              <option key={i.id} value={i.id}>
                                [{i.severity}] {i.title.slice(0, 34)}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {selected && (
          <aside className="bg-white border border-slate-200 rounded-md p-4 space-y-3 h-fit lg:sticky lg:top-20">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <LevelBadge level={selected.level} />
                  <span className="font-mono text-xs font-semibold text-slate-800">
                    {selected.serviceName}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-slate-400 break-all">{selected.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer"
                aria-label="Close inspector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-sm text-slate-900 font-medium bg-slate-50 border border-slate-200 rounded p-2.5">
              {selected.message}
            </div>

            <div className="text-xs font-mono text-slate-500">
              Timestamp: {new Date(selected.timestamp).toISOString()}
            </div>

            {selected.incident ? (
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono text-[10px] uppercase text-slate-500">Linked Incident</div>
                  <Link
                    to={`/incidents/${selected.incident.id}`}
                    className="text-xs font-medium text-blue-700 hover:underline truncate block"
                  >
                    {selected.incident.title}
                  </Link>
                </div>
                <SeverityBadge severity={selected.incident.severity} />
              </div>
            ) : (
              <button
                type="button"
                disabled={creatingFromLog}
                onClick={() => createIncidentFromSelected(selected)}
                className="w-full px-3 py-1.5 text-xs font-semibold bg-blue-700 text-white rounded hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
              >
                {creatingFromLog ? "Opening incident…" : "Create & Link Incident from Log"}
              </button>
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Structured Context
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(selected.context, null, 2)).then(() => {
                      setCopiedJson(true);
                      setTimeout(() => setCopiedJson(false), 1500);
                    });
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  {copiedJson ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  {copiedJson ? "Copied" : "Copy JSON"}
                </button>
              </div>
              <pre className="p-3 bg-[#0b0f14] text-slate-100 rounded text-xs font-mono overflow-auto max-h-72">
                {JSON.stringify(selected.context, null, 2)}
              </pre>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
