# Architecture

`@obs/sdk` is a zero-host-dependency observability SDK.

Layers: collect → process (redact / fingerprint / sample) → store (JSONL / injected SQLite) → analyze (playbook / recommend) → expose (via `@obs/hub` API / console / ingest).

## Related

- Root boundary: [`docs/architecture/boundary.md`](../../docs/architecture/boundary.md)
- Hub OpenAPI: [`docs/api/openapi.yaml`](../../docs/api/openapi.yaml)
- Practices: [`docs/practices/`](../../docs/practices/)
- Optional host guides: [`docs/hosts/toonflow/`](../../docs/hosts/toonflow/)
