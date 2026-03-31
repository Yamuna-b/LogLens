import { useState } from "react";
import { Link } from "react-router-dom";
import { apiJson, type LogEvent } from "../api";
import TextType from '../../components/reactbits/TextType';

export default function IngestPage() {
  const [serviceName, setServiceName] = useState("demo-service");
  const [level, setLevel] = useState<"INFO" | "WARN" | "ERROR">("ERROR");
  const [message, setMessage] = useState("Payment provider timeout");
  const [requestId, setRequestId] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [result, setResult] = useState<LogEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    setResult(null);
    try {
      const context: Record<string, unknown> = {};
      if (requestId.trim()) context.requestId = requestId.trim();
      context.stackTrace = "Error: timeout at payment.ts:42";
      const body = {
        serviceName: serviceName.trim(),
        level,
        message: message.trim(),
        timestamp: new Date().toISOString(),
        context,
      };
      const headers: HeadersInit = {};
      if (apiKey.trim()) headers["x-api-key"] = apiKey.trim();
      const log = await apiJson<LogEvent>("/api/logs", {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
      setResult(log);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <h1>Send Log</h1>
      <p className="muted">
        Test LogBeacon's ingestion pipeline by sending a structured log event.
        This simulates how your applications would send logs to the platform.
      </p>

      <form className="card" onSubmit={send}>
        <div className="filters">
          <label>
            serviceName
            <input value={serviceName} onChange={(e) => setServiceName(e.target.value)} required />
          </label>
          <label>
            level
            <select value={level} onChange={(e) => setLevel(e.target.value as typeof level)}>
              <option value="INFO">INFO</option>
              <option value="WARN">WARN</option>
              <option value="ERROR">ERROR</option>
            </select>
          </label>
          <label style={{ flex: "1 1 200px" }}>
            message
            <input value={message} onChange={(e) => setMessage(e.target.value)} required />
          </label>
          <label>
            requestId (optional)
            <input value={requestId} onChange={(e) => setRequestId(e.target.value)} placeholder="req-123" />
          </label>
          <label>
            API key (optional in dev)
            <input
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="your-x-api-key"
            />
          </label>
          <button className="btn" type="submit" disabled={sending}>
            {sending ? "Sending…" : "Send log"}
          </button>
        </div>
      </form>

      {error && <div className="error-msg">❌ {error}</div>}
      {result && (
        <div className="card" style={{ borderColor: 'var(--ok)', background: 'rgba(16, 185, 129, 0.05)' }}>
          <TextType
            text="Log Sent Successfully"
            cursorColor="var(--ok)"
            speed={50}
            as="h2"
            variableSpeed={{ min: 30, max: 70 }}
            onSentenceComplete={() => {}}
          />
          <p className="muted" style={{ marginBottom: '1rem' }}>
            Your log has been ingested and is now available in the <Link to="/logs">Logs</Link> dashboard.
          </p>
          <details>
            <summary style={{ cursor: 'pointer', fontWeight: '500', marginBottom: '0.5rem' }}>
              View log details
            </summary>
            <pre className="json">{JSON.stringify(result, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  );
}
