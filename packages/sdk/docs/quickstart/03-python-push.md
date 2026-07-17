# Python Push 上报

异构 Python 脚本/服务通过 HTTP 将日志推送到 Obs Hub。

## 适用场景

- Python 批处理、Worker、Notebook 需集中查看失败
- 无法嵌入 Node SDK，只需单向 Push
- 与 Go / Sidecar 共用 `POST /v1/ingest`

## 前置条件

- `@obs/hub` 已启动（默认 `http://localhost:4319`）
- 如启用鉴权，设置 `OBS_TOKEN` 或 `OBS_API_KEY`

## 完整代码

与 [`examples/python-ingest/push.py`](../../examples/python-ingest/push.py) 一致：

```python
"""Push mode: POST to Obs Hub /v1/ingest."""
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
```

运行：

```bash
export OBS_HUB_URL=http://localhost:4319/v1/ingest
export OBS_TOKEN="<optional>"
python packages/sdk/examples/python-ingest/push.py
```

必填字段：`level`、`category`、`message`（见 [Hub OpenAPI](../../../../docs/api/openapi.yaml)）。

## 预期输出

终端 `200`；Console 或 `POST /v1/query` 可筛 `traceId=demo-trace-python`。

## FAQ

**Q1：`category` 合法值？**  
`http | ai_call | vendor | system | task | client | audit`

**Q2：高吞吐？**  
`POST /v1/ingest/batch`，或 Sidecar（见 [06-sidecar-tail](./06-sidecar-tail.md)）。

**Q3：推到宿主 `/api/logs`？**  
见 [`docs/hosts/toonflow/migration.md`](../../../../docs/hosts/toonflow/migration.md)。
