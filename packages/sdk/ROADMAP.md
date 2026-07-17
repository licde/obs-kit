# Roadmap

## v1.0.0（当前）

- `@obs/sdk` 内核 + `@obs/browser` + `@obs/cli`
- 独立 `@obs/hub`（SQLite + `/v1` + console）
- Playbook / Recommender MVP
- 文档分层：Hub SSOT + `docs/hosts/*` 可选宿主指南

## v1.1

- Console UX（虚拟滚动、快捷检索）
- JSONL → SQLite 重建工具
- 推荐反馈持久化
- 去掉 browser 对旧 host trace key 的双读（major 前可保留）

## v2.0

- OTLP 一等公民
- 多实例汇聚 Dashboard
- AI 助手（可选 LLM）
- npm 公开发布（可选）
