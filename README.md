# obs-kit

Neutral observability kit: structured logging, tracing, diagnosis, and a standalone event hub.

**Repository:** [github.com/licde/obs-kit](https://github.com/licde/obs-kit)  
**License:** Apache-2.0

## Packages

| Package | Role |
|---------|------|
| `@obs/sdk` | Node SDK (embed) |
| `@obs/browser` | Browser reporter |
| `@obs/cli` | `obs-init` scaffolding |
| `@obs/hub` | SQLite hub + `/v1` API + console |

> On Windows, packages install independently (no workspace symlinks).

## Quick start

```bash
git clone git@github.com:licde/obs-kit.git
cd obs-kit
npm install --prefix packages/sdk
npm install --prefix packages/hub
npm start --prefix packages/hub
# or from repo root after install:
npm run hub
```

Console: http://localhost:4319/console/

Push an event:

```bash
curl -X POST http://localhost:4319/v1/ingest \
  -H "Content-Type: application/json" \
  -d "{\"level\":\"info\",\"category\":\"system\",\"message\":\"hi\",\"appId\":\"demo\"}"
```

See [`.env.obs.example`](.env.obs.example) for `OBS_*` variables.

## Practices

- [Simple](docs/practices/simple.md)
- [Best](docs/practices/best.md)
- [Smart](docs/practices/smart.md)

## Integrating a host (e.g. Toonflow)

Core packages stay host-agnostic. Optional embed guides, legacy `/api/logs` OpenAPI, and migration notes:

- [`docs/hosts/toonflow/`](docs/hosts/toonflow/)
- [Package boundary](docs/architecture/boundary.md)

## Vendor packs

See `vendors/_template` and example `vendors/agnesai` (external API as diagnosis object, not hub routes).

## API

[docs/api/openapi.yaml](docs/api/openapi.yaml) — Hub `/v1` (SSOT)

## Layout

```
packages/sdk|browser|cli|hub
vendors/<vendorId>/
apps/console/
docs/
  api/           Hub OpenAPI
  hosts/         Optional host integration guides
  archive/       Historical design notes
  practices/
```
