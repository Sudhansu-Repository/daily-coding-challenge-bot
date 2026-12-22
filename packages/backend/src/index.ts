import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import express from "express";

// The .env lives at the repository root (three levels above packages/backend/src).
dotenv.config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });
import { loadConfig, type AppConfig } from "./config.js";
import { createApiRouter } from "./api.js";
import { startScheduler, type SchedulerHandle } from "./scheduler.js";
import { createPool } from "./db/pool.js";

export interface Server {
  app: express.Express;
  scheduler: SchedulerHandle;
}

export function createServer(config: AppConfig, scheduler: SchedulerHandle): Server {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  app.use(createApiRouter(createPool(config.databaseUrl), scheduler));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  app.use((_req: express.Request, res: express.Response, _next: express.NextFunction) => {
    res.status(404).json({ error: "Not found" });
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = typeof err?.status === "number" ? err.status : 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? "Internal server error" : err.message });
  });

  return { app, scheduler };
}

async function main() {
  const config = loadConfig();
  const scheduler: SchedulerHandle = startScheduler(config);
  const server = createServer(config, scheduler);
  process.on("SIGINT", () => {
    scheduler.stop();
    process.exit(0);
  });
  server.app.listen(config.port, () => {
    console.log(`daily-coding-challenge-bot backend listening on http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});