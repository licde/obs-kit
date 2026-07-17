# 生产环境结构化日志清单

上线前按下列清单核对 SDK / Hub，避免噪声与密钥泄漏。

## 清单

1. **级别**：生产默认 `info`/`warn`，排障再开 `debug`
2. **脱敏**：开启 redact（token、密钥、Authorization 等）
3. **类别**：保留 `http` 与关键 `error`；按需开 `ai_call`
4. **噪声**：默认关 `client`，或前端节流后再开
5. **Sink**：至少 file 或 Hub；stdout 仅调试
6. **鉴权**：对外 Hub 设 `OBS_AUTH=apikey`
7. **链路**：全程透传 `X-Trace-Id`

## 示例

```typescript
const obs = createFromPreset("secure", { appId: "prod-api", logDir: "./logs" });
obs.updateSwitches({
  level: "info",
  categories: { http: true, client: false, ai_call: true },
});
```

## FAQ

**Q：JSONL 与 Hub 都要吗？**  
常见做法是 file sink + push sink；按合规与容量二选一亦可。
