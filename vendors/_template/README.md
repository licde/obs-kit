# Vendor knowledge pack template

1. Copy this directory to `vendors/<vendorId>/`
2. Fill `openapi.yaml` with the **external** vendor API (not the obs hub)
3. Map status/message → `errorCategory` in `error-map.json`
4. Add vendor-specific diagnosis text in `playbooks.json`
5. Restart hub — `GET /v1/vendors` should list the pack

Hub never proxies vendor HTTP; packs are diagnosis-only.
