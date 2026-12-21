// 讀咩 ReadMei 網頁版回饋 API 核心（方案 A，v1.27.0）
//
// 架構：網頁版表單 POST 同網域 /api/feedback → Vercel Function（本檔）
// → Neon Postgres `web_feedback` 表 → 主版收件匣以擁有者權杖讀取合併顯示。
// 讀書資料完全不經過這裡（網頁版仍只存使用者瀏覽器 localStorage）。
//
// 零 npm 依賴：Neon 以其 serverless SQL-over-HTTP 協定用 fetch 查詢
// （POST https://api.<region>.aws.neon.tech/sql，連線字串放
// Neon-Connection-String header），因此不需要 pg / @neondatabase/serverless，
// 也不必改 root package.json（那是主版 Space 的建置設定）。
//
// 環境變數（只在 Vercel 後台設定，絕不進 GitHub／前端 bundle）：
//   DATABASE_URL            Neon 連線字串（建議 pooled）
//   FEEDBACK_OWNER_PUBLIC_KEY 主版收件匣簽章公鑰（SPKI base64，v2.0.6 起；
//                           公鑰不是密鑰，主版 server 以私鑰簽章、此處驗簽，
//                           使用者不用貼任何權杖）
//   FEEDBACK_OWNER_TOKEN    舊擁有者權杖（保留相容，可移除）
//   FEEDBACK_HASH_SECRET    IP／內容 HMAC 雜湊鹽（長隨機字串）
//   TURNSTILE_SECRET_KEY    Cloudflare Turnstile secret key
//   TURNSTILE_SITE_KEY      Cloudflare Turnstile site key（公開值，
//                           由 GET /api/feedback?action=config 回給前端，
//                           前端不硬編、換 key 不必重新建置）
//
// 防濫用（比照主版 v1.9.3 分層邏輯，計數一律查 DB，serverless 無記憶體狀態）：
//   Turnstile 驗證、honeypot、送出時間下限、同來源限流、同內容去重、
//   全域上限、內容檢查、疑似垃圾進隔離區（quarantine）不進主收件匣。
//   來源 IP 只存 HMAC-SHA256 雜湊，不存原始 IP。
//   保留期：正常回饋 2 年、隔離區 90 天，送出／讀取時順手清除逾期。
//
// 本檔不直接讀 process.env 以外全域狀態：createFeedbackService 可注入
// env／query／fetch／now，單元測試以 mock DB 驗證（tests/feedback-api.test.ts）。

import { createHash, createHmac, createPublicKey, timingSafeEqual, verify as cryptoVerify } from "node:crypto";

export const MAX_BODY_BYTES = 8192;
export const FEEDBACK_RETENTION_MS = 2 * 365 * 24 * 60 * 60_000;
export const QUARANTINE_RETENTION_MS = 90 * 24 * 60 * 60_000;
/** 表單開啟到送出少於此毫秒數視為疑似機器人，進隔離區（不直接拒絕）。 */
export const MIN_FORM_ELAPSED_MS = 3000;
/** 隔離區 24 小時上限：超過就假裝成功丟棄，避免灌爆隔離區。 */
export const QUARANTINE_DAILY_CAP = 50;

