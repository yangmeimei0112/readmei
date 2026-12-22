// Vercel Function：/api/backup（雲端備份 v2.3.0）
// 核心邏輯在 lib/backup-core.js（可單元測試）；本檔只做 Node req/res 轉接。
// 伺服器只存密文與雜湊，備份內容在裝置上加密（端對端加密）。

import { createBackupService, BACKUP_MAX_BODY_BYTES } from "../lib/backup-core.js";

const service = createBackupService();

export default async function handler(req, res) {
  const headers = {};
  for (const [key, value] of Object.entries(req.headers ?? {})) {
    headers[key.toLowerCase()] = Array.isArray(value) ? value.join(", ") : value;
  }
  let bodyText = "";
  if (req.method === "POST") {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > BACKUP_MAX_BODY_BYTES) {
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
    url: req.url ?? "/api/backup",
    headers,
    bodyText,
  });
  res.statusCode = result.status;
  for (const [key, value] of Object.entries(result.headers)) {
    res.setHeader(key, value);
  }
  res.end(result.body);
}
