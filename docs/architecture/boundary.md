# Package boundary

## Independent packages (zero host business deps)

| Package | Allowed | Forbidden |
|---------|---------|-----------|
| `@obs/sdk` | Node stdlib, LogEvent, transports, adapters | Host path aliases, host DB schemas |
| `@obs/browser` | Browser APIs, fetch ingest | Node-only modules |
| `@obs/cli` | Scaffold config in cwd | Business DB |
| `@obs/hub` | SQLite, Express `/v1`, console | Host JWT / settings tables |

## Contracts

| Layer | Path |
|-------|------|
| Hub OpenAPI SSOT | [`docs/api/openapi.yaml`](../api/openapi.yaml) |
| Optional host guides | [`docs/hosts/toonflow/`](../hosts/toonflow/) |
| Archive | [`docs/archive/`](../archive/) |

## Host glue

Lives in the **host application repository** (bootstrap, DB adapter, auth routes, UI). obs-kit packages remain reusable across hosts.

See also [`packages/sdk/docs/architecture/boundary.md`](../../packages/sdk/docs/architecture/boundary.md).
