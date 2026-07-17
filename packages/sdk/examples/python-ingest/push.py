"""Push mode: POST a structured event to Obs Hub /v1/ingest."""
import os
import json
import urllib.request

INGEST = os.environ.get("OBS_HUB_URL", "http://localhost:4319/v1/ingest")
TOKEN = os.environ.get("OBS_TOKEN", os.environ.get("OBS_API_KEY", ""))

event = {
    "level": "error",
    "category": "ai_call",
    "message": "simulated vendor failure",
    "vendorId": "agnesai",
    "traceId": "demo-trace-python",
    "appId": "demo",
    "payload": {"errorCategory": "rate_limit"},
}

req = urllib.request.Request(
    INGEST,
    data=json.dumps(event).encode("utf-8"),
    headers={"Content-Type": "application/json", "Authorization": f"Bearer {TOKEN}"},
    method="POST",
)
with urllib.request.urlopen(req) as resp:
    print(resp.status, resp.read().decode())
