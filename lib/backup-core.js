// 讀咩 ReadMei 雲端備份 API 核心（v2.3.0）
//
// 架構：網頁版／APK 在裝置上以 AES-256-GCM 加密備份後，POST 同網域
// /api/backup → Vercel Function（本檔）→ Neon Postgres。
// 伺服器只存密文、IV、被同步碼／密碼包裹的主金鑰（wrapped key），
// 以及同步碼／密碼衍生的 lookup 雜湊與 auth 雜湊；不存同步碼原文、
// 不存密碼、不存金鑰，開發者無法讀取備份內容（端對端加密）。
//
// 認證模型：持有同步碼（或備份密碼）＝持有鑰匙。前端以 PBKDF2 衍生
// lookupId（索引）與 authToken（證明），伺服器只存 authToken 的
// SHA-256 雜湊；資料庫外洩也反推不出同步碼／密碼或 authToken。
// 查無備份與 auth 錯誤回同一種 404，不區分，避免被拿來探測。
//
// 限流（計數查 DB，serverless 無記憶體狀態）：
// - 開啟備份（create）：同來源 IP（HMAC 雜湊）每日 5 次、全域每日 200 次。
//   若環境變數 BACKUP_REQUIRE_TURNSTILE=1，另要求 Turnstile 驗證通過。
// - 還原／查版本 auth 失敗：同來源 10 分鐘 10 次、每日 30 次，超過 429。
// - 自動上傳：每份備份每日上限 50 次（防濫用安全閥，Asia/Taipei 日期），
//   超過回 429 daily_limit，前端保留待上傳、隔天自動補傳。
// 保留：每份備份留最近 3 個版本；1 年未更新自動刪除。
// 大小：單份密文上限 2 MiB（base64 約 2.8M 字元），防濫用當檔案空間。
//
// 額度提醒：上傳／開啟後順手檢查 Neon 資料庫用量（pg_database_size），
// 達免費額度（BACKUP_QUOTA_BYTES，預設 512 MiB）70%／90% 時，寫入
// 一筆 category="system:quota" 到回饋收件匣（web_feedback），7 天內
// 同門檻不重複。若設定 QUOTA_ALERT_WEBHOOK_URL 另 POST 通知該網址；
// 目前沒有現成寄信管道（無 SMTP 設定），寄信提醒待接 webhook／郵件
// 服務後啟用，收件匣提醒先行。Vercel Cron 每日呼叫
// GET /api/backup?action=quota-check（帶 CRON_SECRET）也會檢查。
//
// 環境變數（只在 Vercel 後台設定）：
//   DATABASE_URL              Neon 連線字串（與回饋 API 共用）
//   FEEDBACK_HASH_SECRET      IP HMAC 鹽（與回饋 API 共用，≥32 字元）
//   TURNSTILE_SECRET_KEY      （選）BACKUP_REQUIRE_TURNSTILE=1 時必填
//   BACKUP_REQUIRE_TURNSTILE  （選）"1" 時開啟備份需 Turnstile
//   BACKUP_QUOTA_BYTES        （選）額度上限位元組，預設 512 MiB
//   QUOTA_ALERT_WEBHOOK_URL   （選）額度提醒 webhook
//   CRON_SECRET               （選）Vercel Cron 呼叫 quota-check 的密鑰
//
// 本檔可注入 env／query／fetch／now 單元測試（tests/backup-api.test.ts）。

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import {
  createNeonQuery, isAllowedOrigin,
  SCHEMA_STATEMENTS as FEEDBACK_SCHEMA,
  ERROR_CATEGORY_MIGRATION,
} from "./feedback-core.js";

export const BACKUP_MAX_BODY_BYTES = 3 * 1024 * 1024;
export const BACKUP_MAX_CIPHERTEXT_CHARS = Math.ceil((2 * 1024 * 1024 * 4) / 3) + 8;
export const BACKUP_DAILY_UPLOAD_LIMIT = 50;
export const BACKUP_HISTORY_KEEP = 3;
export const BACKUP_RETENTION_MS = 365 * 24 * 60 * 60_000;
export const QUOTA_ALERT_THRESHOLDS = [70, 90];
export const DEFAULT_QUOTA_BYTES = 512 * 1024 * 1024;

