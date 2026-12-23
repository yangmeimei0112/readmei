// 讀咩 ReadMei 網頁版回饋 API 核心（方案 A，v1.27.0）
//
// 架構：網頁版表單 POST 同網域 /api/feedback → Vercel Function（本檔）
// → Neon Postgres `web_feedback` 表 → 主版收件匣以擁有者權杖讀取合併顯示。
// 讀書資料完全不經過這裡（網頁版仍只存使用者瀏覽器 localStorage）。
//
// 錯誤自動回報（action="error-report"，相容舊 action="crash"）：原生殼層／
// 網頁版偵測到閃退、JS 錯誤、載入失敗等問題時自動送出，與一般使用者回饋
// 明確區分——DB category 存專屬值 `error:<類別>`（白名單見 ERROR_CATEGORIES，
// 如 error:crash、error:js_error），方便篩選統計；owner 讀取回傳同一
// category（另附 errorCategory 子類別），收件匣可顯示專屬徽章。
// 原生 App 無法做 Turnstile，故錯誤回報免 Turnstile，改以更嚴格的
// IP HMAC 分層限流＋去重＋格式／長度驗證把關（見 evaluateErrorLimits）；
// 一般回饋 submit 的 Turnstile 與安全檢查完全不放寬。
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
import {
  ERROR_CODE_DESCRIPTIONS, UNKNOWN_ERROR_CODE,
  fallbackClassify, parseCatalogErrorCode,
} from "./error-codes.js";

export { ERROR_CODE_DESCRIPTIONS, UNKNOWN_ERROR_CODE };

export const MAX_BODY_BYTES = 8192;
/** 錯誤回報 body 上限（stackTrace 較長）：submit／owner 仍維持 8192，
 *  只有 action=error-report／crash 可用到此上限，api/feedback.js 以此為
 *  串流讀取的絕對上限，核心再依 action 收緊。 */
export const ERROR_REPORT_MAX_BODY_BYTES = 32768;
export const FEEDBACK_RETENTION_MS = 2 * 365 * 24 * 60 * 60_000;
export const QUARANTINE_RETENTION_MS = 90 * 24 * 60 * 60_000;
/** 表單開啟到送出少於此毫秒數視為疑似機器人，進隔離區（不直接拒絕）。 */
export const MIN_FORM_ELAPSED_MS = 3000;
/** 隔離區 24 小時上限：超過就假裝成功丟棄，避免灌爆隔離區。 */
export const QUARANTINE_DAILY_CAP = 50;

const CATEGORIES = new Set(["feature", "bug", "other"]);

/** 錯誤自動回報類別白名單（子類別）；DB category 存 `error:<子類別>`，
 *  與一般回饋 feature／bug／other 明確區分、可直接篩選統計。 */
export const ERROR_CATEGORIES = [
  "crash",
  "js_error",
  "unhandled_rejection",
  "react_error",
  "boot_timeout",
  "load_failure",
  "webview_load",
  "ssl_error",
  "http_error",
  "api_failure",
  "widget_error",
  "startup",
  "notification_error",
];
const ERROR_CATEGORY_SET = new Set(ERROR_CATEGORIES);
/** 類別別名→正規類別：APK 端用短名（ssl／http／widget），
 *  存入時一律正規化為 error:<正規類別>，統計不被別名拆散。 */
const ERROR_CATEGORY_ALIASES = {
  ssl: "ssl_error",
  http: "http_error",
  widget: "widget_error",
  start_up: "startup",
  boot: "startup",
  js: "js_error",
  rejection: "unhandled_rejection",
  react: "react_error",
  api: "api_failure",
  webview: "webview_load",
};
/** DB category 專屬值清單（error:crash 等），供 schema 約束與測試共用。 */
export const ERROR_DB_CATEGORIES = ERROR_CATEGORIES.map((c) => `error:${c}`);

