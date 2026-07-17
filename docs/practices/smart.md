# Smart practices — explainable automation

Rules first; LLM optional (`aiAssistant` opt-in).

| Capability | Endpoint / module |
|------------|-------------------|
| Error fingerprint clusters | `errorFingerprint` + `POST /v1/similar` |
| Playbook diagnosis | `POST /v1/diagnose` + `vendors/<id>/playbooks.json` |
| Vendor knowledge packs | `GET /v1/vendors` — OpenAPI as diagnosis input, never proxied |
| Burst / rate-limit rules | SDK `analyze/rules` |
| Vendor health score | `POST /v1/aggregate` |
| Recommendations | `GET /v1/recommend/list` (includes backpressure tip when `dropped > 0`) |

Every diagnosis should include `playbookId` and confidence when available.