export const BACKUP_SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS cloud_backups (
     id BIGSERIAL PRIMARY KEY,
     lookup_id TEXT NOT NULL UNIQUE,
     auth_hash TEXT NOT NULL,
     wrapped_key JSONB NOT NULL,
     pw_lookup_id TEXT UNIQUE,
     pw_auth_hash TEXT,
     pw_wrapped_key JSONB,
     upload_day DATE,
     upload_count INT NOT NULL DEFAULT 0,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS cloud_backup_versions (
     id BIGSERIAL PRIMARY KEY,
     backup_id BIGINT NOT NULL REFERENCES cloud_backups(id) ON DELETE CASCADE,
     seq BIGINT NOT NULL,
     ciphertext TEXT NOT NULL,
     iv TEXT NOT NULL,
     meta JSONB NOT NULL DEFAULT '{}'::jsonb,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     UNIQUE (backup_id, seq)
   )`,
  "CREATE INDEX IF NOT EXISTS idx_cloud_backup_versions_backup_seq ON cloud_backup_versions (backup_id, seq DESC)",
  "CREATE INDEX IF NOT EXISTS idx_cloud_backups_updated ON cloud_backups (updated_at)",
  `CREATE TABLE IF NOT EXISTS cloud_backup_attempts (
     id BIGSERIAL PRIMARY KEY,
     source_hash TEXT NOT NULL,
     kind TEXT NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  "CREATE INDEX IF NOT EXISTS idx_cloud_backup_attempts_source ON cloud_backup_attempts (source_hash, kind, created_at DESC)",
];

const LOOKUP_RE = /^[0-9a-f]{64}$/;
const B64_RE = /^[A-Za-z0-9+/=_-]+$/;

function sha256Hex(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}
function hmacHex(secret, text) {
  return createHmac("sha256", secret).update(text, "utf8").digest("hex");
}
function timingSafeEqualHex(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  try {
    return timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
  } catch {
    return false;
  }
}
function jsonResponse(status, obj, extraHeaders = {}) {
  return {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
    body: JSON.stringify(obj),
  };
}
function clientIp(headers) {
  for (const key of ["x-vercel-forwarded-for", "x-real-ip", "x-forwarded-for"]) {
    const value = headers[key];
    if (typeof value === "string" && value.trim()) {
      return value.split(",")[0].trim().slice(0, 64);
    }
  }
  return "unknown";
}
/** Asia/Taipei 當地日期（YYYY-MM-DD），每日上傳上限以此切日。 */
export function taipeiDate(nowMs) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date(nowMs));
}

function validLookup(v) {
  return typeof v === "string" && LOOKUP_RE.test(v);
}
function validAuthToken(v) {
  return typeof v === "string" && v.length >= 32 && v.length <= 128 && B64_RE.test(v);
}
function validB64(v, maxChars) {
  return typeof v === "string" && v.length >= 8 && v.length <= maxChars && B64_RE.test(v);
}
function validWrappedKey(v) {
  return Boolean(v && typeof v === "object" && !Array.isArray(v)
    && validB64(v.iv, 64) && validB64(v.ct, 256));
}
function sanitizeMeta(raw) {
  const m = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const int = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0);
  const str = (v, max) => (typeof v === "string"
    ? v.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max) : "");
  return {
    books: int(m.books, 100000),
    exams: int(m.exams, 100000),
    exportedAt: str(m.exportedAt, 40),
    deviceLabel: str(m.deviceLabel, 40),
    appVersion: str(m.appVersion, 20),
  };
}

