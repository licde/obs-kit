# @obs/sdk docs

## Source of truth (repo root)

- [Practices](../../../docs/practices/simple.md) · [best](../../../docs/practices/best.md) · [smart](../../../docs/practices/smart.md)
- [Hub OpenAPI](../../../docs/api/openapi.yaml) — `http://localhost:4319` `/v1`
- [Package boundary](../../../docs/architecture/boundary.md)

## In this tree

| Path | Role |
|------|------|
| [quickstart/](./quickstart/) | Express / Electron / Python / Go / Browser / Sidecar |
| [cookbook/](./cookbook/) | Patterns |
| [troubleshooting/](./troubleshooting/) | Common failures |
| [migration/npm-install.md](./migration/npm-install.md) | Install from licde/obs-kit |
| [operations/ci-integration.md](./operations/ci-integration.md) | CI → Hub |
| [architecture/boundary.md](./architecture/boundary.md) | Publish boundary |
| [api/](./api/) | Points at Hub OpenAPI + query examples |
| [adr/](./adr/) | Architecture decisions |

## Optional host integration

Toonflow-style embed (`/api/logs`, JWT): [`docs/hosts/toonflow/`](../../../docs/hosts/toonflow/)

## Defaults

- Hub: `http://localhost:4319`
- Env: `OBS_HUB_URL`, `OBS_TOKEN` / `OBS_API_KEY`
- Browser trace key: `obs_last_trace_id`
