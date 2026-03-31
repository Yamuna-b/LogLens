import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiJson, type Incident } from "../api";
import ScrollReveal from '../../components/reactbits/ScrollReveal';

export default function IncidentsPage() {
  const [data, setData] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [severity, setSeverity] = useState<"P1" | "P2" | "P3">("P3");
  const [creating, setCreating] = useState(false);

  // Filter states
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [serviceFilter, setServiceFilter] = useState<string>("");
  const [severityFilter, setSeverityFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const r = await apiJson<{ data: Incident[] }>("/api/incidents");
      setData(r.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // Filter incidents based on current filters
  const filteredData = data.filter(incident => {
    const matchesStatus = !statusFilter || incident.status === statusFilter;
    const matchesService = !serviceFilter || incident.serviceName.toLowerCase().includes(serviceFilter.toLowerCase());
    const matchesSeverity = !severityFilter || incident.severity === severityFilter;
    const matchesSearch = !searchQuery ||
      incident.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.serviceName.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesService && matchesSeverity && matchesSearch;
  });

  async function createIncident(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !serviceName.trim()) return;
    setCreating(true);
    setError(null);
    try {
      await apiJson("/api/incidents", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          serviceName: serviceName.trim(),
          severity,
        }),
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
    <div>
      <h1>Incidents</h1>
      <p className="muted">Groups of related error logs representing a single production issue.</p>

      <ScrollReveal scrollContainerRef={null}>
        <form className="card" onSubmit={createIncident}>
          <h2>New incident</h2>
          <div className="filters">
            <label>
              Title
              <input
                required
                placeholder="Checkout errors from payment API"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label>
              Service
              <input
                required
                placeholder="checkout-service"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
              />
            </label>
            <label>
              Severity
              <select value={severity} onChange={(e) => setSeverity(e.target.value as "P1" | "P2" | "P3")}>
                <option value="P1">P1</option>
                <option value="P2">P2</option>
                <option value="P3">P3</option>
              </select>
            </label>
            <button className="btn" type="submit" disabled={creating}>
              {creating ? "Creating…" : "Create"}
            </button>
          </div>
        </form>
      </ScrollReveal>

      {error && <p className="error-msg">{error}</p>}

      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          <div className="filters card">
            <label>
              Search
              <input
                type="text"
                placeholder="Search incidents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </label>
            <label>
              Status
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">All Status</option>
                <option value="OPEN">Open</option>
                <option value="INVESTIGATING">Investigating</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </label>
            <label>
              Service
              <input
                type="text"
                placeholder="Filter by service..."
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
              />
            </label>
            <label>
              Severity
              <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
                <option value="">All Severity</option>
                <option value="P1">P1</option>
                <option value="P2">P2</option>
                <option value="P3">P3</option>
              </select>
            </label>
            {(statusFilter || serviceFilter || severityFilter || searchQuery) && (
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  setStatusFilter("");
                  setServiceFilter("");
                  setSeverityFilter("");
                  setSearchQuery("");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>

          <ScrollReveal scrollContainerRef={null}>
            <div className="table-wrap card">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Service</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '3rem' }}>
                      <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }}>No Data</div>
                      <div className="muted" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
                        {data.length === 0 ? "No incidents yet" : "No incidents match your filters"}
                      </div>
                      <p className="muted">
                        {data.length === 0
                          ? <>Create your first incident or link logs from the <Link to="/logs">Logs</Link> page.</>
                          : "Try adjusting your filters to see more results."
                        }
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredData.map((i) => (
                    <tr key={i.id}>
                      <td>
                        <Link to={`/incidents/${i.id}`}>{i.title}</Link>
                      </td>
                      <td>{i.serviceName}</td>
                      <td>
                        <span className="pill">{i.severity}</span>
                      </td>
                      <td>{i.status}</td>
                      <td>{new Date(i.updatedAt).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          </ScrollReveal>
        </>
      )}
    </div>
  );
}
