import type { LogEvent } from "@prisma/client";

function formatLogsForPrompt(logs: LogEvent[]): string {
  return logs
    .slice(0, 80)
    .map(
      (l) =>
        `[${l.timestamp.toISOString()}] ${l.serviceName} ${l.level}: ${l.message}\ncontext: ${JSON.stringify(l.context)}`
    )
    .join("\n---\n");
}

export async function summarizeLogsWithOpenAI(logs: LogEvent[]): Promise<string> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw new Error("OPENAI_API_KEY is not set");
  }

  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const body = {
    model,
    messages: [
      {
        role: "system" as const,
        content:
          "You are an SRE assistant. Summarize incidents from logs: what failed, probable root cause, and 3 concrete checks for the engineer. Be concise. Do not invent facts not supported by the logs.",
      },
      {
        role: "user" as const,
        content: `Incident log excerpts:\n\n${formatLogsForPrompt(logs)}`,
      },
    ],
    max_tokens: 800,
  };

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI error ${res.status}: ${err.slice(0, 400)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty response from OpenAI");
  return text;
}
