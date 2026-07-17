# Express 三行接入

在独立 Node/Express 服务中快速启用结构化日志与 HTTP 链路追踪。

## 适用场景

- 新建 Express API，需要 `X-Trace-Id` 与 JSONL 落盘
- 本地调试希望终端 + 文件双写
- 不依赖任何产品宿主，仅使用 `@obs/sdk`

## 前置条件

- Node.js ≥ 18，已安装 `express`
- 已按 [npm-install](../migration/npm-install.md) 引用 `@obs/sdk`
- 可选：`npm run obs:init` 生成 `obs.config.json`

## 完整代码

与 [`examples/express-minimal/server.ts`](../../examples/express-minimal/server.ts) 一致：

```typescript
import express from "express";
import { createObservability, traceMiddleware } from "@obs/sdk";
import { createStdoutSink, createFileSink } from "@obs/sdk";
import path from "node:path";
import os from "node:os";

const app = express();
const logDir = path.join(os.tmpdir(), "obs-kit-example");
const obs = createObservability({ appId: "express-minimal", logDir });
obs.registerSink(createStdoutSink());
obs.registerSink(createFileSink(logDir));
app.use(traceMiddleware(obs));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.listen(0, () => {
  console.log("express-minimal example running");
});
```

最小三行核心：

```typescript
const obs = createObservability({ appId: "my-app", logDir: "./logs" });
obs.registerSink(createStdoutSink());
app.use(traceMiddleware(obs));
```

验证：

```bash
curl -i http://127.0.0.1:<port>/health
# 响应头应含 X-Trace-Id
```

可选：另开终端 `npm start --prefix packages/hub`，用 Push 客户端把事件打到 Hub。

## 预期输出

stdout / `{logDir}/*.jsonl` 为 JSON 行；响应头含 `X-Trace-Id`。

## FAQ

**Q1：可以不 `registerSink` 吗？**  
可以，但 `obs.log()` 不会落盘。生产至少注册 file 或注入的 SQLite sink。

**Q2：如何接入带 JWT 的宿主 API？**  
见 [`docs/hosts/toonflow/`](../../../../docs/hosts/toonflow/)。