const CATEGORIES = new Set(["feature", "bug", "other"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VERSION_RE = /^v\d+\.\d+\.\d+$/;

/** 建表 SQL（idempotent）：首次請求自動執行；亦可先在 Neon SQL Editor
 *  手動跑 docs/web-feedback-schema.sql（內容相同），之後自動建表為 no-op。 */
export const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS web_feedback (
     id BIGSERIAL PRIMARY KEY,
     category TEXT NOT NULL CHECK (category IN ('feature', 'bug', 'other')),
     content TEXT NOT NULL,
     contact TEXT NOT NULL DEFAULT '',
     app_version TEXT NOT NULL DEFAULT '',
     device JSONB NOT NULL DEFAULT '{}'::jsonb,
     source_hash TEXT NOT NULL DEFAULT '',
     content_hash TEXT NOT NULL DEFAULT '',
     status TEXT NOT NULL DEFAULT 'normal' CHECK (status IN ('normal', 'quarantined')),
     quarantine_reason TEXT NOT NULL DEFAULT '',
     is_read BOOLEAN NOT NULL DEFAULT FALSE,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  "CREATE INDEX IF NOT EXISTS idx_web_feedback_created ON web_feedback (created_at DESC)",
  "CREATE INDEX IF NOT EXISTS idx_web_feedback_status_created ON web_feedback (status, created_at DESC)",
  "CREATE INDEX IF NOT EXISTS idx_web_feedback_source_created ON web_feedback (source_hash, created_at DESC)",
  "CREATE INDEX IF NOT EXISTS idx_web_feedback_content_created ON web_feedback (content_hash, created_at DESC)",
  "CREATE INDEX IF NOT EXISTS idx_web_feedback_unread ON web_feedback (created_at DESC) WHERE status = 'normal' AND is_read = FALSE",
];

function sha256Hex(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function hmacHex(secret, text) {
  return createHmac("sha256", secret).update(text, "utf8").digest("hex");
}

/** 常數時間字串比較（先雜湊成等長再 timingSafeEqual，避免長度洩漏）。 */
export function timingSafeEqualStr(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a === "" || b === "") return false;
  const ha = createHash("sha256").update(a, "utf8").digest();
  const hb = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(ha, hb);
}

/** 由 Neon 連線字串推導 SQL-over-HTTP 端點：host 第一段換成 api
 *  （ep-xxx.ap-southeast-1.aws.neon.tech → api.ap-southeast-1.aws.neon.tech），
 *  與 @neondatabase/serverless 驅動的預設 fetchEndpoint 相同。 */
export function deriveNeonEndpoint(databaseUrl) {
  const url = new URL(databaseUrl);
  const labels = url.hostname.split(".");
  if (labels.length < 3) throw new Error("invalid DATABASE_URL host");
  labels[0] = "api";
  return `https://${labels.join(".")}/sql`;
}

/** Neon SQL-over-HTTP 查詢函式：query(text, params) → rows（物件陣列）。
 *  支援 batch（queries 陣列，Neon 以單一交易執行）。錯誤只拋通用訊息，
 *  不把連線字串或 SQL 細節帶進回應／log。 */
export function createNeonQuery(databaseUrl, fetchImpl = fetch) {
  const endpoint = deriveNeonEndpoint(databaseUrl);
  const post = async (payload) => {
    const res = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Neon-Connection-String": databaseUrl,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("database query failed");
    return res.json();
  };
  const query = async (text, params = []) => {
    const data = await post({ query: text, params });
    return data.rows ?? [];
  };
  query.batch = async (statements) => {
    const data = await post({
      queries: statements.map((s) =>
        typeof s === "string" ? { query: s, params: [] } : { query: s.text, params: s.params ?? [] }),
    });
    return (data.results ?? []).map((r) => r.rows ?? []);
  };
  return query;
}

/** 內容檢查（與主版 cleanFeedbackContent 相同規則）：
 *  移除零寬／雙向控制字元，拒絕其他控制字元、連結 >3、行數 >60、
 *  異常重複字元。回傳 { content, links } 或拋 { code }。 */
export function cleanFeedbackContent(raw) {
  const content = raw.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "");
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/.test(content)) {
    throw Object.assign(new Error("unsupported characters"), { code: "content_chars" });
  }
  const links = content.match(/https?:\/\/|www\./gi)?.length ?? 0;
  if (links > 3) throw Object.assign(new Error("too many links"), { code: "content_links" });
  if (content.split("\n").length > 60) {
    throw Object.assign(new Error("too many lines"), { code: "content_lines" });
  }
  if (/(.)\1{80,}/u.test(content)) {
    throw Object.assign(new Error("repeated characters"), { code: "content_repeat" });
  }
  return { content, links };
}

