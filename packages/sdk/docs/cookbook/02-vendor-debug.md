# 厂商排障

按 `vendorId` 过滤 AI/上游失败事件，并配合 Hub diagnose / vendor pack。

## 适用场景

- Agnes 等厂商出现 rate_limit / timeout
- 要在 Console 或 `/v1/query` 按 `vendorId` 筛错
- 需要 playbook 给出可执行建议

## 前置条件

- Hub 已加载厂商包（如 `vendors/agnesai`）
- 事件带 `vendorId`，`category` 为 `"ai_call"` 或 `"vendor"`

## 示例

```bash
curl -s -X POST http://localhost:4319/v1/query \
  -H "Content-Type: application/json" \
  -d '{"vendorId":"agnesai","level":"error","limit":20}'

curl -s -X POST http://localhost:4319/v1/diagnose \
  -H "Content-Type: application/json" \
  -d '{"traceId":"<trace>"}'
```

```typescript
await obs.log({
  level: "error",
  category: "ai_call",
  message: "vendor failed",
  vendorId: "agnesai",
  traceId,
  payload: { errorCategory: "rate_limit", status: 429 },
});
```

## FAQ

**Q：vendor pack 和普通 HTTP 日志有何区别？**  
厂商包在 `vendors/*` 提供错误分类与建议；普通 Hub 事件无此语义，见各包 README。
