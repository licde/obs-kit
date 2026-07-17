# 多应用 Ingest

多个 `appId` 共用同一 Obs Hub，查询时按应用隔离。

## 适用场景

- 网关 / Worker / 定时任务分别用不同 `appId`
- 多产品共用一个中央 Hub

## 示例

```bash
# app A
curl -s -X POST http://localhost:4319/v1/ingest \
  -H "Content-Type: application/json" \
  -d '{"level":"info","category":"system","message":"hello","appId":"app-a"}'

# app B
curl -s -X POST http://localhost:4319/v1/ingest \
  -H "Content-Type: application/json" \
  -d '{"level":"info","category":"system","message":"hello","appId":"app-b"}'

# 按 app 查询
curl -s -X POST http://localhost:4319/v1/query \
  -H "Content-Type: application/json" \
  -d '{"appId":"app-a","limit":50}'
```

## FAQ

**Q：如何做租户隔离？**  
至少用 `appId` + Hub API key；更强多租户需在 Hub 前加鉴权与配额。
