# CI 集成：失败事件推送到 Obs Hub

## 适用场景

GitHub Actions / GitLab CI 在失败步骤向 `@obs/hub` 推送结构化事件，便于与应用日志统一检索。

## 前置条件

- Hub 可达（默认 `http://localhost:4319`）
- 若 `OBS_AUTH=apikey`，配置 `OBS_API_KEY` / `OBS_TOKEN`
- `OBS_HUB_URL` 指向 ingest，例如 `https://hub.example.com/v1/ingest`

## GitHub Actions 示例

```yaml
- name: Report failure to Obs Hub
  if: failure()
  env:
    OBS_API_KEY: ${{ secrets.OBS_API_KEY }}
    OBS_HUB_URL: https://your-hub/v1/ingest
  run: |
    curl -sS -X POST "$OBS_HUB_URL" \
      -H "Authorization: Bearer $OBS_API_KEY" \
      -H "Content-Type: application/json" \
      -d '{"level":"error","category":"system","message":"CI job failed","appId":"ci","payload":{"job":"${{ github.job }}","run_id":"${{ github.run_id }}"}}'
```

## 预期输出

`POST` 返回 200；Console 或 `POST /v1/query` 可查到。

## FAQ

1. **401** — 检查 secret 与 Hub `OBS_AUTH` 配置，见 [07-ingest-rejected](../troubleshooting/07-ingest-rejected.md)。
2. **CI 无法访问内网 Hub** — 公网隧道，或仅写 Actions 日志 + Sidecar 汇聚。
3. **宿主 `/api/logs` 部署** — 见 [`docs/hosts/toonflow/`](../../../../docs/hosts/toonflow/)。
