export type LogFields = Record<string, string | number | boolean | null | undefined>;

function emit(level: string, msg: string, fields?: LogFields) {
  const line = {
    ts: new Date().toISOString(),
    level,
    service: "loglens",
    msg,
    ...fields,
  };
  const out = JSON.stringify(line);
  if (level === "error") console.error(out);
  else console.log(out);
}

export const log = {
  info: (msg: string, fields?: LogFields) => emit("info", msg, fields),
  warn: (msg: string, fields?: LogFields) => emit("warn", msg, fields),
  error: (msg: string, fields?: LogFields) => emit("error", msg, fields),
};
