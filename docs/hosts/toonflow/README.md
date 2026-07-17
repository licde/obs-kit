# Host integration: Toonflow

This folder documents **optional host glue** when embedding `@obs/*` inside a Toonflow-style app. It is **not** the Obs Hub contract.

| Contract | Location |
|----------|----------|
| Hub SSOT (`/v1`, port 4319) | [`docs/api/openapi.yaml`](../../api/openapi.yaml) |
| Host REST (`/api/logs`, JWT, `:10588`) | [`openapi.yaml`](./openapi.yaml) in this folder |

## Principles

1. **`@obs/sdk` / `@obs/browser` / `@obs/cli` / `@obs/hub` stay zero host dependency** — no `o_*` tables, no host JWT helpers inside packages.
2. **Thin glue lives in the host repo** — bootstrap, DB adapter, `/api/logs` routes, settings (`o_setting`), event-center UI.
3. **Two deployment modes** (can coexist):
   - **Embed**: SDK writes host storage; host exposes its own REST (see host OpenAPI).
   - **Push**: processes / browsers POST to standalone `@obs/hub` at `/v1/ingest`.

## Docs in this folder

- [openapi.yaml](./openapi.yaml) — historical host + vendor reference API
- [migration.md](./migration.md) — install from `licde/obs-kit`, dual-read keys, path mapping

## See also

- [Package boundary](../../../packages/sdk/docs/architecture/boundary.md)
- [Practices](../../practices/simple.md)
