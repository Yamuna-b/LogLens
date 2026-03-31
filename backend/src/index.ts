import "dotenv/config";
import express from "express";
import cors from "cors";
import { logsRouter } from "./routes/logs.js";
import { incidentsRouter } from "./routes/incidents.js";

const app = express();
const port = Number(process.env.PORT) || 3000;

const allowed = process.env.FRONTEND_ORIGIN;
app.use(
  cors({
    origin: allowed ? allowed.split(",").map((s) => s.trim()) : true,
    credentials: true,
  })
);
app.use(express.json({ limit: "512kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "logbeacon" });
});

app.use("/api/logs", logsRouter);
app.use("/api/incidents", incidentsRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(port, () => {
  console.log(`LogBeacon API http://localhost:${port}`);
});
