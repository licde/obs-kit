import express from "express";
import cors from "cors";
import path from "node:path";
import fs from "node:fs";
import {
  createObservability,
  createStdoutSink,
  createFileSink,
  loadConfigFile,
  resolveObservabilityOptions,
} from "../../sdk/src/index.ts";
import { createAuthMiddleware, type AuthMode } from "./auth.js";
import { initStore, getDataDir, createDbSink } from "./store.js";
import { createV1Router } from "./routes.js";
import { loadVendorPlaybooksIntoSdk, resolveVendorsDir } from "./vendors.js";

export interface HubOptions {
  port?: number;
  dataDir?: string;
  auth?: AuthMode;
  apiKey?: string;
  appId?: string;
  vendorsDir?: string;
  consoleDir?: string;
}

function resolveConsoleDir(cwd: string) {
  const candidates = [
    process.env.OBS_CONSOLE_DIR,
    path.join(cwd, "apps/console"),
    path.resolve(cwd, "../../apps/console"),
    path.resolve(__dirname, "../../../apps/console"),
  ].filter(Boolean) as string[];
  for (const c of candidates) {
    if (fs.existsSync(path.join(c, "index.html"))) return c;
  }
  return null;
}

export function createHubApp(options: HubOptions = {}) {
  const cwd = process.cwd();
  const dataDir =
    options.dataDir ||
    process.env.OBS_DATA_DIR ||
    (fs.existsSync(path.join(cwd, "../../vendors")) ? path.join(cwd, "../../data") : path.join(cwd, "data"));
  const auth = (options.auth || (process.env.OBS_AUTH as AuthMode) || "none") as AuthMode;
  const apiKey = options.apiKey || process.env.OBS_API_KEY;
  const vendorsDir = options.vendorsDir || resolveVendorsDir(cwd);
  const port = options.port || Number(process.env.OBS_PORT || 4319);

  initStore(dataDir);
  loadVendorPlaybooksIntoSdk(vendorsDir);

  const fileConfig = loadConfigFile(path.join(cwd, "obs.config.json"));
  const obs = createObservability(
    resolveObservabilityOptions(
      {
        appId: options.appId || fileConfig?.appId || "hub",
        logDir: path.join(dataDir, "logs"),
        switches: {
          transports: { stdout: true, file: true, sqlite: true },
        },
      },
      process.env,
      fileConfig,
    ),
  );
  obs.applyProfile((process.env.OBS_PROFILE as "balanced") || fileConfig?.profile || "balanced");
  obs.registerSink(createStdoutSink(process.env.LOG_STDOUT !== "0"));
  obs.registerSink(createFileSink(path.join(dataDir, "logs"), process.env.LOG_FILE_ENABLED !== "0"));
  obs.registerSink(createDbSink());

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "2mb" }));

  const authMw = createAuthMiddleware(auth, apiKey);
  const v1 = createV1Router({ obs, vendorsDir });
  app.use("/v1", authMw, v1);
  // optional alias for older clients
  app.use("/api/logs", authMw, v1);

  const consoleDir = options.consoleDir || resolveConsoleDir(cwd);
  if (consoleDir) {
    app.use("/console", express.static(consoleDir));
    app.get("/", (_req, res) => res.redirect("/console/"));
  } else {
    app.get("/", (_req, res) => res.json({ name: "obs-hub", docs: "/v1/health" }));
  }

  return { app, port, obs, dataDir: getDataDir(), vendorsDir, auth };
}

export async function startHub(options: HubOptions = {}) {
  const { app, port, dataDir, vendorsDir, auth } = createHubApp(options);
  return new Promise<{ port: number }>((resolve) => {
    app.listen(port, () => {
      console.log(`[obs-hub] listening on http://localhost:${port}`);
      console.log(`[obs-hub] dataDir=${dataDir} auth=${auth} vendors=${vendorsDir}`);
      console.log(`[obs-hub] console http://localhost:${port}/console/`);
      resolve({ port });
    });
  });
}

