import { Link } from "react-router-dom";

const STEPS = [
  {
    title: "Send your first log",
    body: "POST structured JSON to your API. Include serviceName, level, message, timestamp, and optional context.",
    code: `POST /api/logs
Content-Type: application/json
x-api-key: YOUR_KEY   // if LOGBEACON_INGEST_API_KEY is set

{
  "serviceName": "checkout-service",
  "level": "ERROR",
  "message": "Payment timeout",
  "timestamp": "2026-03-31T12:00:00.000Z",
  "context": { "requestId": "req-abc" }
}`,
  },
  {
    title: "Explore and group",
    body: "Open Logs to search and filter. Create an incident, then link rows to it from the dropdown on each log line.",
  },
  {
    title: "Summarize (optional)",
    body: "On an incident, use Summarize with AI when OPENAI_API_KEY is set on the server. Treat output as hints alongside raw logs.",
  },
];

export default function HomePage() {
  return (
    <div className="landing-page">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero__inner">
          <p className="landing-eyebrow">Observability · incidents · AI hints</p>
          <h1 id="landing-title" className="landing-title">
            LogBeacon
          </h1>
          <p className="landing-tagline">A guiding light for your logs &amp; incidents</p>
          <p className="landing-lede">
            Centralize microservice logs, group them into incidents, and use optional AI summaries to debug faster.
          </p>
          <div className="landing-actions">
            <Link to="/logs" className="btn">
              Open logs
            </Link>
            <Link to="/ingest" className="btn secondary">
              Send a log
            </Link>
            <a
              className="btn secondary"
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>
      </section>

      <section className="landing-section" aria-labelledby="features-heading">
        <div className="landing-section__header">
          <h2 id="features-heading" className="landing-h2">
            What you get
          </h2>
          <p className="landing-sub">
            Structured ingestion, incident grouping, and a small dashboard—ready to deploy.
          </p>
        </div>
        <ul className="landing-features">
          <li className="landing-card">
            <h3>Central logs</h3>
            <p>One API for JSON logs with service, level, message, time, and rich context.</p>
          </li>
          <li className="landing-card">
            <h3>Incidents</h3>
            <p>Turn noisy errors into a single incident with status and severity.</p>
          </li>
          <li className="landing-card">
            <h3>AI summary</h3>
            <p>Optional LLM summary on the server—keys never ship to the browser.</p>
          </li>
        </ul>
      </section>

      <section className="landing-section landing-section--panel" aria-labelledby="how-heading">
        <div className="landing-section__header">
          <h2 id="how-heading" className="landing-h2">
            How it works
          </h2>
          <p className="landing-sub">Three steps from ingest to insight.</p>
        </div>
        <ol className="landing-steps">
          {STEPS.map((step, i) => (
            <li key={step.title} className="landing-step">
              <span className="landing-step__num" aria-hidden>
                {i + 1}
              </span>
              <div className="landing-step__body">
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                {step.code ? <pre className="landing-code">{step.code}</pre> : null}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-cta" aria-labelledby="cta-heading">
        <h2 id="cta-heading" className="landing-h2 landing-h2--on-dark">
          Ready to try it?
        </h2>
        <p className="landing-sub landing-sub--on-dark">
          Deploy the API and UI, set DATABASE_URL and VITE_API_URL, then start sending logs.
        </p>
        <div className="landing-actions landing-actions--center">
          <Link to="/incidents" className="btn">
            Open incidents
          </Link>
          <Link to="/logs" className="btn secondary">
            Browse logs
          </Link>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer__grid">
          <div>
            <strong className="landing-footer__brand">LogBeacon</strong>
            <p className="muted">React · Express · PostgreSQL · Prisma</p>
          </div>
          <div className="landing-footer__links">
            <Link to="/logs">Logs</Link>
            <Link to="/incidents">Incidents</Link>
            <Link to="/ingest">Send log</Link>
          </div>
        </div>
        <p className="landing-footer__copy muted">&copy; {new Date().getFullYear()} LogBeacon</p>
      </footer>
    </div>
  );
}
