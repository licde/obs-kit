# Electron 桌面端接入

在 Electron 主进程集中写入日志，渲染进程通过 IPC 上报客户端错误。

## 适用场景

- 自建 Electron 应用
- 渲染进程崩溃 / 未捕获 Promise 需汇总到主进程
- 与后端 API 共用 `traceId` 做全链路排查

## 前置条件

- 主进程可写本地目录（`userData/logs`）
- 已安装 `@obs/sdk`
- 约定 IPC 通道（示例：`obs:report`）

## 完整代码

主进程（参考 [`examples/electron-minimal/main.ts`](../../examples/electron-minimal/main.ts)）：

```typescript
import { app, ipcMain } from "electron";
import path from "node:path";
import { createFromPreset, createStdoutSink, createFileSink } from "@obs/sdk";

const logDir = path.join(app.getPath("userData"), "logs");

export function setupElectronObs() {
  const obs = createFromPreset("electron", { appId: "electron-demo", logDir });
  obs.registerSink(createStdoutSink());
  obs.registerSink(createFileSink(logDir));
  return obs;
}

const obs = setupElectronObs();

ipcMain.on("obs:report", (_e, payload: { message: string; level?: string; traceId?: string; payload?: object }) => {
  void obs.log({
    level: (payload.level as "error") || "error",
    category: "client",
    message: payload.message,
    traceId: payload.traceId,
    module: "renderer",
    payload: payload.payload,
  });
});
```

渲染进程 preload：

```typescript
import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("obsReport", {
  reportError(err: unknown, meta?: { traceId?: string }) {
    const message = err instanceof Error ? err.message : String(err);
    ipcRenderer.send("obs:report", {
      level: "error",
      message,
      traceId: meta?.traceId,
      payload: err instanceof Error ? { stack: err.stack?.slice(0, 2000) } : undefined,
    });
  },
});
```

也可在渲染进程用 `@obs/browser` 直推 Hub（见 [05-browser-web](./05-browser-web.md)）。

## 预期输出

`{userData}/logs/*.jsonl` 含 `category: "client"` 行。

## FAQ

**Q1：client 类别默认关闭？**  
`SwitchConfig.categories.client` 默认为 `false`；Electron preset 或 `updateSwitches` 中显式开启。

**Q2：渲染进程直接 `createObservability`？**  
不推荐；优先 IPC 或 `@obs/browser`。
