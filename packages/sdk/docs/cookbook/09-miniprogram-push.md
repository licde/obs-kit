# 小程序 Push

微信小程序通过 `wx.request` 向独立 Hub ingest 推送客户端事件。

## 适用场景

- 无法嵌入 Node SDK，只能 HTTP
- 与 Python/Go Push 同一套 ingest 契约

## 示例

```javascript
function obsIngest(event) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: "https://your-hub.example.com/v1/ingest",
      method: "POST",
      header: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + (wx.getStorageSync("obs_token") || ""),
      },
      data: {
        level: event.level || "error",
        category: "client",
        message: String(event.message || "").slice(0, 500),
        appId: "miniprogram",
        traceId: event.traceId,
        module: event.module || "mini",
      },
      success: (res) => (res.statusCode < 300 ? resolve(res.data) : reject(res)),
      fail: reject,
    });
  });
}

wx.onError((msg) => {
  void obsIngest({ level: "error", message: msg });
});
```

## FAQ

**Q：合法域名？**  
需在小程序后台配置 Hub 请求域名；本地调试可用开发者工具不校验合法域名。
