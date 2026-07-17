#!/usr/bin/env tsx
import { startHub } from "./server.js";

const args = process.argv.slice(2);
function flag(name: string) {
  const i = args.indexOf(name);
  if (i >= 0 && args[i + 1]) return args[i + 1];
  const eq = args.find((a) => a.startsWith(`${name}=`));
  return eq ? eq.split("=").slice(1).join("=") : undefined;
}

startHub({
  port: flag("--port") ? Number(flag("--port")) : undefined,
  dataDir: flag("--data-dir"),
  auth: (flag("--auth") as "none" | "apikey") || undefined,
  apiKey: flag("--api-key"),
  appId: flag("--app-id"),
  vendorsDir: flag("--vendors"),
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