function sanitizeShort(value, max = 80) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

/** 裝置資訊只留粗粒度欄位（比照舊 mailto 附帶內容，不新增指紋欄位）。 */
export function sanitizeDevice(raw) {
  const d = raw && typeof raw === "object" ? raw : {};
  return {
    brand: sanitizeShort(d.brand),
    model: sanitizeShort(d.model),
    os: sanitizeShort(d.os),
    browser: sanitizeShort(d.browser),
    installMode: d.installMode === "installed" ? "installed" : "browser",
  };
}

/** 分層限流／去重判定（純函式，recent 為近 24 小時 DB 列）：
 *  同來源 10 秒 1 則、10 分鐘 5 則、24 小時 20 則；
 *  同內容同來源 24 小時去重、全域 10 分鐘同內容至多 3 則；
 *  全域 10 分鐘 30 則、24 小時 200 則。
 *  回傳 null（可送）或 { error, retryAfterSeconds }。 */
export function evaluateLimits(recent, { sourceHash, contentHash, now }) {
  const rows = recent.map((r) => ({
    sourceHash: r.source_hash ?? r.sourceHash ?? "",
    contentHash: r.content_hash ?? r.contentHash ?? "",
    at: new Date(r.created_at ?? r.createdAt).getTime(),
  })).filter((r) => Number.isFinite(r.at));
  const within = (ms) => rows.filter((r) => now - r.at < ms);
  const mine = rows.filter((r) => r.sourceHash === sourceHash);
  const mineWithin = (ms) => mine.filter((r) => now - r.at < ms);
  if (mineWithin(10_000).length >= 1) {
    const oldest = Math.min(...mineWithin(10_000).map((r) => r.at));
    return { error: "rate_limited", retryAfterSeconds: Math.max(1, Math.ceil((oldest + 10_000 - now) / 1000)) };
  }
  if (mineWithin(10 * 60_000).length >= 5 || mine.length >= 20) {
    return { error: "rate_limited", retryAfterSeconds: 600 };
  }
  if (mine.some((r) => r.contentHash === contentHash)) {
    return { error: "duplicate", retryAfterSeconds: 0 };
  }
  if (within(10 * 60_000).filter((r) => r.contentHash === contentHash).length >= 3) {
    return { error: "duplicate", retryAfterSeconds: 0 };
  }
  if (within(10 * 60_000).length >= 30 || rows.length >= 200) {
    return { error: "global_limit", retryAfterSeconds: 600 };
  }
  return null;
}

function jsonResponse(status, body, extraHeaders = {}) {
  return {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "X-Frame-Options": "DENY",
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  };
}

function clientIp(headers) {
  // Vercel 邊緣節點寫入的標頭優先（x-vercel-forwarded-for／x-real-ip），
  // 避免呼叫端自帶 x-forwarded-for 前綴偽造來源繞過限流。
  for (const key of ["x-vercel-forwarded-for", "x-real-ip", "x-forwarded-for"]) {
    const value = headers[key];
    if (typeof value === "string" && value.trim()) {
      return value.split(",")[0].trim().slice(0, 64);
    }
  }
  return "unknown";
}

/** Origin 把關（輔助防線，Origin 可偽造）：必須同源（與 Host 相符）、
 *  正式網域，或本機開發（localhost）。無 Origin 的請求（curl 等）
 *  交給 Turnstile／權杖把關，不在此拒絕。 */
export function isAllowedOrigin(headers) {
  const origin = headers.origin;
  if (!origin) return true;
  let parsed;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }
  if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") return true;
  if (parsed.origin === "https://read-mei.vercel.app") return true;
  const host = headers.host;
  return typeof host === "string" && parsed.host === host;
}

