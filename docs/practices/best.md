# Best practices — production baseline

| Practice | How in obs-kit |
|----------|----------------|
| W3C Trace Context | `traceMiddleware` parses `traceparent`; clients read `X-Trace-Id` |
| schemaVersion | `LogEvent.schemaVersion = 1` |
| PII redact | profiles `balanced` / `secure` enable `features.redact` |
| Sampling + backpressure | WriteQueue; `/v1/health` exposes `dropped`, `queueDepth` |
| Batch writes | SQLite transaction batch; `POST /v1/ingest/batch` |
| Indexes | `ts`, `traceId`, `errorFingerprint`, `(level,category,ts)`, `appId` |
| List projection | `/v1/query` omits payload unless `includePayload: true` |
| Idempotent ingest | unique `eventId` |
| Retention | `retentionDays` + `POST /v1/maintenance/purge` |
| Auth | `OBS_AUTH=apikey` + `OBS_API_KEY` in production |
| Contract SSOT | `docs/api/openapi.yaml` (hub only) |
| Ready probe | `/v1/ready` |

Optional later: OTLP export sink, Docker Compose.
