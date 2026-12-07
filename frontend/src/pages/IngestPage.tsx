import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Gauge, Send, Zap } from "lucide-react";
import {
  apiRequest,
  subscribeRateLimit,
  type LogEvent,
  type LogLevel,
  type RateLimitMeta,
} from "../api";

type Preset = {
  label: string;
  serviceName: string;
  level: LogLevel;
  message: string;
  requestId: string;
  contextJson: string;
};

const PRESETS: Preset[] = [
  {
    label: "Checkout 504 Timeout",
    serviceName: "checkout-service",
    level: "ERROR",
    message: "Payment provider timeout after 12000ms during POST /v2/charges",
    requestId: "req_demo_98f2",
    contextJson: JSON.stringify({ region: "us-east-1", latencyMs: 12042, retryAttempt: 3 }, null, 2),
  },
  {
    label: "Auth Clock Skew",
    serviceName: "auth-gateway",
    level: "WARN",
    message: "JWT nbf claim skewed by +2.4s from edge-pop-bom02",
    requestId: "req_demo_74d0",
    contextJson: JSON.stringify({ pop: "bom02", skewMs: 2410 }, null, 2),
  },
  {
    label: "Order Confirmed",
    serviceName: "orders-api",
    level: "INFO",
    message: "Order ord_449201 settled via primary processor",
    requestId: "req_demo_61b2",
    contextJson: JSON.stringify({ orderId: "ord_449201", amountCents: 4900, currency: "USD" }, null, 2),
  },
];

