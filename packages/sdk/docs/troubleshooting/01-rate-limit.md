# 厂商 Rate Limit

AI / 上游厂商返回限流，业务失败并带结构化错误。

## 适用场景

- 事件 `payload.errorCategory = "rate_limit"` 或 HTTP 429
- diagnose 命中 rate limit playbook

## 排查

```bash
curl -s -X POST http://localhost:4319/v1/query \
  -H "Content-Type: application/json" \
  -d '{"vendorId":"agnesai","level":"error","limit":20}'

curl -s -X POST http://localhost:4319/v1/diagnose \
  -H "Content-Type: application/json" \
  -d '{"traceId":"<id>"}'
```

典型事件：

```json
{
  "level": "error",
  "category": "ai_call",
  "message": "rate limited",
  "vendorId": "agnesai",
  "payload": { "errorCategory": "rate_limit", "status": 429 }
}
```

## FAQ

更完整的退避与 batch 建议见 [03-rate-limit-429](./03-rate-limit-429.md)。
