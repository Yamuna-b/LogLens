import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiJson, type Incident } from "../api";

export default function IncidentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [incident, setIncident] = useState<(Incident & { logs: NonNullable<Incident["logs"]> }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summarizing, setSummarizing] = useState(false);
  const [status, setStatus] = useState<string>("");

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiJson<Incident & { logs: NonNullable<Incident["logs"]> }>(`/api/incidents/${id}`);
      setIncident(data);
      setStatus(data.status);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Not found");
      setIncident(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveStatus() {
    if (!id || !incident) return;
    setError(null);
    try {
      await apiJson(`/api/incidents/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    }
  }

  async function summarize() {
    if (!id) return;
    setSummarizing(true);
    setError(null);
    try {
      await apiJson<{ summary: string | null }>(`/api/incidents/${id}/summarize`, { method: "POST" });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Summarize failed");
    } finally {
      setSummarizing(false);
    }
  }

  if (!id) return <p className="error-msg">Missing id</p>;

  return (
    <div>
      <p>
        <Link to="/incidents">← Incidents</Link>
      </p>
      {loading && <p className="muted">Loading…</p>}
      {error && <p className="error-msg">{error}</p>}
      {incident && (
        <>
          <h1>{incident.title}</h1>
          <p className="muted">
            {incident.serviceName} · <span className="pill">{incident.severity}</span> · {incident.id}
          </p>

          <div className="card">
            <h2>Status</h2>
            <div className="filters">
              <label>
                Status
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="OPEN">OPEN</option>
                  <option value="INVESTIGATING">INVESTIGATING</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>
              </label>
              <button type="button" className="btn secondary" onClick={saveStatus}>
                Save status
              </button>
              <button type="button" className="btn" onClick={summarize} disabled={summarizing || !incident.logs?.length}>
                {incident.logs?.length ? (summarizing ? "Summarizing…" : "Summarize with AI") : "No logs to summarize"}
              </button>
            </div>
          </div>

          {incident.summary && (
            <div className="card">
              <h2>Summary</h2>
              <div className="summary-box">{incident.summary}</div>
            </div>
          )}

          <div className="card">
            <h2>Linked logs ({incident.logs?.length ?? 0})</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Level</th>
                    <th>Message</th>
                  </tr>
                </thead>
                <tbody>
                  {!incident.logs?.length ? (
                    <tr>
                      <td colSpan={3} className="muted">
                        Assign logs from the Logs page.
                      </td>
                    </tr>
                  ) : (
                    incident.logs.map((l) => (
                      <tr key={l.id}>
                        <td>{new Date(l.timestamp).toLocaleString()}</td>
                        <td className={`level-${l.level}`}>{l.level}</td>
                        <td>{l.message}</td>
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