export default function IngestPage() {
  const [serviceName, setServiceName] = useState(PRESETS[0].serviceName);
  const [level, setLevel] = useState<LogLevel>(PRESETS[0].level);
  const [message, setMessage] = useState(PRESETS[0].message);
  const [requestId, setRequestId] = useState(PRESETS[0].requestId);
  const [contextJson, setContextJson] = useState(PRESETS[0].contextJson);
  const [apiKey, setApiKey] = useState("");
  const [result, setResult] = useState<LogEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [burstNote, setBurstNote] = useState<string | null>(null);
  const [rateMeta, setRateMeta] = useState<RateLimitMeta | null>(null);

  useEffect(() => subscribeRateLimit(setRateMeta), []);

  function applyPreset(p: Preset) {
    setServiceName(p.serviceName);
    setLevel(p.level);
    setMessage(p.message);
    setRequestId(p.requestId);
    setContextJson(p.contextJson);
    setError(null);
  }

  function buildPayload() {
    let parsedContext: Record<string, unknown> = {};
    if (contextJson.trim()) {
      const val: unknown = JSON.parse(contextJson);
      if (typeof val !== "object" || val === null || Array.isArray(val)) {
        throw new Error("Context must be a JSON object");
      }
      parsedContext = val as Record<string, unknown>;
    }
    if (requestId.trim()) parsedContext.requestId = requestId.trim();
    return {
      serviceName: serviceName.trim(),
      level,
      message: message.trim(),
      timestamp: new Date().toISOString(),
      context: parsedContext,
    };
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    setResult(null);
    setBurstNote(null);
    try {
      const body = buildPayload();
      const headers: Record<string, string> = {};
      if (apiKey.trim()) headers["x-api-key"] = apiKey.trim();
      const log = await apiRequest<LogEvent>("/api/logs", {
        method: "POST",
        headers,
        data: body,
      });
      setResult(log);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setSending(false);
    }
  }

  async function sendBurst() {
    setSending(true);
    setError(null);
    setBurstNote(null);
    try {
      const headers: Record<string, string> = {};
      if (apiKey.trim()) headers["x-api-key"] = apiKey.trim();
      let okCount = 0;
      let lastLog: LogEvent | null = null;
      for (let i = 1; i <= 5; i += 1) {
        const body = {
          ...buildPayload(),
          message: `[burst #${i}] ${message.trim()}`,
          timestamp: new Date().toISOString(),
        };
        lastLog = await apiRequest<LogEvent>("/api/logs", {
          method: "POST",
          headers,
          data: body,
        });
        okCount += 1;
      }
      if (lastLog) setResult(lastLog);
      setBurstNote(`Sent ${okCount} sequential events. Watch X-RateLimit-Remaining decrement on the meter.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Burst failed");
    } finally {
      setSending(false);
    }
  }

  const rlPct =
    rateMeta?.limit && rateMeta.remaining !== null
      ? Math.min(100, Math.max(0, Math.round((rateMeta.remaining / rateMeta.limit) * 100)))
      : 100;

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Ingestion</p>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Send Structured Log</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Pre-filled guest inputs post to{" "}
          <code className="text-xs bg-slate-200/70 px-1 py-0.5 rounded">POST /api/logs</code>{" "}
          (Zod-validated + Redis rate-limited).
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mr-1">
          Sample Presets:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => applyPreset(p)}
            className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 text-slate-700 rounded hover:bg-slate-50 cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={send}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-md p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                serviceName
              </span>
              <input
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
              />
            </label>
            <label className="block">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                level
              </span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as LogLevel)}
                className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
              >
                <option value="INFO">INFO</option>
                <option value="WARN">WARN</option>
                <option value="ERROR">ERROR</option>
              </select>
            </label>
            <label className="block">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                requestId
              </span>
              <input
                value={requestId}
                onChange={(e) => setRequestId(e.target.value)}
                placeholder="req-123"
                className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
              />
            </label>
            <label className="block">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                x-api-key (optional)
              </span>
              <input
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="only if server enforces key"
                className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
              />
            </label>
          </div>

          <label className="block">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
              message
            </span>
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
            />
          </label>

          <label className="block">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
              context (JSON)
            </span>
            <textarea
              rows={5}
              value={contextJson}
              onChange={(e) => setContextJson(e.target.value)}
              className="w-full p-2.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded focus:bg-white focus:outline-none focus:border-slate-900"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {sending ? "Sending…" : "Send Log"}
            </button>
            <button
              type="button"
              disabled={sending}
              onClick={sendBurst}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-800 rounded hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              Send 5x Burst (Test Rate Limit)
            </button>
          </div>
        </form>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-md p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                <Gauge className="w-3.5 h-3.5 text-slate-600" />
                Ingest Rate-Limit Budget
              </span>
              <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                {rateMeta ? `${rateMeta.remaining ?? "?"} / ${rateMeta.limit ?? "?"}` : "ready"}
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-sm overflow-hidden">
              <div
                style={{ width: `${rlPct}%` }}
                className={`h-full transition-all ${
                  rlPct < 25 ? "bg-red-600" : rlPct < 60 ? "bg-amber-500" : "bg-emerald-600"
                }`}
              />
            </div>
            <p className="text-[11px] font-mono text-slate-500">
              Headers captured live from Axios response (`X-RateLimit-Limit` / `X-RateLimit-Remaining`).
            </p>
          </div>

          {burstNote && (
            <div className="px-4 py-2.5 text-xs font-medium bg-blue-50 text-blue-800 border border-blue-200 rounded">
              {burstNote}
            </div>
          )}
          {error && (
            <div className="px-4 py-2.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded">
              {error}
            </div>
          )}

          {result ? (
            <div className="bg-white border border-slate-200 rounded-md p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">201 Created — Stored</h2>
                <Link to="/logs" className="text-xs font-medium text-blue-700 hover:underline">
                  Inspect in Logs →
                </Link>
              </div>
              <pre className="p-3 bg-[#0b0f14] text-slate-100 rounded text-xs font-mono overflow-auto max-h-80">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="bg-white border border-dashed border-slate-300 rounded-md p-6 text-center text-xs font-mono text-slate-500">
              Click "Send Log" or "Send 5x Burst" to inspect the persisted PostgreSQL event here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
