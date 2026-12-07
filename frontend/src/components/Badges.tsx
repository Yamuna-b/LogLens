import type { IncidentStatus, LogLevel, Severity } from "../api";

const LEVEL_STYLES: Record<LogLevel, string> = {
  ERROR: "bg-red-50 text-red-700 border-red-200",
  WARN: "bg-amber-50 text-amber-800 border-amber-200",
  INFO: "bg-slate-100 text-slate-700 border-slate-200",
};

const SEVERITY_STYLES: Record<Severity, string> = {
  P1: "bg-red-600 text-white border-red-700",
  P2: "bg-amber-100 text-amber-900 border-amber-300",
  P3: "bg-slate-100 text-slate-700 border-slate-300",
};

const STATUS_STYLES: Record<IncidentStatus, string> = {
  OPEN: "bg-red-50 text-red-700 border-red-200",
  INVESTIGATING: "bg-amber-50 text-amber-800 border-amber-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export function LevelBadge({ level }: { level: LogLevel }) {
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono font-semibold tracking-wide border rounded ${LEVEL_STYLES[level]}`}
    >
      {level}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono font-semibold border rounded ${SEVERITY_STYLES[severity]}`}
    >
      {severity}
    </span>
  );
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-mono font-medium border rounded ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
