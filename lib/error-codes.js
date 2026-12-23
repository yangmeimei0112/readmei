/**
 * 錯誤碼目錄（伺服器鏡像）：單一來源為 share-src/src/errorCodes.ts，
 * 本檔供 lib/feedback-core.js 驗證 errorCode 與兜底分類。
 * 新增錯誤碼時與目錄、APK ErrorCodes.java、docs/ERROR-CODES.md 一起改；
 * tests 會比對本碼表與目錄一致。999 = 其他／未知錯誤。
 */
export const UNKNOWN_ERROR_CODE = 999;

export const ERROR_CODE_DESCRIPTIONS = {
  101: "系統列／視窗操作失敗（狀態列、導航列、InsetsController）",
  102: "WebView 建立或初始化失敗（套件缺失、Chromium 損壞）",
  103: "記憶體不足（OutOfMemoryError）",
  104: "原生資源找不到或版面膨脹失敗",
  105: "原生權限或安全限制拒絕（SecurityException）",
  106: "原生空指標錯誤（NullPointerException）",
  107: "類別或方法找不到（舊系統 API 不相容）",
  108: "原生檔案／儲存讀寫失敗",
  109: "Activity 啟動失敗",
  110: "背景啟動限制（前景服務／廣播被系統擋下）",
  201: "啟動逾時（boot 看門狗 25 秒未渲染）",
  202: "app.js 載入失敗",
  203: "白畫面／黑畫面（root 無內容）",
  204: "舊快取版本不一致（chunk 載入／模組 MIME 錯誤）",
  205: "Service Worker 註冊或更新失敗",
  206: "本機儲存不可用或配額不足（localStorage）",
  207: "本機資料損壞（JSON 解析／格式驗證失敗）",
  208: "字體或圖示資源載入失敗",
  209: "WebView 主框架頁面載入失敗",
  210: "舊瀏覽器／WebView 缺少必要 API",
  301: "QueryClient 未設定（全域變數撞名類）",
  302: "TypeError（讀取 undefined／null 屬性等）",
  303: "ReferenceError（未定義變數）",
  304: "SyntaxError（語法不相容，常見於舊瀏覽器）",
  305: "RangeError／呼叫堆疊溢位",
  306: "感應器／裝置 API 不支援（傾斜、matchMedia 等）",
  307: "YouTube 播放器 API 失敗",
  308: "日期／Intl 格式錯誤",
  309: "匯入備份格式錯誤",
  310: "匯出（JSON／CSV）失敗",
  401: "離線或連線失敗（fetch 失敗）",
  402: "API 404（端點不存在或未部署）",
  403: "API 429（流量限制）",
  404: "API 5xx（伺服器錯誤）",
  405: "Turnstile 人機驗證失敗",
  406: "SSL／憑證錯誤",
  407: "HTTP 頁面錯誤（主框架 4xx／5xx）",
  408: "DNS 解析失敗",
  409: "連線逾時",
  410: "CORS／Origin 被拒絕",
  501: "小工具畫面更新失敗（RemoteViews）",
  502: "小工具點擊動作失敗（PendingIntent）",
  503: "小工具資料橋接解析失敗（JSON）",
  504: "小工具 +1 寫入失敗",
  601: "NFC 未開啟",
  602: "裝置不支援 NFC 移轉",
  603: "藍牙未開啟",
  604: "NFC／附近裝置權限被拒絕",
  605: "NFC 配對逾時",
  606: "NFC 傳輸中斷",
  607: "對方版本太舊（不支援 NFC 移轉）",
  608: "NFC 資料解密失敗",
  701: "通知權限被拒絕（使用者選擇，不自動回報）",
  702: "通知排程失敗（自動回報）",
  703: "通知頻道建立失敗（自動回報）",
  704: "開機重排通知失敗（自動回報）",
  705: "番茄鐘常駐通知失敗（自動回報）",
  999: "其他／未知錯誤（不在預設目錄，保留原始訊息）",
};

export const KNOWN_ERROR_CODES = new Set(
  Object.keys(ERROR_CODE_DESCRIPTIONS).map(Number).filter((c) => c !== UNKNOWN_ERROR_CODE),
);

/** 驗證目錄錯誤碼：整數且在目錄內（含 999）回傳該碼，否則 null。 */
export function parseCatalogErrorCode(raw) {
  const n = typeof raw === "string" && /^\d{3}$/.test(raw.trim()) ? Number(raw.trim()) : raw;
  if (typeof n !== "number" || !Number.isInteger(n)) return null;
  return n === UNKNOWN_ERROR_CODE || KNOWN_ERROR_CODES.has(n) ? n : null;
}

/**
 * 舊版用戶端未附目錄碼時的兜底分類（粗粒度）：只判類別本身即
 * 足夠明確者，其餘 999，原始訊息照存供日後新增編碼。
 */
export function fallbackClassify(category, message, nativeCode) {
  const msg = String(message ?? "");
  if (category === "boot_timeout") return 201;
  if (category === "load_failure") return /app\.js/i.test(msg) ? 202 : 209;
  if (category === "ssl_error") return 406;
  if (category === "http_error") return 407;
  if (category === "webview_load") {
    if (nativeCode === -2) return 408;
    if (nativeCode === -8) return 409;
    if (nativeCode === -6 || nativeCode === -7) return 401;
    return 209;
  }
  if (category === "api_failure") {
    const m = /status=(\d{3})/.exec(msg);
    const s = m ? Number(m[1]) : null;
    if (s === null || s === 0) return 401;
    if (s === 404) return 402;
    if (s === 429) return 403;
    if (s >= 500) return 404;
  }
  if (category === "nfc_error" || category === "nfc" || category === "nfc_transfer") {
    const m = /\b(60[1-8])\b/.exec(msg);
    if (m) return Number(m[1]);
    if (/nfc.*(off|disabled)/i.test(msg)) return 601;
    if (/bluetooth.*(off|disabled)/i.test(msg)) return 603;
    if (/permission/i.test(msg)) return 604;
    if (/timed? ?out/i.test(msg)) return 605;
    if (/version.*(old|too old)/i.test(msg)) return 607;
    if (/decrypt/i.test(msg)) return 608;
    if (/unsupported|not supported/i.test(msg)) return 602;
    if (/interrupt|disconnect/i.test(msg)) return 606;
    return UNKNOWN_ERROR_CODE;
  }
  if (category === "notification_error" || category === "notification") {
    const m = /\b(70[1-5])\b/.exec(msg);
    if (m) return Number(m[1]);
    if (/channel|頻道/i.test(msg)) return 703;
    if (/boot|開機|重排/i.test(msg)) return 704;
    if (/ongoing|常駐/i.test(msg)) return 705;
    if (/permission|權限/i.test(msg)) return 701;
    return 702;
  }
  if (/No QueryClient|QueryClientProvider/i.test(msg)) return 301;
  if (/OutOfMemoryError/i.test(msg)) return 103;
  return UNKNOWN_ERROR_CODE;
}
