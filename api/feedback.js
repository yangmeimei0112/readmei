// Vercel Function：/api/feedback（網頁版回饋送出＋錯誤自動回報＋
// 主版收件匣擁有者讀取）
// 核心邏輯在 lib/feedback-core.js（可單元測試）；本檔只做 Node req/res 轉接。
// 環境變數見 lib/feedback-core.js 檔頭與 README「網頁版回饋 API」一節。

import { createFeedbackService, ERROR_REPORT_MAX_BODY_BYTES } from "../lib/feedback-core.js";

const service = createFeedbackService();

export default async function handler(req, res) {
  const headers = {};
  for (const [key, value] of Object.entries(req.headers ?? {})) {
    headers[key.toLowerCase()] = Array.isArray(value) ? value.join(", ") : value;
  }
  let bodyText = "";
  if (req.method === "POST") {
    // 串流讀取並在超過絕對上限時立即中止，避免大 body 佔用記憶體。
    // 絕對上限為錯誤回報的 32 KiB（stackTrace 較長）；一般回饋 submit 與
    // owner 動作的 8 KiB 上限由核心依 action 再收緊。
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > ERROR_REPORT_MAX_BODY_BYTES) {
        res.statusCode = 413;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end(JSON.stringify({ ok: false, error: "body_too_large" }));
        req.destroy?.();
        return;
      }
      chunks.push(chunk);
    }
    bodyText = Buffer.concat(chunks).toString("utf8");
  }
  const result = await service.handle({
    method: req.method ?? "GET",
    url: req.url ?? "/api/feedback",
    headers,
    bodyText,
  });
  res.statusCode = result.status;
  for (const [key, value] of Object.entries(result.headers)) {
    res.setHeader(key, value);
  }
  res.end(result.body);
}
