# 切换开关与 Profile

按环境动态调整日志级别、类别开关，或整包切换 Profile。

## 适用场景

- 线上默认 `balanced`，临时排障切到 `debug`
- 关掉 `file` transport，只保留 stdout / hub push
- 按租户或任务覆盖局部 Profile

## 前置条件

- 已创建 `Observability` 实例
- 了解内置 Profile：`balanced` | `secure` | `performance` | `debug`（见 `packages/sdk/src/profiles.ts`）

## 示例

```typescript
import { createObservability, createFromPreset } from "@obs/sdk";

const obs = createFromPreset("balanced", { appId: "demo", logDir: "./logs" });

// 运行时覆盖；bootstrap 也可用 OBS_PROFILE / OBS_ENABLED
obs.updateSwitches({
  enabled: true,
  level: "debug",
  categories: { client: true, http: true },
});
```

```bash
export OBS_PROFILE=debug
export OBS_ENABLED=true
```

## 预期输出

之后 `obs.log` 按新开关生效；stdout/file 能看到更细级别事件。

## FAQ

**Q1：宿主侧怎么改开关？**  
产品内嵌时通常走宿主 settings UI，见 [`docs/hosts/toonflow/`](../../../../docs/hosts/toonflow/)。

**Q2：改 Hub 配置够吗？**  
Profile 主要影响 SDK 侧过滤；Hub 只负责接收与查询。
