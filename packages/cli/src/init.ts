#!/usr/bin/env tsx
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const preset =
  (args.find((a) => a.startsWith("--preset="))?.split("=")[1] ||
    args[args.indexOf("--preset") + 1] ||
    "express") as string;
const smart = args.includes("--smart");
const cwd = process.cwd();

const pkgRoot = path.resolve(__dirname, "../..");
const exampleConfig = path.join(pkgRoot, "sdk", "obs.config.example.json");

const configTarget = path.join(cwd, "obs.config.json");
if (!fs.existsSync(configTarget)) {
  const base = JSON.parse(fs.readFileSync(exampleConfig, "utf8"));
  base.appId = path.basename(cwd);
  base.profile = smart ? "balanced" : base.profile;
  if (preset === "docker") base.switches.transports = { stdout: true, file: false, sqlite: false };
  if (preset === "electron") base.logDir = "./logs";
  fs.writeFileSync(configTarget, JSON.stringify(base, null, 2));
  console.log("Created obs.config.json");
} else {
  console.log("obs.config.json already exists");
}

const bootstrapTarget = path.join(cwd, "obs.bootstrap.ts");
if (!fs.existsSync(bootstrapTarget)) {
  const tpl = `import {
  createFromConfigFile,
  createStdoutSink,
  createFileSink,
  traceMiddleware,
  errorHandler,
} from "@obs/sdk";

const obs = createFromConfigFile({ appId: "${path.basename(cwd)}" });
obs.registerSink(createStdoutSink());
obs.registerSink(createFileSink(obs.logDir || "./logs"));

export { obs, traceMiddleware: () => traceMiddleware(obs), errorHandler: () => errorHandler(obs) };
`;
  fs.writeFileSync(bootstrapTarget, tpl);
  console.log("Created obs.bootstrap.ts");
}

const envTarget = path.join(cwd, ".env.obs.example");
if (!fs.existsSync(envTarget)) {
  fs.writeFileSync(
    envTarget,
    `# Observability
OBS_ENABLED=1
OBS_PROFILE=balanced
LOG_STDOUT=1
LOG_FILE_ENABLED=1
# Push to local hub (optional)
# OBS_HUB_URL=http://localhost:4319/v1/ingest
# OBS_API_KEY=your-key
`,
  );
  console.log("Created .env.obs.example");
}

console.log(`Done. preset=${preset} smart=${smart}`);
