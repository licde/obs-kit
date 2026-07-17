# Go Push 上报

Go 微服务或 CLI 通过 `net/http` 向 Obs Hub 注入结构化日志。

## 适用场景

- Go 网关 / 定时任务需与 Node 应用统一检索
- 容器内无 Node，仅需轻量 HTTP 客户端
- 与 Python Push、Sidecar 共用 ingest API

## 前置条件

- Go 1.20+
- Hub 运行中；鉴权时注入 `OBS_TOKEN` / `OBS_API_KEY`

## 完整代码

与 [`examples/go-ingest/main.go`](../../examples/go-ingest/main.go) 一致：

```go
package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
)

func main() {
	ingest := os.Getenv("OBS_HUB_URL")
	if ingest == "" {
		ingest = "http://localhost:4319/v1/ingest"
	}
	token := os.Getenv("OBS_TOKEN")
	if token == "" {
		token = os.Getenv("OBS_API_KEY")
	}
	event := map[string]any{
		"level":    "error",
		"category": "system",
		"message":  "simulated failure from go",
		"traceId":  "demo-trace-go",
		"appId":    "demo",
	}
	body, _ := json.Marshal(event)
	req, _ := http.NewRequest("POST", ingest, bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		panic(err)
	}
	defer res.Body.Close()
	fmt.Println("status", res.StatusCode)
}
```

```bash
export OBS_HUB_URL=http://localhost:4319/v1/ingest
go run packages/sdk/examples/go-ingest/main.go
```

查询：

```bash
curl -s -X POST http://localhost:4319/v1/query \
  -H "Content-Type: application/json" \
  -d '{"traceId":"demo-trace-go","limit":10}'
```

## FAQ

**Q1：401？**  
检查 Bearer token 与 Hub `OBS_AUTH`（见 [02-auth-401](../troubleshooting/02-auth-401.md)）。

**Q2：字段定义？**  
[`docs/api/openapi.yaml`](../../../../docs/api/openapi.yaml) 的 `LogIngestRequest`。
