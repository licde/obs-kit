# Trace 链路断裂

`GET /v1/trace/:traceId` 查不到完整链路，或各 hop 的 traceId 对不上。

## 适用场景

- 跨服务调用看不到统一链路
- API 响应头 `X-Trace-Id` 与 ingest 事件里的 traceId 不一致
- 与 Python/Go 混部时请求头丢失

## 排查要点

- 每个 hop 是否透传同一 traceId（建议 UUID）
- Node 侧是否挂了 `traceMiddleware`
- 浏览器是否用 `axiosTraceInterceptor` 写入正确 header

## 验证

**从 API 响应拿 trace 头**

```bash
curl -i http://127.0.0.1:<port>/health 2>/dev/null | grep -i x-trace-id
```

**用该 ID 查 Hub**

```bash
TID="<uuid>"
curl -s "http://localhost:4319/v1/trace/$TID" \
  -H "Authorization: Bearer $OBS_TOKEN"
```

**下游透传**

```typescript
const traceId = getObs().getTraceId();
await fetch(workerUrl, {
  headers: { "X-Trace-Id": traceId! },
});
```

**浏览器 sessionStorage**

```javascript
sessionStorage.getItem("obs_last_trace_id");
// 迁移期双读旧键（仅兼容，新写入请用 obs_last_trace_id）
sessionStorage.getItem("toonflow_last_trace_id");
```

## 进阶

按 `traceId` 聚合后按 `ts` 排序；`POST /v1/diagnose` 可给出匹配的 playbook。

## FAQ

**Q1：ingest 没有 traceId？**  
应先生成稳定 UUID，再写入事件与下游请求头。

**Q2：宿主 `/api/logs/trace`？**  
见 [`docs/hosts/toonflow/`](../../../../docs/hosts/toonflow/)。
