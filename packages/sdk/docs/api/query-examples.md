# Query examples（Obs Hub）

对 Hub `/v1/*` 的 curl 示例。契约以 [`docs/api/openapi.yaml`](../../../../docs/api/openapi.yaml) 为准。

```bash
BASE=http://localhost:4319
TOKEN="${OBS_TOKEN:-${OBS_API_KEY:-}}"

# 健康检查
curl -s "$BASE/v1/health"

# 写入一条
curl -s -X POST "$BASE/v1/ingest" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"level":"info","category":"system","message":"hello","appId":"demo"}'

# 查询（默认不含 payload）
curl -s -X POST "$BASE/v1/query" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"appId":"demo","limit":20}'

# 按 trace
curl -s "$BASE/v1/trace/demo-trace" \
  -H "Authorization: Bearer $TOKEN"

# 诊断
curl -s -X POST "$BASE/v1/diagnose" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"traceId":"demo-trace"}'
```

宿主 embed 的 `/api/logs/*` 示例见 [`docs/hosts/toonflow/`](../../../../docs/hosts/toonflow/)。
