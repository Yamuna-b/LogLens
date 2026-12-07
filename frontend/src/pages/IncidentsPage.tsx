import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Sparkles } from "lucide-react";
import { apiRequest, type Incident, type IncidentStatus, type Severity } from "../api";
import { SeverityBadge, StatusBadge, formatTimestamp } from "../components/Badges";

export default function IncidentsPage() {
  const [data, setData] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("Checkout latency spike on payment-confirm");
  const [serviceName, setServiceName] = useState("checkout-service");
  const [severity, setSeverity] = useState<Severity>("P2");
  const [creating, setCreating] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"" | IncidentStatus>("");
  const [serviceFilter, setServiceFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState<"" | Severity>("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams();
      if (statusFilter) q.set("status", statusFilter);
      if (serviceFilter.trim()) q.set("serviceName", serviceFilter.trim());
      if (severityFilter) q.set("severity", severityFilter);
      const qs = q.toString();
      const r = await apiRequest<{ data: Incident[] }>(`/api/incidents${qs ? `?${qs}` : ""}`);
      setData(r.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load incidents");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, serviceFilter, severityFilter]);

  useEffect(() => {
    load();
  }, [load]);

  function fillSample() {
    setTitle("Redis rate-limit burst on auth-gateway /token");
    setServiceName("auth-gateway");
    setSeverity("P1");
  }

  async function createIncident(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !serviceName.trim()) return;
    setCreating(true);
    setError(null);
    try {
      await apiRequest("/api/incidents", {
        method: "POST",
        data: {
          title: title.trim(),
          serviceName: serviceName.trim(),
          severity,
        },
      });
      setTitle("");
      setServiceName("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Triage</p>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">Incidents</h1>
        </div>
        <button
          type="button"
          onClick={fillSample}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 text-slate-700 rounded hover:bg-slate-50 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-slate-500" />
          Fill Sample Input
        </button>
      </div>

      <form onSubmit={createIncident} className="bg-white border border-slate-200 rounded-md p-4">
        <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-3">
          Open New Incident (Pre-filled for Guest Demo)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <label className="block lg:col-span-2">
            <span className="block text-xs font-medium text-slate-700 mb-1">Title</span>
            <input
              required
              placeholder="Checkout errors from payment API"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1">Service</span>
            <input
              required
              placeholder="checkout-service"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1">Severity</span>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as Severity)}
              className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
            >
              <option value="P1">P1 — Critical</option>
              <option value="P2">P2 — High</option>
              <option value="P3">P3 — Normal</option>
            </select>
          </label>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold bg-slate-900 text-white rounded hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {creating ? "Creating…" : "Create"}
          </button>
        </div>
      </form>

      {error && (
        <div className="px-4 py-2.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-md p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="block">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
            Status
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "" | IncidentStatus)}
            className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
          >
            <option value="">All Statuses</option>
            <option value="OPEN">OPEN</option>
            <option value="INVESTIGATING">INVESTIGATING</option>
            <option value="RESOLVED">RESOLVED</option>
          </select>
        </label>
        <label className="block">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
            Service (exact)
          </span>
          <input
            placeholder="checkout-service"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
          />
        </label>
        <label className="block">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
            Severity
          </span>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as "" | Severity)}
            className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
          >
            <option value="">All Severities</option>
            <option value="P1">P1</option>
            <option value="P2">P2</option>
            <option value="P3">P3</option>
          </select>
        </label>
      </div>

      <div className="text-xs font-mono text-slate-500">
        {loading ? "Loading…" : `${data.length} incidents`}
      </div>

      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-3 font-medium">Incident</th>
                <th className="py-2.5 px-3 font-medium">Service</th>
                <th className="py-2.5 px-3 font-medium">Severity</th>
                <th className="py-2.5 px-3 font-medium">Status</th>
                <th className="py-2.5 px-3 font-medium">Logs</th>
                <th className="py-2.5 px-3 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 && !loading ? (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center text-sm text-slate-500">
                    No incidents match these filters. Create one above or link logs from{" "}
                    <Link to="/logs" className="text-blue-700 font-medium hover:underline">
                      Logs Explorer
                    </Link>
                    .
                  </td>
                </tr>
              ) : (
                data.map((i) => (
                  <tr key={i.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 font-medium">
                      <Link to={`/incidents/${i.id}`} className="text-blue-700 hover:underline">
                        {i.title}
                      </Link>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-700">{i.serviceName}</td>
                    <td className="py-2.5 px-3">
                      <SeverityBadge severity={i.severity} />
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={i.status} />
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-600 tabular-nums">
                      {i._count?.logs ?? 0}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      {formatTimestamp(i.updatedAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