/** 錯誤回報欄位長度上限（字元）：短欄位超長直接拒絕（400），
 *  stackTrace 例外——接受後截斷存入（storedStackTrace），不因堆疊太長
 *  整筆丟棄；但輸入本身仍受 body 上限（32 KiB）約束。 */
export const ERROR_REPORT_LIMITS = {
  message: 1000,
  exceptionType: 200,
  deviceModel: 120,
  userAgentInput: 512,
  userAgentStored: 200,
  osVersion: 60,
  page: 200,
  version: 40,
  errorCode: 64,
  urlHost: 253,
  urlPath: 512,
  manufacturer: 80,
  threadName: 120,
  storedStackTrace: 6000,
  storedStackLines: 150,
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VERSION_RE = /^v\d+\.\d+\.\d+$/;

/** 建表 SQL（idempotent）：首次請求自動執行；亦可先在 Neon SQL Editor
 *  手動跑 docs/web-feedback-schema.sql（內容相同），之後自動建表為 no-op。 */
export const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS web_feedback (
     id BIGSERIAL PRIMARY KEY,
     category TEXT NOT NULL CHECK (category IN ('feature', 'bug', 'other',
       'error:crash', 'error:js_error', 'error:unhandled_rejection',
       'error:react_error', 'error:boot_timeout', 'error:load_failure',
       'error:webview_load', 'error:ssl_error', 'error:http_error',
       'error:api_failure', 'error:widget_error', 'error:startup',
       'error:notification_error',
       'system:quota')),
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

/** 既有資料表 category 約束遷移（idempotent）：舊表 CHECK 只有
 *  feature／bug／other，擴充為含 error:<類別> 與 system:quota（雲端備份額度提醒，v2.3.0）專屬值，不動既有資料列。
 *  刻意不放進 SCHEMA_STATEMENTS：遷移失敗（例如 DB 角色無 ALTER 權限）
 *  只讓錯誤回報 fail-closed 回 503，不拖垮既有回饋送出／收件匣讀取。
 *  約束名稱為 inline CHECK 的 Postgres 預設名 web_feedback_category_check；
 *  若約束定義已含 error:crash 則整段 no-op（冷啟動不重複 ALTER）。 */
export const ERROR_CATEGORY_MIGRATION = `DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'web_feedback_category_check'
       AND conrelid = 'web_feedback'::regclass
       AND pg_get_constraintdef(oid) LIKE '%error:notification_error%'
  ) THEN
    ALTER TABLE web_feedback DROP CONSTRAINT IF EXISTS web_feedback_category_check;
    ALTER TABLE web_feedback ADD CONSTRAINT web_feedback_category_check
      CHECK (category IN ('feature', 'bug', 'other',
        'error:crash', 'error:js_error', 'error:unhandled_rejection',
        'error:react_error', 'error:boot_timeout', 'error:load_failure',
        'error:webview_load', 'error:ssl_error', 'error:http_error',
        'error:api_failure', 'error:widget_error', 'error:startup',
       'error:notification_error',
        'system:quota'));
  END IF;
END $$`;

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
  const rows = recent
    // 錯誤自動回報（error:<類別>）有自己的限流與全域上限，不佔一般回饋額度，
    // 避免閃退潮把使用者回饋擋掉（反之亦然，見 evaluateErrorLimits）。
    .filter((r) => !(typeof r.category === "string" && r.category.startsWith("error:")))
    .map((r) => ({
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

function validationError() {
  return Object.assign(new Error("validation"), { code: "validation" });
}

/** 取欄位（含別名）：第一個非 undefined／null 的值；全缺回 undefined。 */
function pickField(obj, aliases) {
  for (const key of aliases) {
    if (obj[key] !== undefined && obj[key] !== null) return obj[key];
  }
  return undefined;
}

/** 嚴格字串欄位：缺漏回 ""，型別錯誤（數字／物件／陣列／布林）或超長拋
 *  validation；移除零寬／雙向控制字元，拒絕其他控制字元（允許 \t\n\r）。 */
function strictString(value, max) {
  if (value === undefined) return "";
  if (typeof value !== "string") throw validationError();
  const cleaned = value
    .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "")
    .replace(/\r\n?/g, "\n");
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/.test(cleaned)) {
    throw validationError();
  }
  const trimmed = cleaned.trim();
  if (trimmed.length > max) throw validationError();
  return trimmed;
}

/** 版本欄位：字串或數字（14、2.2）皆可，格式限版本字元集；
 *  純 x.y.z 正規化為 vx.y.z（與既有 app_version 格式一致）。 */
const VERSION_LIKE_RE = /^v?\d+(\.\d+){0,3}([._+\-][A-Za-z0-9._+\-]*)?$/;
function strictVersion(value) {
  if (value === undefined) return "";
  const text = typeof value === "number" && Number.isFinite(value)
    ? String(value)
    : strictString(value, ERROR_REPORT_LIMITS.version);
  if (text === "") return "";
  if (!VERSION_LIKE_RE.test(text)) throw validationError();
  return /^v?\d+\.\d+\.\d+$/.test(text)
    ? (text.startsWith("v") ? text : `v${text}`)
    : text;
}

/** 發生時間：ISO 字串或 epoch（秒／毫秒）皆可；缺漏回 null，
 *  格式錯誤、未來超過 24 小時（裝置時鐘誤差容忍上限）、
 *  早於保留期（2 年）一律拒絕，避免假時間污染統計。 */
function strictOccurredAt(value, now) {
  if (value === undefined || value === "") return null;
  let ms;
  if (typeof value === "number" && Number.isFinite(value)) {
    ms = value < 1e12 ? value * 1000 : value;
  } else if (typeof value === "string" && value.trim().length <= 64) {
    ms = Date.parse(value.trim());
  } else {
    throw validationError();
  }
  if (!Number.isFinite(ms) || ms > now + 24 * 60 * 60_000
    || ms < now - FEEDBACK_RETENTION_MS) {
    throw validationError();
  }
  return new Date(ms).toISOString();
}

/** 頁面欄位：分頁名（reading）或路徑（/settings）皆可；完整 URL 只留
 *  pathname，query／hash 一律去掉（可能含個人參數，不進回報）。 */
function strictPage(value, max = ERROR_REPORT_LIMITS.page) {
  let page = strictString(value, max);
  if (page === "") return "";
  if (/^https?:\/\//i.test(page)) {
    try { page = new URL(page).pathname; } catch { throw validationError(); }
  }
  page = page.split(/[?#]/)[0].trim();
  if (page.length > max) throw validationError();
  return page;
}

/** URL host：只存主機名（可含 port），完整 URL 自動取 host，
 *  路徑／query 不進此欄位；格式不符拒絕。 */
function strictUrlHost(value) {
  let host = strictString(value, ERROR_REPORT_LIMITS.urlHost);
  if (host === "") return "";
  if (/^https?:\/\//i.test(host)) {
    try { host = new URL(host).host; } catch { throw validationError(); }
  }
  if (!/^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?(:\d{1,5})?$/.test(host)) {
    throw validationError();
  }
  return host.toLowerCase();
}

/** 解析＋驗證錯誤回報（純函式）：容忍欄位缺漏與常見別名，型別與長度
 *  嚴格把關，stackTrace 截斷存入。body 為完整請求物件；report 可放在
 *  body.report／body.error，也可欄位直接放頂層。action="crash" 相容
 *  舊格式（category 缺漏預設 crash，crashedAt／androidVersion 等舊欄名
 *  皆為別名）。回傳正規化物件，驗證失敗拋 { code: "validation" }。 */
export function parseErrorReport(body, { now = Date.now() } = {}) {
  const raw = pickField(body, ["report", "error"]);
  const report = raw === undefined ? body : raw;
  if (!report || typeof report !== "object" || Array.isArray(report)) {
    throw validationError();
  }
  // 類別：正規化（error: 前綴、連字號／空白→底線、小寫）後查白名單。
  let categoryRaw = pickField(report, ["category", "errorCategory", "kind"])
    ?? pickField(body, ["category", "errorCategory", "kind"]);
  if (categoryRaw === undefined && body.action === "crash") categoryRaw = "crash";
  if (typeof categoryRaw !== "string") throw validationError();
  const categoryNorm = categoryRaw.trim().toLowerCase()
    .replace(/^error:/, "").replace(/[-\s]+/g, "_");
  const category = ERROR_CATEGORY_ALIASES[categoryNorm] ?? categoryNorm;
  if (!ERROR_CATEGORY_SET.has(category)) throw validationError();

  const deviceRaw = pickField(report, ["device"]);
  const deviceObj = deviceRaw && typeof deviceRaw === "object" && !Array.isArray(deviceRaw)
    ? deviceRaw : {};
  if (deviceRaw !== undefined && typeof deviceRaw !== "string"
    && (typeof deviceRaw !== "object" || Array.isArray(deviceRaw))) {
    throw validationError();
  }

  const message = strictString(
    pickField(report, ["message", "errorMessage", "exceptionMessage", "msg"]),
    ERROR_REPORT_LIMITS.message,
  );
  const exceptionType = strictString(
    pickField(report, ["exceptionType", "exception_type", "errorType", "exception", "className"]),
    ERROR_REPORT_LIMITS.exceptionType,
  );
  // stackTrace：接受長堆疊，存入時截斷（字元＋行數雙上限）並標示。
  let stackTrace = strictString(
    pickField(report, ["stackTrace", "stack_trace", "stacktrace", "stack", "trace"]),
    ERROR_REPORT_MAX_BODY_BYTES,
  );
  let stackTruncated = false;
  const stackLines = stackTrace.split("\n");
  if (stackLines.length > ERROR_REPORT_LIMITS.storedStackLines) {
    stackTrace = stackLines.slice(0, ERROR_REPORT_LIMITS.storedStackLines).join("\n");
    stackTruncated = true;
  }
  if (stackTrace.length > ERROR_REPORT_LIMITS.storedStackTrace) {
    stackTrace = stackTrace.slice(0, ERROR_REPORT_LIMITS.storedStackTrace);
    stackTruncated = true;
  }
  if (message === "" && exceptionType === "" && stackTrace === "") {
    throw validationError();
  }

  const deviceModel = strictString(
    pickField(report, ["deviceModel", "device_model", "model", "deviceName"])
      ?? (typeof deviceRaw === "string" ? deviceRaw : pickField(deviceObj, ["model", "deviceModel", "name"])),
    ERROR_REPORT_LIMITS.deviceModel,
  );
  const userAgent = strictString(
    pickField(report, ["userAgent", "user_agent", "ua"])
      ?? pickField(deviceObj, ["userAgent", "ua"]),
    ERROR_REPORT_LIMITS.userAgentInput,
  ).slice(0, ERROR_REPORT_LIMITS.userAgentStored);
  const osVersionRaw = pickField(report, ["osVersion", "os_version", "androidVersion", "android_version", "os", "platformVersion"])
    ?? pickField(deviceObj, ["osVersion", "androidVersion", "os"]);
  const osVersion = typeof osVersionRaw === "number" && Number.isFinite(osVersionRaw)
    ? String(osVersionRaw)
    : strictString(osVersionRaw, ERROR_REPORT_LIMITS.osVersion);
  const appVersion = strictVersion(
    pickField(report, ["appVersion", "app_version", "versionName", "version"])
      ?? pickField(body, ["appVersion", "app_version"]),
  );
  const shellVersion = strictVersion(
    pickField(report, ["shellVersion", "shell_version", "apkVersion", "nativeVersion"]),
  );
  const urlHost = strictUrlHost(pickField(report, ["urlHost", "url_host", "host"]));
  const urlPath = strictPage(
    pickField(report, ["urlPath", "url_path"]),
    ERROR_REPORT_LIMITS.urlPath,
  );
  const page = strictPage(pickField(report, ["page", "path", "route", "tab", "screen"]))
    || urlPath;
  // occurredAtEpochMs（APK）優先於 occurredAt 字串，兩者擇一驗證。
  const epochMs = pickField(report, ["occurredAtEpochMs", "occurred_at_epoch_ms", "epochMs"]);
  const occurredAt = epochMs !== undefined
    ? strictOccurredAt(epochMs, now)
    : strictOccurredAt(
      pickField(report, ["occurredAt", "occurred_at", "crashedAt", "crashed_at", "crashTime", "timestamp", "time"]),
      now,
    );
  // 錯誤碼目錄（errorCodes.ts 單一來源）：errorCode 為目錄編碼
  // （1xx 原生／2xx 載入／3xx 程式／4xx 網路／5xx 小工具／999 未知），
  // 原生碼（WebView 負數碼、HTTP 狀態）改放 nativeErrorCode。
  // 格式錯誤（非三位數字、目錄外數字）拒絕；舊版用戶端把原生碼放在
  // errorCode（負數或目錄外整數）時相容處理：轉 nativeErrorCode 後
  // 以兜底分類編碼，不讓佇列裡的舊報告被拒。未附碼同樣兜底分類，
  // 比對不到一律 999，原始訊息照存供日後新增編碼。
  const nativeRaw = pickField(report, ["nativeErrorCode", "native_error_code", "statusCode"]);
  let nativeErrorCode = typeof nativeRaw === "number" && Number.isFinite(nativeRaw)
    ? String(nativeRaw)
    : strictString(nativeRaw, ERROR_REPORT_LIMITS.errorCode);
  if (nativeErrorCode.length > ERROR_REPORT_LIMITS.errorCode) throw validationError();
  const catalogRaw = pickField(report, ["errorCode", "error_code", "catalogCode", "code"]);
  let errorCode = parseCatalogErrorCode(catalogRaw);
  if (errorCode === null) {
    if (catalogRaw !== undefined
      && !(typeof catalogRaw === "number" && Number.isInteger(catalogRaw))) {
      throw validationError();
    }
    if (typeof catalogRaw === "number" && nativeErrorCode === "") {
      nativeErrorCode = String(catalogRaw);
    }
    const nativeNum = /^-?\d+$/.test(nativeErrorCode) ? Number(nativeErrorCode) : null;
    errorCode = fallbackClassify(category, message || exceptionType, nativeNum);
  }
  const knownError = errorCode !== UNKNOWN_ERROR_CODE;
  const knownRaw = pickField(report, ["knownError", "known_error"]);
  if (knownRaw !== undefined && typeof knownRaw !== "boolean") {
    throw validationError();
  }
  const isMainFrameRaw = pickField(report, ["isMainFrame", "is_main_frame", "mainFrame"]);
  if (isMainFrameRaw !== undefined && typeof isMainFrameRaw !== "boolean") {
    throw validationError();
  }
  const manufacturer = strictString(
    pickField(report, ["manufacturer", "brand"]) ?? pickField(deviceObj, ["manufacturer", "brand"]),
    ERROR_REPORT_LIMITS.manufacturer,
  );
  const sdkIntRaw = pickField(report, ["sdkInt", "sdk_int", "apiLevel"]);
  let sdkInt = null;
  if (sdkIntRaw !== undefined) {
    const n = typeof sdkIntRaw === "string" && /^\d+$/.test(sdkIntRaw.trim())
      ? Number(sdkIntRaw.trim())
      : sdkIntRaw;
    if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 1000) {
      throw validationError();
    }
    sdkInt = n;
  }
  const threadName = strictString(
    pickField(report, ["threadName", "thread_name", "thread"]),
    ERROR_REPORT_LIMITS.threadName,
  );

  return {
    category,
    dbCategory: `error:${category}`,
    message: message || exceptionType || category,
    exceptionType,
    stackTrace,
    stackTruncated,
    deviceModel,
    userAgent,
    osVersion,
    appVersion,
    shellVersion,
    page,
    occurredAt,
    errorCode,
    knownError,
    nativeErrorCode,
    urlHost,
    urlPath,
    isMainFrame: isMainFrameRaw ?? null,
    manufacturer,
    sdkInt,
    threadName,
  };
}

/** 錯誤回報分層限流／去重判定（純函式，recent 為近 24 小時 DB 列，
 *  只計 error:<類別> 列；比一般回饋更嚴格，因自動回報無 Turnstile）：
 *  同來源（IP HMAC）30 秒 1 筆、10 分鐘 3 筆、24 小時 10 筆；
 *  同來源同指紋（類別＋訊息）60 分鐘去重；
 *  全域同指紋 10 分鐘至多 5 筆（同一 bug 大量裝置回報只留代表）；
 *  全域錯誤回報 10 分鐘 20 筆、24 小時 100 筆。
 *  回傳 null（可存）或 { error, retryAfterSeconds }。 */
export function evaluateErrorLimits(recent, { sourceHash, contentHash, now }) {
  const rows = recent
    .filter((r) => typeof r.category === "string" && r.category.startsWith("error:"))
    .map((r) => ({
      sourceHash: r.source_hash ?? r.sourceHash ?? "",
      contentHash: r.content_hash ?? r.contentHash ?? "",
      at: new Date(r.created_at ?? r.createdAt).getTime(),
    })).filter((r) => Number.isFinite(r.at));
  const within = (ms) => rows.filter((r) => now - r.at < ms);
  const mine = rows.filter((r) => r.sourceHash === sourceHash);
  const mineWithin = (ms) => mine.filter((r) => now - r.at < ms);
  if (mineWithin(30_000).length >= 1) {
    const oldest = Math.min(...mineWithin(30_000).map((r) => r.at));
    return { error: "rate_limited", retryAfterSeconds: Math.max(1, Math.ceil((oldest + 30_000 - now) / 1000)) };
  }
  if (mineWithin(10 * 60_000).length >= 3 || mine.length >= 10) {
    return { error: "rate_limited", retryAfterSeconds: 600 };
  }
  if (mineWithin(60 * 60_000).some((r) => r.contentHash === contentHash)) {
    return { error: "duplicate", retryAfterSeconds: 0 };
  }
  if (within(10 * 60_000).filter((r) => r.contentHash === contentHash).length >= 5) {
    return { error: "duplicate", retryAfterSeconds: 0 };
  }
  if (within(10 * 60_000).length >= 20 || rows.length >= 100) {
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
  let errorCategoryReady = null;

  // 密鑰長度下限：太短的權杖／鹽視同未設定（fail closed），
  // 部署說明要求以密碼產生器產生 32 字元以上隨機字串。
  const submitConfigured = () => Boolean(
    env.DATABASE_URL
    && typeof env.FEEDBACK_HASH_SECRET === "string" && env.FEEDBACK_HASH_SECRET.length >= 16
    && env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY,
  );
  // 錯誤回報不需 Turnstile 設定（原生 App 無法做驗證），但 DB 與
  // HMAC 鹽缺一不可：缺失即 fail-closed 回 503，不假裝成功。
  const errorReportConfigured = () => Boolean(
    env.DATABASE_URL
    && typeof env.FEEDBACK_HASH_SECRET === "string" && env.FEEDBACK_HASH_SECRET.length >= 16,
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

  /** category 約束遷移（見 ERROR_CATEGORY_MIGRATION）：成功回 true；
   *  失敗回 false（不拋錯），錯誤回報據此 fail-closed，既有回饋不受影響。
   *  失敗不快取，下次錯誤回報再試（權限修好後自動恢復）。 */
  async function ensureErrorCategorySchema() {
    if (!errorCategoryReady) {
      errorCategoryReady = (async () => {
        await ensureSchema();
        await getQuery()(ERROR_CATEGORY_MIGRATION, []);
        return true;
      })().catch(() => {
        errorCategoryReady = null;
        return false;
      });
    }
    return errorCategoryReady;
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
      `SELECT category, source_hash, content_hash, status, created_at FROM web_feedback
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

  /** 錯誤自動回報（action=error-report／crash）：免 Turnstile（原生 App
   *  無法做），以嚴格格式驗證＋IP HMAC 分層限流＋去重把關；存入
   *  web_feedback，category 為專屬值 error:<類別>，內容為結構化摘要
   *  （收件匣第一行即可辨識），device JSON 另存子類別／頁面／殼層版本
   *  等結構化欄位。設定或 DB 缺失一律回錯誤，不假裝成功。 */
  async function handleErrorReport(headers, body) {
    if (!errorReportConfigured()) {
      return jsonResponse(503, { ok: false, error: "not_configured" });
    }
    const t = now();
    let report;
    try {
      report = parseErrorReport(body, { now: t });
    } catch {
      return jsonResponse(400, { ok: false, error: "validation" });
    }
    if (!(await ensureErrorCategorySchema())) {
      return jsonResponse(503, { ok: false, error: "not_configured" });
    }
    await cleanupExpired();
    const ip = clientIp(headers);
    // 與一般回饋分開的 HMAC 命名空間：兩邊限流／去重互不干擾，
    // 原始 IP 同樣不落 DB。
    const sourceHash = hmacHex(env.FEEDBACK_HASH_SECRET, `error-report:v1:ip:${ip}`);
    const fingerprint = [
      report.category,
      report.errorCode,
      report.exceptionType.toLowerCase(),
      report.message.toLowerCase().replace(/\s+/g, " ").trim(),
    ].join("\n");
    const contentHash = hmacHex(env.FEEDBACK_HASH_SECRET, `error-report:v1:content:${fingerprint}`);
    const recent = await getQuery()(
      `SELECT category, source_hash, content_hash, status, created_at FROM web_feedback
        WHERE created_at >= $1 ORDER BY created_at DESC LIMIT 1000`,
      [new Date(t - 24 * 60 * 60_000).toISOString()],
    );
    const limit = evaluateErrorLimits(recent, { sourceHash, contentHash, now: t });
    if (limit) {
      const status = limit.error === "duplicate" ? 409 : 429;
      return jsonResponse(status, { ok: false, error: limit.error }, {
        ...(limit.retryAfterSeconds > 0
          ? { "Retry-After": String(limit.retryAfterSeconds) }
          : {}),
      });
    }
    const userAgent = report.userAgent
      || sanitizeShort(headers["user-agent"] ?? "", ERROR_REPORT_LIMITS.userAgentStored);
    const lines = [
      `【錯誤回報 ${report.dbCategory}】`,
      `類別：${report.category}`,
      ...(report.exceptionType ? [`例外：${report.exceptionType}`] : []),
      `訊息：${report.message}`,
      ...(report.page ? [`頁面：${report.page}`] : []),
      `錯誤碼：#${report.errorCode}${report.knownError ? "" : "（未知）"} ${ERROR_CODE_DESCRIPTIONS[report.errorCode] ?? ""}`.trimEnd(),
      ...(report.nativeErrorCode ? [`原生錯誤碼：${report.nativeErrorCode}`] : []),
      ...(report.urlHost || report.urlPath
        ? [`URL：${report.urlHost}${report.urlPath}${report.isMainFrame === null ? "" : report.isMainFrame ? "（主框架）" : "（子框架）"}`]
        : []),
      ...(report.threadName ? [`執行緒：${report.threadName}`] : []),
      ...(report.occurredAt ? [`發生時間：${report.occurredAt}`] : []),
      ...(report.appVersion || report.shellVersion
        ? [`版本：App ${report.appVersion || "未知"}${report.shellVersion ? `（殼層 ${report.shellVersion}）` : ""}`]
        : []),
      ...(report.deviceModel || report.osVersion || report.manufacturer || report.sdkInt
        ? [`裝置：${[
          [report.manufacturer, report.deviceModel].filter(Boolean).join(" "),
          report.osVersion,
          report.sdkInt ? `SDK ${report.sdkInt}` : "",
        ].filter(Boolean).join(" / ")}`]
        : []),
      ...(report.stackTrace
        ? ["--- stackTrace ---", report.stackTrace,
          ...(report.stackTruncated ? ["…（stackTrace 已截斷）"] : [])]
        : []),
    ];
    await getQuery()(
      `INSERT INTO web_feedback
         (category, content, contact, app_version, device, source_hash,
          content_hash, status, quarantine_reason)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9)`,
      [
        report.dbCategory,
        lines.join("\n"),
        "",
        VERSION_RE.test(report.appVersion) ? report.appVersion : "",
        JSON.stringify({
          // 既有粗粒度欄位（主版收件匣裝置摘要直接顯示）＋結構化子欄位。
          brand: report.manufacturer,
          model: report.deviceModel,
          os: report.osVersion,
          browser: userAgent,
          installMode: report.shellVersion ? "installed" : "browser",
          kind: "error_report",
          errorCategory: report.category,
          category: report.dbCategory,
          exceptionType: report.exceptionType,
          shellVersion: report.shellVersion,
          page: report.page,
          occurredAt: report.occurredAt ?? "",
          errorCode: report.errorCode,
          knownError: report.knownError,
          nativeErrorCode: report.nativeErrorCode,
          urlHost: report.urlHost,
          urlPath: report.urlPath,
          isMainFrame: report.isMainFrame,
          manufacturer: report.manufacturer,
          sdkInt: report.sdkInt,
          threadName: report.threadName,
        }),
        sourceHash,
        contentHash,
        "normal",
        "",
      ],
    );
    return jsonResponse(201, { ok: true, category: report.dbCategory });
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
          // 一般回饋 feature／bug／other；錯誤自動回報為專屬值
          // error:<類別>（收件匣據此顯示專屬徽章），errorCategory 為子類別。
          category: r.category,
          errorCategory: typeof r.category === "string" && r.category.startsWith("error:")
            ? r.category.slice("error:".length)
            : null,
          kind: typeof r.category === "string" && r.category.startsWith("error:")
            ? "error_report"
            : "feedback",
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
          errorReportEnabled: errorReportConfigured(),
          errorCategories: ERROR_CATEGORIES,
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
      const bodyBytes = new TextEncoder().encode(bodyText).length;
      if (bodyBytes > ERROR_REPORT_MAX_BODY_BYTES) {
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
      const isErrorReport = body.action === "error-report"
        || body.action === "error_report" || body.action === "crash";
      // 只有錯誤回報可用較大 body（stackTrace）；submit／owner 維持 8 KiB。
      if (!isErrorReport && bodyBytes > MAX_BODY_BYTES) {
        return jsonResponse(413, { ok: false, error: "body_too_large" });
      }
      if (isErrorReport) {
        // 原生 App 無 Origin 直接放行（限流把關）；瀏覽器跨站 Origin 拒絕，
        // 避免第三方網站借訪客瀏覽器灌錯誤回報。
        if (!isAllowedOrigin(headers)) {
          return jsonResponse(403, { ok: false, error: "origin_not_allowed" });
        }
        return await handleErrorReport(headers, body);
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

  return { handle, submitConfigured, ownerConfigured, errorReportConfigured };
}