export function createFeedbackService(deps = {}) {
  const env = deps.env ?? process.env;
  const fetchImpl = deps.fetchImpl ?? fetch;
  const now = deps.now ?? (() => Date.now());
  let query = deps.query ?? null;
  let schemaReady = null;

  // 密鑰長度下限：太短的權杖／鹽視同未設定（fail closed），
  // 部署說明要求以密碼產生器產生 32 字元以上隨機字串。
  const submitConfigured = () => Boolean(
    env.DATABASE_URL
    && typeof env.FEEDBACK_HASH_SECRET === "string" && env.FEEDBACK_HASH_SECRET.length >= 16
    && env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY,
  );
  const ownerConfigured = () => Boolean(
    env.DATABASE_URL
    && ((typeof env.FEEDBACK_OWNER_TOKEN === "string" && env.FEEDBACK_OWNER_TOKEN.length >= 24)
      || (typeof env.FEEDBACK_OWNER_PUBLIC_KEY === "string" && env.FEEDBACK_OWNER_PUBLIC_KEY.length >= 80)),
  );

  function getQuery() {
    if (!query) query = createNeonQuery(env.DATABASE_URL, fetchImpl);
    return query;
  }

  async function ensureSchema() {
    if (!schemaReady) {
      const q = getQuery();
      schemaReady = (async () => {
        if (typeof q.batch === "function") {
          await q.batch(SCHEMA_STATEMENTS);
        } else {
          for (const stmt of SCHEMA_STATEMENTS) await q(stmt, []);
        }
      })().catch((e) => {
        schemaReady = null;
        throw e;
      });
    }
    return schemaReady;
  }

  async function cleanupExpired() {
    try {
      const t = now();
      await getQuery()(
        `DELETE FROM web_feedback
          WHERE (status = 'normal' AND created_at < $1)
             OR (status = 'quarantined' AND created_at < $2)`,
        [
          new Date(t - FEEDBACK_RETENTION_MS).toISOString(),
          new Date(t - QUARANTINE_RETENTION_MS).toISOString(),
        ],
      );
    } catch {
      // 清除失敗不影響送出／讀取，下次請求再清。
    }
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
      if (data?.success !== true) return false;
      // 綁定本站與表單用途：別站取得的 token 不能拿來本站送出。
      if (data.hostname && !["read-mei.vercel.app", "localhost", "127.0.0.1"].includes(data.hostname)) {
        return false;
      }
      if (data.action && data.action !== "feedback") return false;
      return true;
    } catch {
      return false;
    }
  }

  async function handleSubmit(headers, body) {
    if (!submitConfigured()) {
      return jsonResponse(503, { ok: false, error: "not_configured" });
    }
    const category = body.category;
    const rawContent = typeof body.content === "string" ? body.content.trim() : "";
    const contact = typeof body.contact === "string" ? body.contact.trim() : "";
    const appVersion = typeof body.appVersion === "string" ? body.appVersion.trim() : "";
    if (!CATEGORIES.has(category)) return jsonResponse(400, { ok: false, error: "validation" });
    if (rawContent.length < 1 || rawContent.length > 1000) {
      return jsonResponse(400, { ok: false, error: "validation" });
    }
    if (contact.length > 120 || (contact !== "" && !EMAIL_RE.test(contact))) {
      return jsonResponse(400, { ok: false, error: "validation" });
    }
    if (appVersion !== "" && !VERSION_RE.test(appVersion)) {
      return jsonResponse(400, { ok: false, error: "validation" });
    }
    let cleaned;
    try {
      cleaned = cleanFeedbackContent(rawContent);
    } catch (e) {
      return jsonResponse(400, { ok: false, error: e.code ?? "validation" });
    }

    const ip = clientIp(headers);
    const sourceHash = hmacHex(env.FEEDBACK_HASH_SECRET, `web-feedback:v1:ip:${ip}`);
    const normalized = cleaned.content.toLowerCase().replace(/\s+/g, " ").trim();
    const contentHash = hmacHex(env.FEEDBACK_HASH_SECRET, `web-feedback:v1:content:${normalized}`);

    // 疑似垃圾判定：honeypot 被填、送出過快／無計時、連結偏多（2–3 個）。
    const honeypotFilled = typeof body.website === "string" && body.website.trim() !== "";
    const elapsed = body.formElapsedMs;
    let quarantineReason = "";
    if (honeypotFilled) quarantineReason = "honeypot";
    else if (typeof elapsed !== "number" || !Number.isFinite(elapsed)
      || elapsed < 0 || elapsed > 7 * 24 * 60 * 60_000) {
      quarantineReason = "missing_timing";
    } else if (elapsed < MIN_FORM_ELAPSED_MS) quarantineReason = "too_fast";
    else if (cleaned.links >= 2) quarantineReason = "many_links";

    // honeypot 命中不驗 Turnstile（機器人本來就沒有 token），
    // 改以隔離＋限流＋隔離上限把關，假裝成功不洩漏判定。
    if (!honeypotFilled) {
      const ok = await verifyTurnstile(body.turnstileToken, ip);
      if (!ok) return jsonResponse(403, { ok: false, error: "verification_failed" });
    }

    await ensureSchema();
    await cleanupExpired();
    const t = now();
    const recent = await getQuery()(
      `SELECT source_hash, content_hash, status, created_at FROM web_feedback
        WHERE created_at >= $1 ORDER BY created_at DESC LIMIT 1000`,
      [new Date(t - 24 * 60 * 60_000).toISOString()],
    );
    const limit = evaluateLimits(recent, { sourceHash, contentHash, now: t });
    if (limit) {
      if (honeypotFilled) return jsonResponse(201, { ok: true });
      const status = limit.error === "duplicate" ? 409 : 429;
      return jsonResponse(status, { ok: false, error: limit.error }, {
        ...(limit.retryAfterSeconds > 0
          ? { "Retry-After": String(limit.retryAfterSeconds) }
          : {}),
      });
    }
    if (quarantineReason) {
      const quarantinedToday = recent.filter((r) => r.status === "quarantined").length;
      if (quarantinedToday >= QUARANTINE_DAILY_CAP) {
        return jsonResponse(201, { ok: true });
      }
    }
    await getQuery()(
      `INSERT INTO web_feedback
         (category, content, contact, app_version, device, source_hash,
          content_hash, status, quarantine_reason)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9)`,
      [
        category,
        cleaned.content,
        contact,
        appVersion,
        JSON.stringify(sanitizeDevice(body.device)),
        sourceHash,
        contentHash,
        quarantineReason ? "quarantined" : "normal",
        quarantineReason,
      ],
    );
    // 隔離與否不回報給送出者，避免機器人探測判定規則。
    return jsonResponse(201, { ok: true });
  }

  // v2.0.6 簽章驗證：主版 server 以 ECDSA P-256 私鑰（只存主版 DB）
  // 簽 canonical 字串，公鑰放 Vercel env（非密鑰）。時間窗 5 分鐘防重放。
  function ownerSignatureValid(headers, method, pathWithQuery, bodyText) {
    const pub = env.FEEDBACK_OWNER_PUBLIC_KEY;
    const ts = headers["x-feedback-timestamp"];
    const sig = headers["x-feedback-signature"];
    if (typeof pub !== "string" || pub.length < 80) return false;
    if (typeof ts !== "string" || typeof sig !== "string" || sig.length > 200) return false;
    const tsNum = Number(ts);
    if (!Number.isFinite(tsNum) || Math.abs(now() - tsNum) > 5 * 60_000) return false;
    try {
      const key = createPublicKey({ key: Buffer.from(pub, "base64"), format: "der", type: "spki" });
      const canonical = `readmei-feedback:v1\n${ts}\n${method}\n${pathWithQuery}\n${bodyText}`;
      return cryptoVerify("sha256", Buffer.from(canonical, "utf8"),
        { key, dsaEncoding: "ieee-p1363" }, Buffer.from(sig, "base64url"));
    } catch { return false; }
  }

  function ownerAuthorized(headers, method = "", pathWithQuery = "", bodyText = "") {
    if (ownerSignatureValid(headers, method, pathWithQuery, bodyText)) return true;
    if (!ownerConfigured()) return false;
    const headerToken = headers["x-feedback-owner-token"];
    const auth = headers.authorization;
    const bearer = typeof auth === "string" && auth.startsWith("Bearer ")
      ? auth.slice("Bearer ".length)
      : "";
    return timingSafeEqualStr(headerToken ?? "", env.FEEDBACK_OWNER_TOKEN)
      || timingSafeEqualStr(bearer, env.FEEDBACK_OWNER_TOKEN);
  }

  async function handleOwner(headers, body, method = "POST", pathWithQuery = "/api/feedback", bodyText = "") {
    if (!ownerConfigured()) {
      return jsonResponse(503, { ok: false, error: "not_configured" });
    }
    if (!ownerAuthorized(headers, method, pathWithQuery, bodyText)) {
      return jsonResponse(401, { ok: false, error: "unauthorized" });
    }
    await ensureSchema();
    const action = body.action;
    if (action === "list") {
      await cleanupExpired();
      const status = body.status === "quarantined" ? "quarantined" : "normal";
      const items = await getQuery()(
        `SELECT id, category, content, contact, app_version, device, status,
                quarantine_reason, is_read, created_at
           FROM web_feedback WHERE status = $1
          ORDER BY created_at DESC, id DESC LIMIT 200`,
        [status],
      );
      const counts = await getQuery()(
        `SELECT
           COUNT(*) FILTER (WHERE status = 'normal' AND is_read = FALSE)::int AS unread,
           COUNT(*) FILTER (WHERE status = 'quarantined')::int AS quarantined,
           COUNT(*) FILTER (WHERE created_at >= now() - interval '10 minutes')::int AS last_10m,
           COUNT(*) FILTER (WHERE created_at >= now() - interval '24 hours')::int AS last_24h
         FROM web_feedback`,
        [],
      );
      const c = counts[0] ?? {};
      return jsonResponse(200, {
        ok: true,
        feedback: items.map((r) => ({
          id: Number(r.id),
          category: r.category,
          content: r.content,
          contact: r.contact ?? "",
          appVersion: r.app_version ?? "",
          device: r.device && typeof r.device === "object" ? r.device : {},
          status: r.status,
          quarantineReason: r.quarantine_reason ?? "",
          isRead: r.is_read === true,
          createdAt: new Date(r.created_at).toISOString(),
        })),
        unreadCount: Number(c.unread ?? 0),
        quarantinedCount: Number(c.quarantined ?? 0),
        // 全域上限監控：主版收件匣可據此提示「回饋量異常」。
        recentCounts: {
          last10m: Number(c.last_10m ?? 0),
          last24h: Number(c.last_24h ?? 0),
        },
      });
    }
    if (action === "setRead" || action === "delete" || action === "setStatus") {
      const id = Number(body.id);
      if (!Number.isInteger(id) || id < 1) {
        return jsonResponse(400, { ok: false, error: "validation" });
      }
      let rows;
      if (action === "setRead") {
        rows = await getQuery()(
          "UPDATE web_feedback SET is_read = $2 WHERE id = $1 RETURNING id",
          [id, body.isRead === true],
        );
      } else if (action === "delete") {
        rows = await getQuery()(
          "DELETE FROM web_feedback WHERE id = $1 RETURNING id",
          [id],
        );
      } else {
        const status = body.status === "quarantined" ? "quarantined" : "normal";
        // 從隔離區放回收件匣時標未讀，確保開發者會看到。
        rows = await getQuery()(
          `UPDATE web_feedback
              SET status = $2,
                  quarantine_reason = CASE WHEN $2 = 'normal' THEN '' ELSE quarantine_reason END,
                  is_read = CASE WHEN $2 = 'normal' THEN FALSE ELSE is_read END
            WHERE id = $1 RETURNING id`,
          [id, status],
        );
      }
      if (!rows || rows.length === 0) {
        return jsonResponse(404, { ok: false, error: "not_found" });
      }
      return jsonResponse(200, { ok: true });
    }
    if (action === "clearQuarantined") {
      const rows = await getQuery()(
        "DELETE FROM web_feedback WHERE status = 'quarantined' RETURNING id",
        [],
      );
      return jsonResponse(200, { ok: true, deleted: rows?.length ?? 0 });
    }
    return jsonResponse(400, { ok: false, error: "validation" });
  }

  /** 入口：{ method, url, headers（小寫鍵）, bodyText } → { status, headers, body }。
   *  api/feedback.js 負責 Node req/res 轉接，本函式與 runtime 無關、可單元測試。 */
  async function handle({ method, url, headers = {}, bodyText = "" }) {
    try {
      const parsed = new URL(url, "https://read-mei.vercel.app");
      const actionParam = parsed.searchParams.get("action");
      if (method === "GET" && actionParam === "config") {
        const enabled = submitConfigured();
        return jsonResponse(200, {
          ok: true,
          enabled,
          turnstileSiteKey: enabled ? env.TURNSTILE_SITE_KEY : null,
          // 非密鑰狀態，供部署驗證：signature＝自動連接已配對
          ownerAuth: typeof env.FEEDBACK_OWNER_PUBLIC_KEY === "string" && env.FEEDBACK_OWNER_PUBLIC_KEY.length >= 80
            ? "signature"
            : (typeof env.FEEDBACK_OWNER_TOKEN === "string" && env.FEEDBACK_OWNER_TOKEN.length >= 24 ? "token" : "none"),
        });
      }
      if (method === "GET" && actionParam === "list") {
        return await handleOwner(headers, {
          action: "list",
          status: parsed.searchParams.get("status") ?? "normal",
        }, method, `${parsed.pathname}${parsed.search}`, "");
      }
      if (method !== "POST") {
        return jsonResponse(405, { ok: false, error: "method_not_allowed" }, { Allow: "GET, POST" });
      }
      if (new TextEncoder().encode(bodyText).length > MAX_BODY_BYTES) {
        return jsonResponse(413, { ok: false, error: "body_too_large" });
      }
      const contentType = headers["content-type"] ?? "";
      if (!contentType.includes("application/json")) {
        return jsonResponse(415, { ok: false, error: "unsupported_media_type" });
      }
      let body;
      try {
        body = JSON.parse(bodyText || "{}");
      } catch {
        return jsonResponse(400, { ok: false, error: "validation" });
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return jsonResponse(400, { ok: false, error: "validation" });
      }
      if (body.action === undefined || body.action === "submit") {
        if (!isAllowedOrigin(headers)) {
          return jsonResponse(403, { ok: false, error: "origin_not_allowed" });
        }
        return await handleSubmit(headers, body);
      }
      // 擁有者動作是主版 server 簽章呼叫（server-to-server），不套用瀏覽器
      // Origin 檢查：Space runtime 的 fetch 可能自動帶 Origin，套用會誤擋
      // 已簽章的合法呼叫（v2.0.7 修復「網頁版回饋暫時讀不到」）。
      // 安全性由 handleOwner 的簽章驗證把關。
      return await handleOwner(headers, body, method, `${parsed.pathname}${parsed.search}`, bodyText);
    } catch {
      // 不洩漏內部錯誤（SQL、連線字串、堆疊）給呼叫端。
      return jsonResponse(500, { ok: false, error: "server_error" });
    }
  }

  return { handle, submitConfigured, ownerConfigured };
}
