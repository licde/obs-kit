# Migrating a Toonflow-style host to obs-kit

## Install packages from this repo

Clone or depend on [licde/obs-kit](https://github.com/licde/obs-kit):

```bash
git clone git@github.com:licde/obs-kit.git
cd obs-kit
npm install --prefix packages/sdk
npm install --prefix packages/browser
npm install --prefix packages/hub
```

In a host `package.json` (local path example):

```json
{
  "dependencies": {
    "@obs/sdk": "file:../obs-kit/packages/sdk",
    "@obs/browser": "file:../obs-kit/packages/browser"
  }
}
```

Or git (pin a tag when you cut releases):

```json
{
  "dependencies": {
    "@obs/sdk": "git+ssh://git@github.com:licde/obs-kit.git#master:packages/sdk"
  }
}
```

> Subpath git installs vary by package manager; prefer `file:` for local dual-repo work, or publish npm later.

## Browser compatibility (migration window)

| Item | Current | Legacy (dual-read) |
|------|---------|-------------------|
| `sessionStorage` trace key | `obs_last_trace_id` | `toonflow_last_trace_id` (read only) |
| Global error hook | `__obsReportError` | `__toonflowReportError` (fallback) |

`setLastTraceId` writes **only** the new key. Remove legacy dual-read in the next **major** of `@obs/browser`.

## Env vars

| Obs kit / Hub | Host legacy (document only) |
|---------------|-----------------------------|
| `OBS_HUB_URL` (e.g. `http://localhost:4319/v1/ingest`) | `TOONFLOW_LOG_INGEST` → `:10588/api/logs/ingest` |
| `OBS_TOKEN` / `OBS_API_KEY` | Host JWT / `TOONFLOW_TOKEN` |

## API path mapping (conceptual)

| Hub (`@obs/hub`) | Typical host embed |
|------------------|--------------------|
| `POST /v1/ingest` | `POST /api/logs/ingest` |
| `POST /v1/ingest/batch` | `POST /api/logs/ingest/batch` |
| `POST /v1/query` | `POST /api/logs/query` |
| `GET /v1/trace/:id` | `GET /api/logs/trace/:id` |
| `POST /v1/diagnose` | host diagnose route |

Same `LogEvent` shape; auth and storage differ (Hub API key vs host JWT / DB).

## Host glue checklist

Keep in the **host** application, not in obs-kit packages:

- [ ] `bootstrap` — paths, early sink, feature flags
- [ ] SQLite / Knex adapter for `o_log_events` (if embed)
- [ ] JWT middleware for `/api/logs/*`
- [ ] Settings sync (`o_setting` or config file)
- [ ] Web event center UI consuming host or Hub OpenAPI

See [README.md](./README.md) and [openapi.yaml](./openapi.yaml).
