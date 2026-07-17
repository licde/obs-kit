/**
 * 浏览器 SPA 示例：配合 @obs/browser
 * 在 Vite/Vue 项目 main.ts 中参考此文件
 */
import {
  createBrowserReporter,
  installGlobalErrorHandlers,
  axiosTraceInterceptor,
} from "@obs/browser";

export function setupObservabilityBrowser(getToken: () => string) {
  createBrowserReporter({
    // Point at Obs Hub (or your host reverse-proxy to /v1/ingest)
    ingestUrl: process.env.OBS_HUB_URL || "http://localhost:4319/v1/ingest",
    getToken,
    appModule: "demo-web",
  });
  installGlobalErrorHandlers("spa");
  return axiosTraceInterceptor();
}

// axios 用法:
// const { onFulfilled, onRejected } = setupObservabilityBrowser(() => localStorage.getItem("token")!);
// axios.interceptors.response.use(onFulfilled, onRejected);
