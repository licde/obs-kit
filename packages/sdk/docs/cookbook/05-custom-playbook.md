# 自定义 Playbook

为 diagnose 注册业务专属匹配规则与处置步骤。

## 适用场景

- 按 `errorCategory` / `vendorId` 绑定内部 runbook
- 扩展默认 rate_limit 等建议

## 示例

```typescript
import { registerPlaybook } from "@obs/sdk";

registerPlaybook({
  id: "pb_custom_quota",
  match: (e) => e.payload?.errorCategory === "quota_exceeded",
  title: "配额超限",
  steps: ["核对套餐用量", "申请扩容", "临时降并发"],
});
```

验证：

```bash
curl -s -X POST http://localhost:4319/v1/diagnose \
  -H "Content-Type: application/json" \
  -d '{"traceId":"<id>"}'
```

## FAQ

**Q：playbook 注册在哪侧？**  
SDK 进程内注册；Hub 若独立部署，需在跑 `@obs/sdk` analyze 的一侧注册。
