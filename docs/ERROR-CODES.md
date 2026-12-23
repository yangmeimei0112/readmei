# 錯誤碼對照表 Error Codes

讀咩 ReadMei 錯誤自動回報的編碼目錄：已知可能發生的錯誤先編碼，偵測命中回報該碼；比對不到一律 **999（其他／未知錯誤）**，原始訊息照存供日後新增編碼。收件匣徽章顯示如「錯誤回報 #201」。

Catalog of known errors for ReadMei automatic error reporting. Detected errors report their code; anything unmatched reports **999 (other / unknown)** with the original message kept for future catalog additions. The inbox badge shows e.g. "Error Report #201".

- 單一來源 Single source: `share-src/src/errorCodes.ts`（client 副本、伺服器 `lib/error-codes.js`、APK `ErrorCodes.java` 必須一致）
- 舊碼永不重用或改義 Codes are never reused or redefined

## 1xx 原生閃退／啟動 1xx Native crash / startup

| 錯誤碼 Code | 繁體中文 | English |
|---|---|---|
| #101 | 系統列／視窗操作失敗（狀態列、導航列、InsetsController） | System bars / window operation failed |
| #102 | WebView 建立或初始化失敗（套件缺失、Chromium 損壞） | WebView creation or initialization failed |
| #103 | 記憶體不足（OutOfMemoryError） | Out of memory |
| #104 | 原生資源找不到或版面膨脹失敗 | Native resource not found / layout inflation failed |
| #105 | 原生權限或安全限制拒絕（SecurityException） | Native permission / security restriction |
| #106 | 原生空指標錯誤（NullPointerException） | Native null pointer |
| #107 | 類別或方法找不到（舊系統 API 不相容） | Class or method not found (old OS API) |
| #108 | 原生檔案／儲存讀寫失敗 | Native file / storage I/O failed |
| #109 | Activity 啟動失敗 | Activity launch failed |
| #110 | 背景啟動限制（前景服務／廣播被系統擋下） | Background start restriction |

## 2xx 載入失敗 2xx Load failure

| 錯誤碼 Code | 繁體中文 | English |
|---|---|---|
| #201 | 啟動逾時（boot 看門狗 25 秒未渲染） | Boot timeout (watchdog, no render in 25s) |
| #202 | app.js 載入失敗 | app.js failed to load |
| #203 | 白畫面／黑畫面（root 無內容） | Blank screen (empty root) |
| #204 | 舊快取版本不一致（chunk 載入／模組 MIME 錯誤） | Stale cache version mismatch |
| #205 | Service Worker 註冊或更新失敗 | Service Worker registration/update failed |
| #206 | 本機儲存不可用或配額不足（localStorage） | Local storage unavailable / quota exceeded |
| #207 | 本機資料損壞（JSON 解析／格式驗證失敗） | Local data corrupted (parse/validation) |
| #208 | 字體或圖示資源載入失敗 | Font or icon resource failed to load |
| #209 | WebView 主框架頁面載入失敗 | WebView main-frame load failed |
| #210 | 舊瀏覽器／WebView 缺少必要 API | Old browser/WebView missing required API |

## 3xx 網頁程式錯誤 3xx Web program error

| 錯誤碼 Code | 繁體中文 | English |
|---|---|---|
| #301 | QueryClient 未設定（全域變數撞名類） | QueryClient not set (global name collision) |
| #302 | TypeError（讀取 undefined／null 屬性等） | TypeError (undefined/null access) |
| #303 | ReferenceError（未定義變數） | ReferenceError (undefined variable) |
| #304 | SyntaxError（語法不相容，常見於舊瀏覽器） | SyntaxError (old browser syntax) |
| #305 | RangeError／呼叫堆疊溢位 | RangeError / call stack overflow |
| #306 | 感應器／裝置 API 不支援（傾斜、matchMedia 等） | Sensor/device API unsupported |
| #307 | YouTube 播放器 API 失敗 | YouTube player API failed |
| #308 | 日期／Intl 格式錯誤 | Date/Intl formatting error |
| #309 | 匯入備份格式錯誤 | Backup import format error |
| #310 | 匯出（JSON／CSV）失敗 | Export (JSON/CSV) failed |

## 4xx 網路／API 4xx Network / API

| 錯誤碼 Code | 繁體中文 | English |
|---|---|---|
| #401 | 離線或連線失敗（fetch 失敗） | Offline or connection failed |
| #402 | API 404（端點不存在或未部署） | API 404 (endpoint missing) |
| #403 | API 429（流量限制） | API 429 (rate limited) |
| #404 | API 5xx（伺服器錯誤） | API 5xx (server error) |
| #405 | Turnstile 人機驗證失敗 | Turnstile verification failed |
| #406 | SSL／憑證錯誤 | SSL / certificate error |
| #407 | HTTP 頁面錯誤（主框架 4xx／5xx） | HTTP page error (main frame) |
| #408 | DNS 解析失敗 | DNS lookup failed |
| #409 | 連線逾時 | Connection timed out |
| #410 | CORS／Origin 被拒絕 | CORS / Origin rejected |

## 5xx 桌面小工具 5xx Home-screen widget

| 錯誤碼 Code | 繁體中文 | English |
|---|---|---|
| #501 | 小工具畫面更新失敗（RemoteViews） | Widget RemoteViews update failed |
| #502 | 小工具點擊動作失敗（PendingIntent） | Widget PendingIntent failed |
| #503 | 小工具資料橋接解析失敗（JSON） | Widget bridge data parse failed |
| #504 | 小工具 +1 寫入失敗 | Widget +1 write failed |

## 6xx NFC 移轉 6xx NFC transfer

| 錯誤碼 Code | 繁體中文 | English |
|---|---|---|
| #601 | NFC 未開啟 | NFC is turned off |
| #602 | 裝置不支援 NFC 移轉 | Device does not support NFC transfer |
| #603 | 藍牙未開啟 | Bluetooth is turned off |
| #604 | NFC／附近裝置權限被拒絕 | NFC / nearby-devices permission denied |
| #605 | NFC 配對逾時 | NFC pairing timed out |
| #606 | NFC 傳輸中斷 | NFC transfer interrupted |
| #607 | 對方版本太舊（不支援 NFC 移轉） | Peer version too old (no NFC transfer) |
| #608 | NFC 資料解密失敗 | NFC data decryption failed |

## 7xx 本機通知 7xx Local notifications

| 錯誤碼 Code | 繁體中文 | English |
|---|---|---|
| #701 | 通知權限被拒絕（使用者選擇，不自動回報） | Notification permission denied (user choice, not auto-reported) |
| #702 | 通知排程失敗（自動回報） | Notification scheduling failed (auto-reported) |
| #703 | 通知頻道建立失敗（自動回報） | Notification channel creation failed (auto-reported) |
| #704 | 開機重排通知失敗（自動回報） | Boot rescheduling of notifications failed (auto-reported) |
| #705 | 番茄鐘常駐通知失敗（自動回報） | Pomodoro ongoing notification failed (auto-reported) |

## 999 其他／未知 999 Other / unknown

| 錯誤碼 Code | 繁體中文 | English |
|---|---|---|
| #999 | 其他／未知錯誤（不在預設目錄，保留原始訊息） | Other / unknown error (not in catalog) |
