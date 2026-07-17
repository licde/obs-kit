# 安装 @obs/sdk

在独立应用或工具链中引用 obs-kit 包。

## 适用场景

- 本仓库本地开发：`npm install --prefix packages/*`
- 其他项目：`file:` 路径或 git 依赖（见下方）
- 仅浏览器上报：安装 `@obs/browser`
- 独立事件中心：运行 `@obs/hub`

宿主（如 Toonflow）薄集成说明见 [`docs/hosts/toonflow/`](../../../../docs/hosts/toonflow/)。

## 前置条件

- Node.js ≥ 18
- TypeScript 项目推荐 ≥ 5.0
- Windows 下本仓库按包分别 `npm install`（见根 `.npmrc` 说明）

## 安装方式

### 1. 本仓库（推荐开发）

```bash
git clone git@github.com:licde/obs-kit.git
cd obs-kit
npm run install:all
# 或
npm install --prefix packages/sdk
npm install --prefix packages/browser
npm install --prefix packages/hub
```

### 2. file: 本地路径（宿主联调）

```json
{
  "dependencies": {
    "@obs/sdk": "file:../obs-kit/packages/sdk",
    "@obs/browser": "file:../obs-kit/packages/browser"
  }
}
```

### 3. git 依赖

```json
{
  "dependencies": {
    "@obs/sdk": "git+ssh://git@github.com:licde/obs-kit.git#master:packages/sdk",
    "@obs/browser": "git+ssh://git@github.com:licde/obs-kit.git#master:packages/browser"
  }
}
```

> 子路径 git 依赖因包管理器而异；不稳定时用 `file:` 或后续 npm publish。

### 4. 未来 npm publish（规划中）

```bash
npm install @obs/sdk @obs/browser
```

子路径导出：

```typescript
import { traceMiddleware } from "@obs/sdk/express";
import { createAiSdkAdapter } from "@obs/sdk/ai-sdk";
import { createFromPreset } from "@obs/sdk/presets";
```

### 5. CLI 初始化

```bash
npm run obs:init
# 或
npm run init --prefix packages/cli
```

生成 `obs.config.json`、`.env.obs.example`。

### 6. 验证

```typescript
import { createObservability, createStdoutSink } from "@obs/sdk";

const obs = createObservability({ appId: "install-test", logDir: "./logs" });
obs.registerSink(createStdoutSink());
await obs.log({ level: "info", category: "system", message: "install ok" });
```

```bash
npm test --prefix packages/sdk
```

## Hub 快速验证

```bash
npm start --prefix packages/hub
curl -X POST http://localhost:4319/v1/ingest \
  -H "Content-Type: application/json" \
  -d "{\"level\":\"info\",\"category\":\"system\",\"message\":\"hi\",\"appId\":\"demo\"}"
```

OpenAPI：[`docs/api/openapi.yaml`](../../../../docs/api/openapi.yaml)

## FAQ

**Q：`@obs/browser` 能在 Node 里用吗？**  
依赖 `window` / `sessionStorage`，仅浏览器（或自行适配的小程序）。Node 用 `@obs/sdk` 或 HTTP ingest。

**Q：和旧宿主 `/api/logs` 什么关系？**  
见 [`docs/hosts/toonflow/migration.md`](../../../../docs/hosts/toonflow/migration.md)。
