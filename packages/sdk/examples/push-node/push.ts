import { createPushClient } from "@obs/sdk";

async function main() {
  const push = createPushClient({
    endpoint: process.env.OBS_HUB_URL || "http://localhost:4319/v1/ingest",
    getToken: () => process.env.OBS_API_KEY || "",
  });

  await push.ingest({
    level: "error",
    category: "system",
    message: "demo from node push client",
    traceId: "demo-node-push",
  });

  console.log("pushed");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
