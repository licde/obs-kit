# Web 错误体验

用 `@obs/browser` 上报前端错误，并在 UI 展示最近一次 `traceId`。

## 适用场景

- SPA 崩溃 / Axios 失败需要可检索的客户端日志
- 客服凭 traceId 在 Hub Console 定位

## 示例

```typescript
import {
  createBrowserReporter,
  installGlobalErrorHandlers,
  axiosTraceInterceptor,
  getLastTraceId,
  reportError,
} from "@obs/browser";

createBrowserReporter({
  ingestUrl: "http://localhost:4319/v1/ingest",
  getToken: () => localStorage.getItem("token") || "",
  appModule: "web",
});
installGlobalErrorHandlers("spa");
axios.interceptors.response.use(
  axiosTraceInterceptor().onFulfilled,
  axiosTraceInterceptor().onRejected
);

// 展示给用户
showToast(`请提供排查码：${getLastTraceId() || "-"}`);
```

`sessionStorage` 主键为 `obs_last_trace_id`；旧键 `toonflow_last_trace_id` 仅迁移期双读。

## FAQ

**Q：CORS？**  
Hub 需允许前端 Origin，或经同源网关反代 `/v1`。
