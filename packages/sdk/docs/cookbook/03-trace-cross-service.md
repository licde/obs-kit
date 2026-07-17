# 跨服务 Trace

在多服务间透传 `X-Trace-Id` / W3C `traceparent`，在 Hub 用同一 ID 拉齐链路。

## 适用场景

- API → Worker → 第三方，需要统一 `traceId`
- 前端 Axios 要带上最近一次服务端 trace

## 示例

```typescript
import { traceMiddleware } from "@obs/sdk";

app.use(traceMiddleware(obs));

// 下游
const traceId = obs.getTraceId();
await fetch(downstream, { headers: { "X-Trace-Id": traceId! } });
```

浏览器：`axiosTraceInterceptor()` 会把最近 trace 写入 `obs_last_trace_id`（迁移期可双读 `toonflow_last_trace_id`）。

```bash
curl -s http://localhost:4319/v1/trace/$TID
```

## FAQ

**Q：查不到完整 traceId？**  
检查每个 hop 是否丢头或换了 ID，见 [09-trace-broken](../troubleshooting/09-trace-broken.md)。
