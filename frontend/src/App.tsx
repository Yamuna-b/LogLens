import { useEffect, useState } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  FileText,
  LogOut,
  Menu,
  Plus,
  Radio,
  Terminal,
  X,
} from "lucide-react";
import HomePage from "./pages/HomePage";
import LogsPage from "./pages/LogsPage";
import IncidentsPage from "./pages/IncidentsPage";
import IncidentDetailPage from "./pages/IncidentDetailPage";
import IngestPage from "./pages/IngestPage";
import ObservabilityPage from "./pages/ObservabilityPage";
import AuthPage from "./pages/AuthPage";
import { apiRequest, authApi, authStorage, type AuthUser, type HealthResponse } from "./api";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: Activity, end: true },
  { to: "/logs", label: "Logs Explorer", icon: FileText },
  { to: "/incidents", label: "Incidents", icon: AlertTriangle },
  { to: "/ingest", label: "Ingest Simulator", icon: Terminal },
  { to: "/observability", label: "Observability", icon: Radio },
];

const PAGE_TITLES: Record<string, string> = {
  "/": "Operational Overview",
  "/logs": "Logs Explorer",
  "/incidents": "Incident Triage",
  "/ingest": "Log Ingestion Simulator",
  "/observability": "System Health & Prometheus",
};

export default function App() {
  const { pathname } = useLocation();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const token = authStorage.getToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }
    authApi
      .me()
      .then((res) => setUser(res.user))
      .catch(() => {
        authStorage.clearToken();
        setUser(null);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const check = () => {
      apiRequest<HealthResponse>("/api/health")
        .then((res) => {
          if (active) setHealth(res);
        })
        .catch(() => {
          if (active) setHealth({ ok: false, service: "loglens" });
        });
    };
    check();
    const timer = setInterval(check, 30_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  function handleAuthenticated(token: string, authedUser: AuthUser) {
    authStorage.setToken(token);
    setUser(authedUser);
  }

  function handleSignOut() {
    authStorage.clearToken();
    setUser(null);
  }

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f5f7] font-mono text-xs text-slate-500">
        Verifying LogLens session…
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuthenticated={handleAuthenticated} />;
  }

  const pageTitle =
    PAGE_TITLES[pathname] ??
    (pathname.startsWith("/incidents/") ? "Incident Detail" : "LogLens Workbench");

  const railContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 h-14 flex items-center justify-between border-b border-slate-800/90">
        <NavLink to="/" end className="flex items-center gap-2.5 no-underline">
          <span className="w-6 h-6 bg-blue-600 text-white flex items-center justify-center rounded-sm font-mono text-xs font-bold tracking-tighter">
            LL
          </span>
          <div>
            <div className="font-semibold text-sm text-white leading-none">LogLens</div>
            <div className="font-mono text-[10px] text-slate-400 mt-0.5">Incident Desk</div>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav aria-label="Primary" className="flex-1 px-2.5 py-4 space-y-1">
        <div className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
          Workspace
        </div>
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-2.5 py-2 text-[13px] font-medium rounded transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/80"
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 space-y-3 border-t border-slate-800/90">
        <NavLink
          to="/observability"
          className="block p-2.5 rounded bg-[#0b0f14] border border-slate-800 hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-400">API Probes</span>
            <span className={health?.ok ? "text-emerald-400" : "text-red-400"}>
              {!health ? "…" : health.ok ? "ONLINE" : "DOWN"}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono text-slate-300">
            <span>pg:{health?.checks?.db ?? "?"}</span>
            <span>redis:{health?.checks?.redis ?? "?"}</span>
          </div>
        </NavLink>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-white truncate">{user.name}</span>
              <span className="font-mono text-[9px] uppercase px-1 py-0.5 rounded bg-slate-800 text-blue-300 border border-slate-700">
                {user.role}
              </span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 truncate">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f5f7] text-slate-900">
      <aside className="hidden lg:block w-60 shrink-0 bg-[#11161d] border-r border-slate-800 sticky top-0 h-screen">
        {railContent}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="w-64 bg-[#11161d] h-full border-r border-slate-800">{railContent}</div>
          <div
            className="flex-1 bg-slate-950/50"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900 border border-slate-200 rounded cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="font-mono text-xs text-slate-400 hidden sm:block">loglens /</div>
            <h2 className="text-sm font-semibold text-slate-900 truncate">{pageTitle}</h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <NavLink
              to="/ingest"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ingest Log</span>
            </NavLink>
            <NavLink
              to="/observability"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono border rounded ${
                !health
                  ? "bg-slate-50 text-slate-500 border-slate-200"
                  : health.ok
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  !health ? "bg-slate-400" : health.ok ? "bg-emerald-600" : "bg-red-600"
                }`}
              />
              {!health ? "checking" : health.ok ? `db:${health.checks?.db}` : "down"}
            </NavLink>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/logs" element={<LogsPage />} />
            <Route path="/incidents" element={<IncidentsPage />} />
            <Route path="/incidents/:id" element={<IncidentDetailPage />} />
            <Route path="/ingest" element={<IngestPage />} />
            <Route path="/observability" element={<ObservabilityPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