/** 額度百分比與應觸發的門檻（純函式，測試用）。 */
export function quotaThresholdHit(usedBytes, quotaBytes) {
  if (!Number.isFinite(usedBytes) || !Number.isFinite(quotaBytes) || quotaBytes <= 0) {
    return null;
  }
  const pct = (usedBytes / quotaBytes) * 100;
  let hit = null;
  for (const t of QUOTA_ALERT_THRESHOLDS) if (pct >= t) hit = t;
  return hit === null ? null : { threshold: hit, percent: Math.round(pct * 10) / 10 };
}

export function createBackupService(deps = {}) {
  const env = deps.env ?? process.env;
  const fetchImpl = deps.fetchImpl ?? fetch;
  const now = deps.now ?? (() => Date.now());
  let query = deps.query ?? null;
  let schemaReady = null;

  const configured = () => Boolean(
    env.DATABASE_URL
    && typeof env.FEEDBACK_HASH_SECRET === "string"
    && env.FEEDBACK_HASH_SECRET.length >= 32,
  );
  function getQuery() {
    if (!query) query = createNeonQuery(env.DATABASE_URL, fetchImpl);
    return query;
  }
  async function ensureSchema() {
    if (!schemaReady) {
      const q = getQuery();
      schemaReady = (async () => {
        if (typeof q.batch === "function") await q.batch(BACKUP_SCHEMA_STATEMENTS);
        else for (const stmt of BACKUP_SCHEMA_STATEMENTS) await q(stmt, []);
      })().catch((e) => { schemaReady = null; throw e; });
    }
    return schemaReady;
  }
  const sourceHashOf = (headers) =>
    hmacHex(env.FEEDBACK_HASH_SECRET, `cloud-backup:v1:ip:${clientIp(headers)}`);

  async function recordAttempt(sourceHash, kind) {
    try {
      await getQuery()(
        "INSERT INTO cloud_backup_attempts (source_hash, kind) VALUES ($1, $2)",
        [sourceHash, kind],
      );
    } catch { /* 記錄失敗不阻擋主流程 */ }
  }
  async function attemptCount(sourceHash, kind, sinceMs) {
    const rows = await getQuery()(
      `SELECT COUNT(*)::int AS n FROM cloud_backup_attempts
        WHERE source_hash = $1 AND kind = $2 AND created_at >= $3`,
      [sourceHash, kind, new Date(sinceMs).toISOString()],
    );
    return rows[0]?.n ?? 0;
  }
  /** 還原 auth 失敗限流：10 分鐘 10 次或每日 30 次 → 429。 */
  async function authFailureLimited(sourceHash) {
    const t = now();
    const [tenMin, day] = await Promise.all([
      attemptCount(sourceHash, "auth_fail", t - 10 * 60_000),
      attemptCount(sourceHash, "auth_fail", t - 24 * 60 * 60_000),
    ]);
    return tenMin >= 10 || day >= 30;
  }

  async function cleanupRetention() {
    try {
      await getQuery()(
        "DELETE FROM cloud_backups WHERE updated_at < $1",
        [new Date(now() - BACKUP_RETENTION_MS).toISOString()],
      );
      await getQuery()(
        "DELETE FROM cloud_backup_attempts WHERE created_at < $1",
        [new Date(now() - 2 * 24 * 60 * 60_000).toISOString()],
      );
    } catch { /* 下次再清 */ }
  }

  /** 依憑證找備份並驗 auth；找不到或 auth 錯回 null（不區分）。 */
  async function findAuthorized(body) {
    const kind = body.kind === "password" ? "password" : "code";
    if (!validLookup(body.lookupId) || !validAuthToken(body.authToken)) return null;
    const rows = kind === "password"
      ? await getQuery()(
        "SELECT * FROM cloud_backups WHERE pw_lookup_id = $1", [body.lookupId])
      : await getQuery()(
        "SELECT * FROM cloud_backups WHERE lookup_id = $1", [body.lookupId]);
    const row = rows[0];
    if (!row) return null;
    const expected = kind === "password" ? row.pw_auth_hash : row.auth_hash;
    if (!expected || !timingSafeEqualHex(sha256Hex(body.authToken), expected)) return null;
    return row;
  }
  async function latestVersion(backupId) {
    const rows = await getQuery()(
      `SELECT seq, iv, meta, created_at FROM cloud_backup_versions
        WHERE backup_id = $1 ORDER BY seq DESC LIMIT 1`,
      [backupId],
    );
    return rows[0] ?? null;
  }
  function versionInfo(v) {
    if (!v) return null;
    return {
      seq: Number(v.seq),
      createdAt: new Date(v.created_at).toISOString(),
      meta: typeof v.meta === "string" ? JSON.parse(v.meta) : (v.meta ?? {}),
    };
  }
  async function insertVersion(backupId, ciphertext, iv, meta) {
    const rows = await getQuery()(
      `INSERT INTO cloud_backup_versions (backup_id, seq, ciphertext, iv, meta)
       SELECT $1, COALESCE(MAX(seq), 0) + 1, $2, $3, $4::jsonb
         FROM cloud_backup_versions WHERE backup_id = $1
       RETURNING seq, created_at`,
      [backupId, ciphertext, iv, JSON.stringify(meta)],
    );
    // 只保留最近 3 份歷史
    await getQuery()(
      `DELETE FROM cloud_backup_versions
        WHERE backup_id = $1 AND seq <= (
          SELECT COALESCE(MAX(seq), 0) - $2 FROM cloud_backup_versions
           WHERE backup_id = $1)`,
      [backupId, BACKUP_HISTORY_KEEP],
    );
    return rows[0];
  }

  async function verifyTurnstile(token, ip) {
    if (typeof token !== "string" || token === "" || token.length > 4096) return false;
    try {
      const res = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: env.TURNSTILE_SECRET_KEY,
          response: token,
          ...(ip && ip !== "unknown" ? { remoteip: ip } : {}),
        }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      return data?.success === true;
    } catch {
      return false;
    }
  }

  /** 額度檢查：達 70%／90% 寫收件匣提醒（7 天同門檻去重）＋選用 webhook。 */
  async function checkQuota() {
    const quotaBytes = Number(env.BACKUP_QUOTA_BYTES) > 0
      ? Number(env.BACKUP_QUOTA_BYTES) : DEFAULT_QUOTA_BYTES;
    const rows = await getQuery()(
      "SELECT pg_database_size(current_database())::bigint AS bytes", []);
    const usedBytes = Number(rows[0]?.bytes ?? 0);
    const hit = quotaThresholdHit(usedBytes, quotaBytes);
    if (!hit) return { usedBytes, quotaBytes, alerted: false };
    // 確保回饋表與 category 約束（含 system:quota）就緒
    const q = getQuery();
    if (typeof q.batch === "function") await q.batch(FEEDBACK_SCHEMA);
    else for (const stmt of FEEDBACK_SCHEMA) await q(stmt, []);
    await q(ERROR_CATEGORY_MIGRATION, []);
    const marker = `[quota-${hit.threshold}]`;
    const recent = await q(
      `SELECT id FROM web_feedback
        WHERE category = 'system:quota' AND content LIKE $1
          AND created_at >= $2 LIMIT 1`,
      [`%${marker}%`, new Date(now() - 7 * 24 * 60 * 60_000).toISOString()],
    );
    if (recent.length > 0) return { usedBytes, quotaBytes, alerted: false, ...hit };
    const usedMb = Math.round((usedBytes / 1024 / 1024) * 10) / 10;
    const quotaMb = Math.round(quotaBytes / 1024 / 1024);
    const content = [
      `額度提醒 ${marker}：資料庫用量已達免費額度 ${hit.percent}%（門檻 ${hit.threshold}%）。`,
      `目前用量：約 ${usedMb} MB／上限約 ${quotaMb} MB。`,
      "建議動作：升級 Neon 方案、調低每日上傳上限，或縮短備份保留期限。",
      "額度用完時備份上傳會暫停並顯示待上傳，本機資料不受影響，恢復後自動補傳。",
    ].join("\n");
    await q(
      `INSERT INTO web_feedback (category, content, app_version, device, source_hash, content_hash)
       VALUES ('system:quota', $1, '', '{}'::jsonb, '', $2)`,
      [content, sha256Hex(content)],
    );
    if (typeof env.QUOTA_ALERT_WEBHOOK_URL === "string"
      && env.QUOTA_ALERT_WEBHOOK_URL.startsWith("https://")) {
      try {
        await fetchImpl(env.QUOTA_ALERT_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "readmei_quota_alert", threshold: hit.threshold,
            percent: hit.percent, usedBytes, quotaBytes,
            notifyEmail: "meicreativestudio.tw@gmail.com", message: content,
          }),
        });
      } catch { /* webhook 失敗不影響收件匣提醒 */ }
    }
    return { usedBytes, quotaBytes, alerted: true, ...hit };
  }
  function maybeCheckQuota() {
    // 上傳後順手檢查，失敗不影響備份本身
    void checkQuota().catch(() => {});
  }

  async function handleCreate(headers, body) {
    if (!validLookup(body.lookupId) || !validAuthToken(body.authToken)
      || !validWrappedKey(body.wrappedKey)
      || !validB64(body.ciphertext, BACKUP_MAX_CIPHERTEXT_CHARS)
      || !validB64(body.iv, 64)) {
      return jsonResponse(400, { ok: false, error: "validation" });
    }
    const sourceHash = sourceHashOf(headers);
    const t = now();
    const [mine, globalRows] = await Promise.all([
      attemptCount(sourceHash, "create", t - 24 * 60 * 60_000),
      getQuery()(
        `SELECT COUNT(*)::int AS n FROM cloud_backup_attempts
          WHERE kind = 'create' AND created_at >= $1`,
        [new Date(t - 24 * 60 * 60_000).toISOString()]),
    ]);
    if (mine >= 5 || (globalRows[0]?.n ?? 0) >= 200) {
      return jsonResponse(429, { ok: false, error: "rate_limited" });
    }
    if (env.BACKUP_REQUIRE_TURNSTILE === "1") {
      const ok = await verifyTurnstile(body.turnstileToken, clientIp(headers));
      if (!ok) return jsonResponse(403, { ok: false, error: "turnstile_failed" });
    }
    await recordAttempt(sourceHash, "create");
    await cleanupRetention();
    const existing = await getQuery()(
      "SELECT id FROM cloud_backups WHERE lookup_id = $1", [body.lookupId]);
    if (existing.length > 0) {
      return jsonResponse(409, { ok: false, error: "already_exists" });
    }
    const rows = await getQuery()(
      `INSERT INTO cloud_backups (lookup_id, auth_hash, wrapped_key, upload_day, upload_count)
       VALUES ($1, $2, $3::jsonb, $4, 1) RETURNING id`,
      [body.lookupId, sha256Hex(body.authToken),
        JSON.stringify(body.wrappedKey), taipeiDate(t)],
    );
    const backupId = rows[0].id;
    const v = await insertVersion(backupId, body.ciphertext, body.iv, sanitizeMeta(body.meta));
    maybeCheckQuota();
    return jsonResponse(200, {
      ok: true, seq: Number(v.seq),
      createdAt: new Date(v.created_at).toISOString(),
    });
  }

  async function handleUpload(headers, body) {
    if (!validB64(body.ciphertext, BACKUP_MAX_CIPHERTEXT_CHARS)
      || !validB64(body.iv, 64)) {
      return jsonResponse(400, { ok: false, error: "validation" });
    }
    const row = await findAuthorized(body);
    if (!row) {
      const sourceHash = sourceHashOf(headers);
      if (await authFailureLimited(sourceHash)) {
        return jsonResponse(429, { ok: false, error: "rate_limited" });
      }
      await recordAttempt(sourceHash, "auth_fail");
      return jsonResponse(404, { ok: false, error: "not_found" });
    }
    const latest = await latestVersion(row.id);
    const baseSeq = Number.isInteger(body.baseSeq) ? body.baseSeq : null;
    if (!body.force && latest && baseSeq !== null && Number(latest.seq) !== baseSeq) {
      return jsonResponse(409, {
        ok: false, error: "conflict", latest: versionInfo(latest),
      });
    }
    const today = taipeiDate(now());
    const uploadDay = row.upload_day
      ? new Date(row.upload_day).toISOString().slice(0, 10) : null;
    const countToday = uploadDay === today ? Number(row.upload_count ?? 0) : 0;
    if (countToday >= BACKUP_DAILY_UPLOAD_LIMIT) {
      return jsonResponse(429, { ok: false, error: "daily_limit" });
    }
    const v = await insertVersion(row.id, body.ciphertext, body.iv, sanitizeMeta(body.meta));
    await getQuery()(
      `UPDATE cloud_backups
          SET updated_at = now(), upload_day = $2, upload_count = $3
        WHERE id = $1`,
      [row.id, today, countToday + 1],
    );
    maybeCheckQuota();
    return jsonResponse(200, {
      ok: true, seq: Number(v.seq),
      createdAt: new Date(v.created_at).toISOString(),
    });
  }

  async function handleMetaOrDownload(headers, body, download) {
    const row = await findAuthorized(body);
    if (!row) {
      const sourceHash = sourceHashOf(headers);
      if (await authFailureLimited(sourceHash)) {
        return jsonResponse(429, { ok: false, error: "rate_limited" });
      }
      await recordAttempt(sourceHash, "auth_fail");
      return jsonResponse(404, { ok: false, error: "not_found" });
    }
    const wrappedKey = body.kind === "password" ? row.pw_wrapped_key : row.wrapped_key;
    if (!download) {
      const latest = await latestVersion(row.id);
      return jsonResponse(200, {
        ok: true, hasPassword: Boolean(row.pw_lookup_id),
        latest: versionInfo(latest),
      });
    }
    const rows = Number.isInteger(body.seq)
      ? await getQuery()(
        `SELECT seq, ciphertext, iv, meta, created_at FROM cloud_backup_versions
          WHERE backup_id = $1 AND seq = $2`, [row.id, body.seq])
      : await getQuery()(
        `SELECT seq, ciphertext, iv, meta, created_at FROM cloud_backup_versions
          WHERE backup_id = $1 ORDER BY seq DESC LIMIT 1`, [row.id]);
    const v = rows[0];
    if (!v) return jsonResponse(404, { ok: false, error: "not_found" });
    return jsonResponse(200, {
      ok: true,
      wrappedKey: typeof wrappedKey === "string" ? JSON.parse(wrappedKey) : wrappedKey,
      ciphertext: v.ciphertext, iv: v.iv,
      ...versionInfo(v),
    });
  }

  async function handleSetPassword(headers, body) {
    if (!validLookup(body.pwLookupId) || !validAuthToken(body.pwAuthToken)
      || !validWrappedKey(body.pwWrappedKey)) {
      return jsonResponse(400, { ok: false, error: "validation" });
    }
    const row = await findAuthorized({ ...body, kind: "code" });
    if (!row) {
      const sourceHash = sourceHashOf(headers);
      if (await authFailureLimited(sourceHash)) {
        return jsonResponse(429, { ok: false, error: "rate_limited" });
      }
      await recordAttempt(sourceHash, "auth_fail");
      return jsonResponse(404, { ok: false, error: "not_found" });
    }
    const clash = await getQuery()(
      "SELECT id FROM cloud_backups WHERE pw_lookup_id = $1 AND id <> $2",
      [body.pwLookupId, row.id]);
    if (clash.length > 0) {
      // 密碼與他人相同會撞 lookup：請換一組密碼（不洩漏對方存在細節）
      return jsonResponse(409, { ok: false, error: "password_in_use" });
    }
    await getQuery()(
      `UPDATE cloud_backups
          SET pw_lookup_id = $2, pw_auth_hash = $3, pw_wrapped_key = $4::jsonb,
              updated_at = now()
        WHERE id = $1`,
      [row.id, body.pwLookupId, sha256Hex(body.pwAuthToken),
        JSON.stringify(body.pwWrappedKey)],
    );
    return jsonResponse(200, { ok: true });
  }

  async function handleRemovePassword(headers, body) {
    const row = await findAuthorized({ ...body, kind: "code" });
    if (!row) return jsonResponse(404, { ok: false, error: "not_found" });
    await getQuery()(
      `UPDATE cloud_backups
          SET pw_lookup_id = NULL, pw_auth_hash = NULL, pw_wrapped_key = NULL,
              updated_at = now()
        WHERE id = $1`,
      [row.id],
    );
    return jsonResponse(200, { ok: true });
  }

  async function handleDelete(headers, body) {
    const row = await findAuthorized(body);
    if (!row) {
      const sourceHash = sourceHashOf(headers);
      if (await authFailureLimited(sourceHash)) {
        return jsonResponse(429, { ok: false, error: "rate_limited" });
      }
      await recordAttempt(sourceHash, "auth_fail");
      return jsonResponse(404, { ok: false, error: "not_found" });
    }
    await getQuery()("DELETE FROM cloud_backups WHERE id = $1", [row.id]);
    return jsonResponse(200, { ok: true });
  }

  async function handle({ method, url, headers = {}, bodyText = "" }) {
    try {
      const parsed = new URL(url, "https://read-mei.vercel.app");
      const actionParam = parsed.searchParams.get("action");
      if (method === "GET" && actionParam === "config") {
        return jsonResponse(200, {
          ok: true, enabled: configured(),
          requireTurnstile: env.BACKUP_REQUIRE_TURNSTILE === "1",
          dailyUploadLimit: BACKUP_DAILY_UPLOAD_LIMIT,
        });
      }
      if (method === "GET" && actionParam === "quota-check") {
        if (!configured()) return jsonResponse(503, { ok: false, error: "not_configured" });
        const secret = env.CRON_SECRET;
        if (typeof secret === "string" && secret.length >= 16) {
          const auth = headers.authorization ?? "";
          if (auth !== `Bearer ${secret}`) {
            return jsonResponse(403, { ok: false, error: "forbidden" });
          }
        }
        await ensureSchema();
        const result = await checkQuota();
        return jsonResponse(200, { ok: true, ...result });
      }
      if (method !== "POST") {
        return jsonResponse(405, { ok: false, error: "method_not_allowed" },
          { Allow: "GET, POST" });
      }
      if (!configured()) {
        return jsonResponse(503, { ok: false, error: "not_configured" });
      }
      if (!isAllowedOrigin(headers)) {
        return jsonResponse(403, { ok: false, error: "origin_not_allowed" });
      }
      const bodyBytes = new TextEncoder().encode(bodyText).length;
      if (bodyBytes > BACKUP_MAX_BODY_BYTES) {
        return jsonResponse(413, { ok: false, error: "body_too_large" });
      }
      const contentType = headers["content-type"] ?? "";
      if (!contentType.includes("application/json")) {
        return jsonResponse(415, { ok: false, error: "unsupported_media_type" });
      }
      let body;
      try { body = JSON.parse(bodyText || "{}"); } catch {
        return jsonResponse(400, { ok: false, error: "validation" });
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return jsonResponse(400, { ok: false, error: "validation" });
      }
      await ensureSchema();
      switch (body.action) {
        case "create": return await handleCreate(headers, body);
        case "upload": return await handleUpload(headers, body);
        case "meta": return await handleMetaOrDownload(headers, body, false);
        case "download": return await handleMetaOrDownload(headers, body, true);
        case "set-password": return await handleSetPassword(headers, body);
        case "remove-password": return await handleRemovePassword(headers, body);
        case "delete": return await handleDelete(headers, body);
        default: return jsonResponse(400, { ok: false, error: "validation" });
      }
    } catch {
      return jsonResponse(500, { ok: false, error: "server_error" });
    }
  }

  return { handle, configured, checkQuota };
}
