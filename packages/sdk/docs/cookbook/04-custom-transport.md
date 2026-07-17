# 自定义 Transport

实现自定义 sink，把事件写到任意通道（队列 / HTTP / DB）。

## 适用场景

- 不想落本地 JSONL，直接推到自建管道
- 在现有 sink 之外再 Push 一份到 Hub

## 示例

```typescript
import type { LogEvent, LogSink } from "@obs/sdk";

const hubSink: LogSink = {
  async write(event: LogEvent) {
    await fetch(process.env.OBS_HUB_URL || "http://localhost:4319/v1/ingest", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OBS_TOKEN || ""}`,
      },
      body: JSON.stringify(event),
    });
  },
};

obs.registerSink(hubSink);
```

也可用 SDK 内置 `createPushClient`（见 `packages/sdk/src/fusion/push.ts`）。

## FAQ

**Q：sink 写失败怎么办？**  
建议吞错并打 stderr，避免因观测阻塞主业务。
