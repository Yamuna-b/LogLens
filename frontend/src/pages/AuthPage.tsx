import { useEffect, useState } from "react";
import { ArrowRight, Lock, Mail, ShieldCheck, Terminal, User, UserCheck } from "lucide-react";
import { apiRequest, authApi, type AuthUser, type HealthResponse } from "../api";

const DEMO_EMAIL = "demo@loglens.dev";
const DEMO_PASS = "LogLensDemo!23";

const SAMPLE_INGEST = `POST /api/logs
{
  "serviceName": "checkout-service",
  "level": "ERROR",
  "message": "Payment gateway timeout (12000ms)",
  "context": { "requestId": "req_98f2a1" }
}`;

export default function AuthPage({
  onAuthenticated,
}: {
  onAuthenticated: (token: string, user: AuthUser) => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASS);
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    let active = true;
    const wakeTimer = setTimeout(() => {
      if (active) setWaking(true);
    }, 2500);

    apiRequest<HealthResponse>("/api/health")
      .then((res) => {
        if (!active) return;
        clearTimeout(wakeTimer);
        setWaking(false);
        setHealth(res);
      })
      .catch(() => {
        if (!active) return;
        clearTimeout(wakeTimer);
        setWaking(false);
        setHealth({ ok: false, service: "loglens" });
      });

    return () => {
      active = false;
      clearTimeout(wakeTimer);
    };
  }, []);

  function switchMode(next: "login" | "register") {
    setMode(next);
    setError(null);
    if (next === "login") {
      setEmail(DEMO_EMAIL);
      setPassword(DEMO_PASS);
    } else {
      setName("");
      setEmail("");
      setPassword("");
    }
  }

  function fillDemoAccount() {
    setMode("login");
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASS);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res =
        mode === "login"
          ? await authApi.login(email.trim(), password)
          : await authApi.register(name.trim(), email.trim(), password);
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleGuestSignIn() {
    setGuestLoading(true);
    setError(null);
    try {
      const res = await authApi.guest();
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Guest sign-in failed");
    } finally {
      setGuestLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#f4f5f7]">
      <aside className="lg:col-span-5 bg-[#11161d] text-slate-100 p-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="space-y-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 bg-blue-600 text-white flex items-center justify-center rounded-sm font-mono text-xs font-bold tracking-tighter">
                LL
              </span>
              <span className="font-semibold text-base tracking-tight text-white">LogLens</span>
              <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded">
                v1.0
              </span>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono rounded border ${
                !health
                  ? "bg-slate-900 text-slate-400 border-slate-700"
                  : health.ok
                    ? "bg-emerald-950/60 text-emerald-300 border-emerald-800"
                    : "bg-red-950/60 text-red-300 border-red-800"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  !health ? "bg-slate-500" : health.ok ? "bg-emerald-400" : "bg-red-400"
                }`}
              />
              {!health
                ? waking
                  ? "waking api (~40s)..."
                  : "probing api"
                : health.ok
                  ? `api up · db:${health.checks?.db}`
                  : "api offline"}
            </span>
          </div>

          <div className="space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-widest text-blue-400">
              Telemetry & Incident Workbench
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white leading-snug">
              Inspect microservice logs. Link failures to incidents.
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Built with Express, TypeScript, Prisma, Zod, Redis rate limiting, and Prometheus
              instrumentation.
            </p>
          </div>

          <div className="border border-slate-800 bg-[#0b0f14] rounded-md overflow-hidden">
            <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-slate-500" />
                Ingestion Contract
              </span>
              <span>Zod + Redis</span>
            </div>
            <pre className="p-3.5 text-[11px] leading-relaxed font-mono text-slate-300 overflow-x-auto">
              {SAMPLE_INGEST}
            </pre>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-slate-800/80 grid grid-cols-3 gap-3 text-xs font-mono">
          <div>
            <div className="text-slate-500 uppercase text-[10px]">Storage</div>
            <div className="text-slate-200 mt-0.5">PostgreSQL</div>
          </div>
          <div>
            <div className="text-slate-500 uppercase text-[10px]">Rate Limit</div>
            <div className="text-slate-200 mt-0.5">Redis / Mem</div>
          </div>
          <div>
            <div className="text-slate-500 uppercase text-[10px]">Metrics</div>
            <div className="text-slate-200 mt-0.5">/metrics</div>
          </div>
        </div>
      </aside>

      <main className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-5">
          <div className="bg-white border border-slate-200 rounded-md p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {mode === "login" ? "Sign in to LogLens" : "Create Engineer Account"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {mode === "login"
                    ? "Pre-filled with sample demo credentials, or use Guest Sign In below."
                    : "Register a PostgreSQL-backed account with scrypt password hashing."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 p-1 bg-slate-100 border border-slate-200 rounded">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  mode === "login" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("register")}
                className={`py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  mode === "register"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="px-3.5 py-2.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "register" && (
                <label className="block">
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                    Full Name
                  </span>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      placeholder="Alex Rivera"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
                    />
                  </div>
                </label>
              )}

              <label className="block">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                  Work Email
                </span>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="engineer@company.dev"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
                  />
                </div>
              </label>

              <label className="block">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    Password
                  </span>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={fillDemoAccount}
                      className="text-[11px] font-mono text-blue-700 hover:underline cursor-pointer"
                    >
                      Fill demo credentials
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-slate-900"
                  />
                </div>
              </label>

              <button
                type="submit"
                disabled={loading || guestLoading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold bg-slate-900 text-white rounded hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                {loading
                  ? mode === "login"
                    ? "Signing in…"
                    : "Creating account…"
                  : mode === "login"
                    ? "Sign In"
                    : "Create Account"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200" />
              <span className="px-2.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Or Instant Demo Access
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <button
              type="button"
              onClick={handleGuestSignIn}
              disabled={loading || guestLoading}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200 rounded text-left transition-colors disabled:opacity-50 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <UserCheck className="w-4 h-4 text-blue-700 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    {guestLoading ? "Starting Guest Session…" : "Continue as Guest SRE"}
                  </div>
                  <div className="text-[11px] font-mono text-slate-600">
                    guest@loglens.dev · Pre-seeded logs & incidents
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-blue-700 shrink-0" />
            </button>
          </div>

          <div className="px-4 py-3 bg-white border border-slate-200 rounded-md flex items-start gap-2.5 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-800">Sample Demo User:</span>{" "}
              <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">
                {DEMO_EMAIL}
              </code>{" "}
              /{" "}
              <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">
                {DEMO_PASS}
              </code>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
