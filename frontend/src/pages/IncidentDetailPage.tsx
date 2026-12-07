import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Save } from "lucide-react";
import { apiRequest, type Incident, type IncidentStatus } from "../api";
import { LevelBadge, SeverityBadge, StatusBadge, formatTimestamp } from "../components/Badges";

const WORKFLOW: IncidentStatus[] = ["OPEN", "INVESTIGATING", "RESOLVED"];

export default function IncidentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [incident, setIncident] = useState<(Incident & { logs: NonNullable<Incident["logs"]> }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<Incident & { logs: NonNullable<Incident["logs"]> }>(`/api/incidents/${id}`);
      setIncident(data);
      setNote(data.summary ?? "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Incident not found");
      setIncident(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function transitionStatus(nextStatus: IncidentStatus) {
    if (!id) return;
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    try {
      await apiRequest(`/api/incidents/${id}`, {
        method: "PATCH",
        data: { status: nextStatus },
      });
      await load();
      setSavedMsg(`Workflow status updated to ${nextStatus}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Status update failed");
    } finally {
      setSaving(false);
    }
  }

  async function saveSummary(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    try {
      await apiRequest(`/api/incidents/${id}`, {
        method: "PATCH",
        data: { summary: note.trim() || null },
      });
      await load();
      setSavedMsg("Investigation note saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save note");
    } finally {
      setSaving(false);
    }
  }

  if (!id) return <div className="text-sm text-red-700">Missing incident ID</div>;

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/incidents"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Incidents
        </Link>
      </div>

      {loading && <div className="text-xs font-mono text-slate-500">Loading incident…</div>}
      {error && (
        <div className="px-4 py-2.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="px-4 py-2.5 text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 rounded">
          {savedMsg}
        </div>
      )}

      {incident && (
        <>
          <div className="bg-white border border-slate-200 rounded-md p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <SeverityBadge severity={incident.severity} />
                  <StatusBadge status={incident.status} />
                  <span className="font-mono text-xs text-slate-500">{incident.serviceName}</span>
                </div>
                <h1 className="text-xl font-semibold text-slate-900">{incident.title}</h1>
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  ID: {incident.id} · Created {formatTimestamp(incident.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded border border-slate-200">
                {WORKFLOW.map((step) => {
                  const active = incident.status === step;
                  return (
                    <button
                      key={step}
                      type="button"
                      disabled={saving || active}
                      onClick={() => transitionStatus(step)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono rounded transition-colors cursor-pointer ${
                        active
                          ? "bg-slate-900 text-white font-semibold"
                          : "text-slate-600 hover:text-slate-900 hover:bg-white"
                      }`}
                    >
                      {active && <CheckCircle2 className="w-3 h-3" />}
                      {step}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-md p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Investigation Summary & Root Cause</h2>
            <form onSubmit={saveSummary} className="space-y-2.5">
              <textarea
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Document probable root cause, affected endpoints, and mitigation steps…"
                className="w-full p-3 text-sm bg-slate-50 border border-slate-300 rounded focus:bg-white focus:outline-none focus:border-slate-900"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Investigation Note
              </button>
            </form>
          </div>

          <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Linked Logs ({incident.logs?.length ?? 0})
              </h2>
              <Link to="/logs" className="text-xs font-medium text-blue-700 hover:underline">
                Attach more logs
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 px-3 font-medium">Time</th>
                    <th className="py-2.5 px-3 font-medium">Level</th>
                    <th className="py-2.5 px-3 font-medium">Message</th>
                    <th className="py-2.5 px-3 font-medium">Context</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {!incident.logs?.length ? (
                    <tr>
                      <td colSpan={4} className="py-8 px-4 text-center text-sm text-slate-500">
                        No logs linked yet. Open{" "}
                        <Link to="/logs" className="text-blue-700 hover:underline">
                          Logs Explorer
                        </Link>{" "}
                        to link rows to this incident.
                      </td>
                    </tr>
                  ) : (
                    incident.logs.map((l) => (
                      <tr key={l.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                          {formatTimestamp(l.timestamp)}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <LevelBadge level={l.level} />
                        </td>
                        <td className="py-2.5 px-3 text-slate-800">{l.message}</td>
                        <td className="py-2.5 px-3 font-mono text-xs text-slate-500 max-w-xs truncate">
                          {JSON.stringify(l.context)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
