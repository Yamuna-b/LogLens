function apiBase(): string {
  const b = import.meta.env.VITE_API_URL?.trim() ?? "";
  return b.replace(/\/$/, "");
}

export function apiUrl(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  const base = apiBase();
  return base ? `${base}${p}` : p;
}

export async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: HeadersInit = {
    Accept: "application/json",
    ...(init?.body ? { "Content-Type": "application/json" } : {}),
    ...init?.headers,
  };
  const res = await fetch(apiUrl(path), { ...init, headers });
  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  if (!res.ok) {
    let msg = text || res.statusText;
    if (typeof body === "object" && body !== null && "error" in body) {
      const e = (body as { error: unknown }).error;
      msg = typeof e === "string" ? e : JSON.stringify(e);
    }
    throw new Error(msg);
  }
  return body as T;
}

export type LogLevel = "INFO" | "WARN" | "ERROR";
export type IncidentStatus = "OPEN" | "INVESTIGATING" | "RESOLVED";
export type Severity = "P1" | "P2" | "P3";

export type LogEvent = {
  id: string;
  serviceName: string;
  level: LogLevel;
  message: string;
  timestamp: string;
  context: Record<string, unknown>;
  incidentId: string | null;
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
};
