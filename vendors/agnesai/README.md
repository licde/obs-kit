# Agnes AI vendor pack

Diagnosis-only knowledge for `vendorId=agnesai` logs.

- OpenAPI: external Agnes API (not hub routes)
- Playbooks: rate limit, auth, local reference images, poll timeout
- Query: `POST /v1/query` with `{ "vendorId": "agnesai" }`
- Diagnose: `POST /v1/diagnose` with a `traceId` from those events
