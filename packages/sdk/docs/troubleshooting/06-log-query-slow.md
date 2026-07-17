# 日志查询过慢

`POST /v1/query` 或 Console 查询很慢。

## 排查

1. 缩小时间窗：`from` / `to`
2. `includePayload: false`，减少大字段传输
3. 加过滤：`appId` / `level` / `traceId` / `vendorId`
4. 限制 `limit`，用 `offset` 翻页
5. Hub SQLite 体积过大时清理或归档历史

```bash
curl -s -X POST http://localhost:4319/v1/query \
  -H "Content-Type: application/json" \
  -d '{"appId":"demo","level":"error","limit":50,"includePayload":false}'
```

## FAQ

**Q：全文检索很慢？**  
keyword 扫描成本高；尽量用结构化字段过滤。更强检索能力见后续 roadmap。
