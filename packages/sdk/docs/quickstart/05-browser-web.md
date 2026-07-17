# 浏览器 Web SPA 接入

在 Vue/React SPA 中捕获前端错误，并关联 API 响应头中的 `X-Trace-Id`。

## 适用场景

- 管理台 / SPA 上报 `window.onerror`、Axios 失败
- 用户报错时带上最近一次 API 的 `traceId`，便于 `GET /v1/trace/:id`
- 不在浏览器 bundle 中引入完整 Node SDK

## 前置条件

- 已安装 `@obs/browser`
- 可访问 Hub `POST /v1/ingest`（或反向代理）；注意 CORS
- `getToken()` 可返回 API key / 会话 token（Hub `OBS_AUTH=none` 时可返回空串）

## 完整代码

参考 [`examples/browser-spa/setup.ts`](../../examples/browser-spa/setup.ts)：

```typescript
import axios from "axios";
import {
  createBrowserReporter,
  installGlobalErrorHandlers,
  axiosTraceInterceptor,
  reportError,
} from "@obs/browser";

export function setupObservabilityBrowser(getToken: () => string) {
  createBrowserReporter({
    ingestUrl: "http://localhost:4319/v1/ingest",
    getToken,
    appModule: "demo-web",
  });
  installGlobalErrorHandlers("spa");
  return axiosTraceInterceptor();
}

const { onFulfilled, onRejected } = setupObservabilityBrowser(
  () => localStorage.getItem("token") || ""
);
axios.interceptors.response.use(onFulfilled, onRejected);

try {
  riskyOperation();
} catch (e) {
  reportError(e, { module: "editor" });
}
```

`axiosTraceInterceptor` 将 `x-trace-id` 写入 `sessionStorage` 键 **`obs_last_trace_id`**（迁移期仍可读旧键 `toonflow_last_trace_id`）。

## 预期输出

Network 中可见 `category: "client"` 的 ingest；`POST /v1/query` 可筛 `category=client`。

## FAQ

**Q1：ingest 失败会刷屏吗？**  
仅 `console.error`，不重试风暴；可用 `batchEndpoint` 降 QPS。

**Q2：Electron？**  
纯 Web 用本包；离线优先 IPC（见 [02-electron-desktop](./02-electron-desktop.md)）。

**Q3：宿主同源 `/api/logs/ingest`？**  
见 [`docs/hosts/toonflow/`](../../../../docs/hosts/toonflow/)。
