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
