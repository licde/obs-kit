# Simple practices — run in 3 minutes

## Start hub

```bash
cd obs-kit
npm install --prefix packages/hub
npm start --prefix packages/hub
# or: npm run hub
```

Open http://localhost:4319/console/

## Embed (Node)

```ts
import { createFromPreset, createStdoutSink, createFileSink, traceMiddleware } from "@obs/sdk";

const obs = createFromPreset("express", { appId: "demo", logDir: "./logs" });
obs.registerSink(createStdoutSink());
obs.registerSink(createFileSink("./logs"));
app.use(traceMiddleware(obs));
```

## Push (any language)

```bash
curl -s -X POST http://localhost:4319/v1/ingest \
  -H "Content-Type: application/json" \
  -d '{"level":"error","category":"system","message":"hello","appId":"demo"}'
```

## Config

Single file: `obs.config.json` (see `packages/sdk/obs.config.example.json`).
