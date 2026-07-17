# 5 分钟接入

```typescript
import { createObservability, traceMiddleware, createStdoutSink, createFileSink } from "@obs/sdk";

const obs = createObservability({ appId: "demo", logDir: "./logs" });
obs.registerSink(createStdoutSink());
obs.registerSink(createFileSink("./logs"));
app.use(traceMiddleware(obs));
```

Standalone hub: `npm start --prefix packages/hub` → http://localhost:4319/console/

Docs: `docs/` (repo root) and `packages/sdk/docs/`.
