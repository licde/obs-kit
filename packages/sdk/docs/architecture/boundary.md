# 包边界说明（publish-boundary）

## 独立包（零宿主业务依赖）

| 包 | 允许 | 禁止 |
|----|------|------|
| `@obs/sdk` | Node 标准库、LogEvent、Transport、adapters | `import "@/"`、宿主 Knex、`o_*` 表 |
| `@obs/browser` | 浏览器 API、fetch ingest | Node 专有模块 |
| `@obs/cli` | 读写 cwd 配置文件 | 业务 DB |
| `@obs/hub` | SQLite、Express `/v1`、console | 宿主 JWT / `o_setting` |

## 契约分层

| 层 | 位置 | 说明 |
|----|------|------|
| Hub API SSOT | [`docs/api/openapi.yaml`](../../../../docs/api/openapi.yaml) | `:4319` `/v1` |
| 可选宿主指南 | [`docs/hosts/toonflow/`](../../../../docs/hosts/toonflow/) | `/api/logs`、JWT、embed 胶水 |
| 历史设计 | [`docs/archive/`](../../../../docs/archive/) | 非 SSOT |

## 宿主胶水（仅宿主应用仓）

典型职责（示例名，不在本仓实现）：

| 路径（宿主） | 职责 |
|--------------|------|
| `src/observability/bootstrap.ts` | 路径、env、早期 sink |
| `src/observability/store.ts` | 注入 DB 写入回调 |
| `src/routes/logs/*` | 宿主 REST / JWT |
| Web 事件中心 | 消费 Hub 或宿主 OpenAPI |

**规则：** 新内核能力进 `@obs/*`；仅宿主特有的表结构 / JWT / UI 留在宿主仓。接入步骤见 [migration.md](../../../../docs/hosts/toonflow/migration.md)。
