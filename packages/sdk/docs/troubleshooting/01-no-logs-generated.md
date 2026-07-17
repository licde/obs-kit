# 没有日志产出

控制台 stdout、JSONL 文件与 Hub 上都看不到任何事件。

## 排查

1. 未调用 `registerSink`，事件无处可写
2. `OBS_ENABLED=false` 或 switches `enabled: false`
3. `level` 阈值过高（例如高于 `info`）
4. `categories.http/client/...` 等开关为 `false`
5. Hub URL / 鉴权失败时，stderr 可能出现 `[ @obs/browser ] ingest failed`

## 最小复现

```typescript
const obs = createObservability({ appId: "probe", logDir: "./logs" });
obs.registerSink(createStdoutSink());
await obs.log({ level: "info", category: "system", message: "probe" });
```

```bash
npm start --prefix packages/hub
curl -X POST http://localhost:4319/v1/ingest \
  -H "Content-Type: application/json" \
  -d '{"level":"info","category":"system","message":"probe","appId":"demo"}'
```

## FAQ

**Q：查不到 DB 里的历史日志？**  
embed 宿主路径说明见 [`docs/hosts/toonflow/`](../../../../docs/hosts/toonflow/)。
