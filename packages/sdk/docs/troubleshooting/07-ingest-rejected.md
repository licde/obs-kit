# Ingest 被拒绝

`POST /v1/ingest` 或 batch 返回 4xx。

## 常见原因

1. 缺必填字段：`level` / `category` / `message`
2. `category` 或 `level` 枚举非法
3. 鉴权失败，见 [02-auth-401](./02-auth-401.md)
4. JSON 解析失败 / `Content-Type` 不正确

## 合法枚举（摘要）

- level: `trace|debug|info|warn|error|fatal`
- category: `http|ai_call|vendor|system|task|client|audit`

```bash
curl -i -X POST http://localhost:4319/v1/ingest \
  -H "Content-Type: application/json" \
  -d '{"level":"info","category":"system","message":"ok","appId":"demo"}'
```

完整 schema：[`docs/api/openapi.yaml`](../../../../docs/api/openapi.yaml)。

## FAQ

**Q：batch 部分失败怎么办？**  
响应会区分 accepted/skipped；Sidecar 应对非法 level/category 做丢弃或改写后再推。
