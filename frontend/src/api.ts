import axios, { AxiosError, type AxiosRequestConfig } from "axios";

function apiBase(): string {
  const b = import.meta.env.VITE_API_URL?.trim() ?? "";
  return b.replace(/\/$/, "");
}

export function apiUrl(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  const base = apiBase();
  return base ? `${base}${p}` : p;
}

const TOKEN_KEY = "loglens_auth_token";

export const authStorage = {
  getToken: (): string | null => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
};

export const http = axios.create({
  headers: {
    Accept: "application/json",
  },
  timeout: 15_000,
});

http.interceptors.request.use((config) => {
  const token = authStorage.getToken();
  if (token) {
    config.headers = config.headers ?? {};
    if (!config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export type RateLimitMeta = {
  limit: number | null;
  remaining: number | null;
  updatedAt: string;
};

let lastRateLimit: RateLimitMeta | null = null;
const rateLimitListeners = new Set<(meta: RateLimitMeta | null) => void>();

export function subscribeRateLimit(fn: (meta: RateLimitMeta | null) => void): () => void {
  rateLimitListeners.add(fn);
  fn(lastRateLimit);
  return () => {
    rateLimitListeners.delete(fn);
  };
}

function captureRateLimit(headers: Record<string, unknown>) {
  const rawLimit = headers["x-ratelimit-limit"];
  const rawRemaining = headers["x-ratelimit-remaining"];
  if (rawLimit !== undefined || rawRemaining !== undefined) {
    lastRateLimit = {
      limit: rawLimit !== undefined ? Number(rawLimit) : null,
      remaining: rawRemaining !== undefined ? Number(rawRemaining) : null,
      updatedAt: new Date().toISOString(),
    };
    for (const fn of rateLimitListeners) fn(lastRateLimit);
  }
}

export async function apiRequest<T>(path: string, config?: AxiosRequestConfig): Promise<T> {
  try {
    const res = await http.request<T>({
      url: apiUrl(path),
      ...config,
    });
    captureRateLimit(res.headers as Record<string, unknown>);
    return res.data;
  } catch (err) {
    if (err instanceof AxiosError) {
      if (err.response) {
        captureRateLimit(err.response.headers as Record<string, unknown>);
        const data = err.response.data as { error?: unknown } | string | undefined;
        if (typeof data === "object" && data !== null && "error" in data) {
          const e = data.error;
          throw new Error(typeof e === "string" ? e : JSON.stringify(e));
        }
        if (typeof data === "string" && data.trim()) {
          throw new Error(data);
        }
        throw new Error(`HTTP ${err.response.status} ${err.response.statusText}`);
      }
      throw new Error(err.message || "Network error");
    }
    throw err instanceof Error ? err : new Error("Request failed");
  }
}

export type UserRole = "ENGINEER" | "GUEST";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
};

export type AuthResponse = {
  token: string;
  user: AuthUser;
};

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<AuthResponse>("/api/auth/login", {
      method: "POST",
      data: { email, password },
    }),
  register: (name: string, email: string, password: string) =>
    apiRequest<AuthResponse>("/api/auth/register", {
      method: "POST",
      data: { name, email, password },
    }),
  guest: () =>
    apiRequest<AuthResponse>("/api/auth/guest", {
      method: "POST",
    }),
  me: () => apiRequest<{ user: AuthUser }>("/api/auth/me"),
};

export type LogLevel = "INFO" | "WARN" | "ERROR";
export type IncidentStatus = "OPEN" | "INVESTIGATING" | "RESOLVED";
export type Severity = "P1" | "P2" | "P3";

export type LogIncidentRef = {
  id: string;
  title: string;
  severity: Severity;
  status: IncidentStatus;
};

export type LogEvent = {
  id: string;
  serviceName: string;
  level: LogLevel;
  message: string;
  timestamp: string;
  context: Record<string, unknown>;
  incidentId: string | null;
  incident?: LogIncidentRef | null;
  createdAt: string;
};

export type Incident = {
  id: string;
  title: string;
  serviceName: string;
  status: IncidentStatus;
  severity: Severity;
  summary: string | null;
  createdAt: string;
  updatedAt: string;
  logs?: LogEvent[];
  _count?: { logs: number };
};

export type HealthResponse = {
  ok: boolean;
  service: string;
  uptimeSec?: number;
  rateLimitMode?: "redis" | "memory";
  timestamp?: string;
  checks?: { db: string; redis: string };
};

export type StatsResponse = {
  totalLogs: number;
  levels: Record<LogLevel, number>;
  incidentStatus: Record<IncidentStatus, number>;
  services: string[];
  recentIncidents: Incident[];
};
