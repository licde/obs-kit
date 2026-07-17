# 429 Too Many Requests

厂商或 CDN 返回限流 429。

## 排查

1. 区分 429 来自 Hub 限流还是上游 API（看 `vendorId` 等字段）
2. 改用 `POST /v1/ingest/batch` 降低 RTT 与请求次数
3. SDK 侧对 `http` 等类别做节流，避免刷屏
4. 业务层做指数 backoff，并在事件中记录 `payload.status=429`

```bash
curl -s -X POST http://localhost:4319/v1/ingest/batch \
  -H "Content-Type: application/json" \
  -d '{"events":[{"level":"warn","category":"system","message":"backoff","appId":"demo"}]}'
```

## FAQ

独立 `@obs/hub` 默认不做业务级 429；若前面有 Nginx `limit_req`，请调大阈值或优先走 batch。
