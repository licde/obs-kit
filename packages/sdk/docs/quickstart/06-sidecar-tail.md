# Sidecar：Tail JSONL 批量注入

旁路进程读取本地 JSONL，批量推送到 Hub `POST /v1/ingest/batch`。

## 适用场景

- 遗留服务只写文件、无法改代码嵌入 SDK
- 多实例各自写 `logs/*.jsonl`，需汇聚到中央 Hub
- 批量 flush 降低 HTTP 开销

## 前置条件

- 源日志为每行一个 JSON（与 `createFileSink` 兼容）
- 可选：`OBS_API_KEY` / `OBS_TOKEN`
- 可选：`OBS_HUB_URL_BATCH`（默认 `http://localhost:4319/v1/ingest/batch`）

## 脚本

仓库 [`scripts/tail-to-ingest.ts`](../../scripts/tail-to-ingest.ts)：

```bash
# 先用 express-minimal 或业务写出 JSONL
export OBS_API_KEY="<optional>"
npx tsx packages/sdk/scripts/tail-to-ingest.ts ./logs/2026-07-09.jsonl
```

默认 batch 端点为 Hub `/v1/ingest/batch`。

## 预期输出

终端 `done`；`POST /v1/query` 可查到汇聚事件。

## FAQ

**Q1：单条 vs batch？**  
Batch 适合回放；实时单条适合 Python/Go 即时上报。

**Q2：ingest 失败？**  
见 [07-ingest-rejected](../troubleshooting/07-ingest-rejected.md)。
