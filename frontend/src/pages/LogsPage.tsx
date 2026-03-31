import { useCallback, useEffect, useState } from "react";
import { apiJson, type LogEvent, type Incident, type LogLevel } from "../api";
import CountUp from '../../components/reactbits/CountUp';

type LogsResponse = {
  data: LogEvent[];
  total: number;
  page: number;
  pageSize: number;
};

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEvent[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [serviceName, setServiceName] = useState("");
  const [level, setLevel] = useState<"" | LogLevel>("");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<LogEvent | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);

  const loadIncidents = useCallback(async () => {
    const r = await apiJson<{ data: Incident[] }>("/api/incidents");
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
      if (from) q.set("from", from);
      if (to) q.set("to", to);
      q.set("page", String(page));
      q.set("pageSize", String(pageSize));
      const r = await apiJson<LogsResponse>(`/api/logs?${q.toString()}`);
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

  async function assignIncident(logId: string, incidentId: string) {
    setError(null);
    try {
      await apiJson(`/api/logs/${logId}`, {
        method: "PATCH",
        body: JSON.stringify({ incidentId: incidentId || null }),
      });
      await load();
      if (selected?.id === logId) {
        setSelected((s) => (s ? { ...s, incidentId: incidentId || null } : s));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Assign failed");
    }
  }

  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <h1>Logs</h1>
      <p className="muted">Centralized view of all ingested events. Filter by service, level and time range.</p>

      <h2>Filters</h2>
      <div className="filters">
        <label>
          Search message
          <input
            type="search"
            placeholder="e.g. timeout, payment"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </label>
        <label>
          Service
          <input
            placeholder="checkout-service"
            value={serviceName}
            onChange={(e) => {
              setPage(1);
              setServiceName(e.target.value);
            }}
          />
        </label>
        <label>
          Level
          <select
            value={level}
            onChange={(e) => {
              setPage(1);
              setLevel(e.target.value as "" | LogLevel);
            }}
          >
            <option value="">Any</option>
            <option value="INFO">INFO</option>
            <option value="WARN">WARN</option>
            <option value="ERROR">ERROR</option>
          </select>
        </label>
        <label>
          From
          <input type="datetime-local" value={from} onChange={(e) => { setPage(1); setFrom(e.target.value); }} />
        </label>
        <label>
          To
          <input type="datetime-local" value={to} onChange={(e) => { setPage(1); setTo(e.target.value); }} />
        </label>
        <button type="button" className="btn secondary" onClick={() => load()}>
          ⟳ Refresh
        </button>
      </div>

      {error && <div className="error-msg">⚠️ {error}</div>}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>Loading...</div>
          <p className="muted">Loading logs...</p>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '1rem', color: 'var(--text-light)', fontSize: '0.9rem' }}>
            <CountUp
              from={0}
              to={total}
              duration={1}
              onStart={() => {}}
              onEnd={() => {}}
            />
            {' '}logs found
          </div>
          <div className="table-wrap card">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Service</th>
                  <th>Level</th>
                  <th>Message</th>
                  <th>Incident</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '3rem' }}>
                      <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }}>No Data</div>
                      <div className="muted" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
                        No logs yet
                      </div>
                      <p className="muted">
                        Get started by using <strong>Send log</strong> or calling <code>POST /api/logs</code> from your service.
                      </p>
                    </td>
                  </tr>
                ) : (
                  logs.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <button
                          type="button"
                          className="secondary"
                          style={{
                            background: "none",
                            border: "none",
                            color: "var(--accent)",
                            padding: 0,
                            textAlign: "left",
                          }}
                          onClick={() => setSelected(row)}
                        >
                          {new Date(row.timestamp).toLocaleString()}
                        </button>
                      </td>
                      <td>{row.serviceName}</td>
                      <td className={`level-${row.level}`}>{row.level}</td>
                      <td>{row.message}</td>
                      <td>
                        <select
                          aria-label="Link log to incident"
                          value={row.incidentId ?? ""}
                          onChange={(e) => assignIncident(row.id, e.target.value)}
                        >
                          <option value="">— none —</option>
                          {incidents.map((i) => (
                            <option key={i.id} value={i.id}>
                              {i.title.slice(0, 40)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="muted" style={{ marginTop: "0.75rem" }}>
            Page {page} of {pages} · {total} total
            <button
              type="button"
              className="btn secondary"
              style={{ marginLeft: "0.5rem" }}
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Prev
            </button>
            <button
              type="button"
              className="btn secondary"
              style={{ marginLeft: "0.25rem" }}
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}

      {selected && (
        <div className="card panel">
          <h2>Context</h2>
          <p className="muted">
            {selected.serviceName} · {selected.id}
          </p>
          <pre className="json">{JSON.stringify(selected.context, null, 2)}</pre>
          <button type="button" className="btn secondary" onClick={() => setSelected(null)}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}
