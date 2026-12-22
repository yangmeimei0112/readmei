# 版本紀錄 Changelog

讀咩 ReadMei 版本紀錄（繁體中文＋English），由新到舊。
更早版本（v2.0.0 以前）見 App 內「設定 → 關於 → 工作日誌」。

Release notes for 讀咩 ReadMei (Traditional Chinese + English), newest
first. For earlier versions (before v2.0.0), see the in-app work log under
Settings → About.

---

## v2.2.3（2026-12-22）

**繁體中文**

- 手機系統列（狀態列＋下方三鍵／手勢導航列）底色跟隨 App 淺／深色
  （淺 `#f2f2f7`、深 `#000000`，不再綠色）：動態換新 meta theme-color、
  淺／深 manifest 變體依主題選用、APK 橋接
  `window.ReadMeiAndroid.setSystemBars(背景色, 是否深色)`。
- APK 殼更新通知：UA 帶 `ReadMeiAndroid/<版號>` 且落後
  `apk-version.json` 的 `latestShellVersion` 時才跳，只有「下載更新」
  （下載 `download/readmei.apk`）＋「稍後再說」兩顆按鈕；內容更新只跳
  內容版號通知，不會叫使用者下載 APK。
- APK 桌面小工具橋接：`updateWidget(JSON)` 推目前書名／頁數／單元／
  百分比，`consumePendingPageIncrements()` 套用小工具「下一頁 +1」
  累積次數。
- 主版／網頁版／read-mei／APK 統一 v2.2.3。資產 `?v=2.2.3`，
  SW 快取 `readmei-v2.2.3`，紀錄格式不變。

**English**

- Phone system bars (status bar + bottom three-button/gesture navigation
  bar) now follow the app's light/dark appearance (light `#f2f2f7`, dark
  `#000000`, no longer green): the meta theme-color node is replaced
  dynamically, light/dark manifest variants are selected by theme, and the
  APK bridge `window.ReadMeiAndroid.setSystemBars(backgroundColor, isDark)`
  is called.
- APK shell update notice: shown only when the UA carries
  `ReadMeiAndroid/<version>` older than `latestShellVersion` in
  `apk-version.json`, with only "Download update" (downloads
  `download/readmei.apk`) + "Later" buttons; content updates show only the
  content-version notice and never ask users to download the APK.
- APK home-screen widget bridge: `updateWidget(JSON)` pushes the current
  book title/page/unit/percent; `consumePendingPageIncrements()` applies
  accumulated widget "next page +1" taps.
- Main version / web version / read-mei / APK unified at v2.2.3.
  Assets `?v=2.2.3`, SW cache `readmei-v2.2.3`, record format unchanged.

## v2.2.2（2026-12-22）

**繁體中文**

- 網頁版與 read-mei 同步主版 v2.1.0–v2.2.2：單本書頁新增「一個人在讀書」
  圖示＋番茄鐘倒數（休息時顯示咖啡杯圖示，可暫停／繼續）。
- 番茄鐘樣式滑動切換卡頓修正（可中斷跟隨＋彈簧吸附）。
- 版本更新通知：新版可用時提示「立即更新／稍後更新」，稍後 10 分鐘
  再提醒。
- 資產 `?v=2.2.2`，SW 快取 `readmei-v2.2.2`，紀錄格式不變。

**English**

- Web version and read-mei synced to main v2.1.0–v2.2.2: the single-book
  page gains a "person reading" icon + pomodoro countdown (coffee-cup icon
  during breaks, pause/resume).
- Pomodoro style swipe-lag fix (interruptible follow-finger + spring snap).
- Version update notice: prompts "Update now / Later" when a new version
  is available; "Later" re-reminds after 10 minutes.
- Assets `?v=2.2.2`, SW cache `readmei-v2.2.2`, record format unchanged.

## v2.0.7（2026-12-21）

**繁體中文**

- 網頁版回饋讀不到修復：擁有者簽章呼叫不再套用瀏覽器 Origin 檢查
  （Space server fetch 可能自動帶 Origin 而被 403 誤擋，安全性由簽章
  驗證把關）。
- 主版呼叫逾時 6 秒改 15 秒並自動重試一次；新增
  `getFeedbackConnectionStatus` 診斷 action。
- 資產 `?v=2.0.7`，SW 快取 `readmei-v2.0.7`。

**English**

- Web feedback unreadable fix: owner signed calls no longer go through the
  browser Origin check (Space server fetch may attach an Origin
  automatically and get wrongly blocked with 403; security is enforced by
  signature verification).
- Main-version call timeout raised from 6s to 15s with one automatic
  retry; new `getFeedbackConnectionStatus` diagnostic action.
- Assets `?v=2.0.7`, SW cache `readmei-v2.0.7`.

## v2.0.6（2026-12-21）

**繁體中文**

- 網頁版回饋自動連接：開發者收件匣移除「網頁版回饋權杖」欄位，
  不用再貼任何密碼。
- 簽章自動連接：主版 server 自產 ECDSA P-256 金鑰對，私鑰只存主版
  資料庫 settings（不進備份／前端／聊天）；公鑰放 Vercel 環境變數
  `FEEDBACK_OWNER_PUBLIC_KEY` 驗簽，5 分鐘時間窗防重放。
- 舊 `FEEDBACK_OWNER_TOKEN` 保留相容。資產 `?v=2.0.6`，
  SW 快取 `readmei-v2.0.6`，紀錄格式不變。

**English**

- Web feedback auto-connection: the developer inbox no longer has a
  "web feedback token" field — no password pasting.
- Signed auto-connection: the main-version server generates its own
  ECDSA P-256 key pair; the private key lives only in main-version DB
  settings (never in backups, frontend, or chat); the public key goes into
  Vercel env `FEEDBACK_OWNER_PUBLIC_KEY` for verification, with a 5-minute
  anti-replay window.
- Legacy `FEEDBACK_OWNER_TOKEN` kept for compatibility. Assets `?v=2.0.6`,
  SW cache `readmei-v2.0.6`, record format unchanged.

## v2.0.5（2026-12-21）

**繁體中文**

- `window.va` 撞名修復（黑畫面真正根因）：網頁版 bundle 原為 classic
  script 未包 IIFE，頂層 `var` 掛上 `window`，React `useContext` 別名
  `va` 被 Vercel Analytics 的 `window.va` 覆寫，渲染拋出
  「No QueryClient set」。
- `share-src/build.mjs` 改以 Bun `format: "iife"` 打包隔離變數；
  之後 bundle 必須 IIFE 或 ESM 隔離。
- 資產 `?v=2.0.5`，SW 快取 `readmei-v2.0.5`，紀錄格式不變。

**English**

- `window.va` collision fix (true root cause of the black screen): the web
  bundle was a classic script without an IIFE wrapper, so top-level `var`s
  landed on `window`; React's `useContext` alias `va` was overwritten by
  Vercel Analytics' `window.va`, and rendering threw "No QueryClient set".
- `share-src/build.mjs` now bundles with Bun `format: "iife"` to isolate
  variables; bundles must stay IIFE- or ESM-isolated from now on.
- Assets `?v=2.0.5`, SW cache `readmei-v2.0.5`, record format unchanged.

## v2.0.4（2026-12-21）

**繁體中文**

- QueryClientProvider 修復：share-src `App` 自帶 Provider 包住內層
  `AppInner`，任何入口直接渲染 `<App />` 都不會缺 Provider。
- 資產 `?v=2.0.4`，SW 快取 `readmei-v2.0.4`，紀錄格式不變。

**English**

- QueryClientProvider fix: share-src `App` wraps inner `AppInner` in its
  own Provider, so rendering `<App />` directly from any entry never lacks
  a Provider.
- Assets `?v=2.0.4`, SW cache `readmei-v2.0.4`, record format unchanged.

## v2.0.3（2026-12-21）

**繁體中文**

- 啟動相容守衛：逐一守衛啟動路徑的瀏覽器 API（matchMedia、canvas
  量測、ResizeObserver/IntersectionObserver、Intl、Turnstile、YouTube
  player、AbortController 等），失敗略過該功能、不擋啟動。
- 錯誤可見：錯誤邊界與 boot 看門狗顯示實際錯誤訊息，方便截圖診斷。
- 資產 `?v=2.0.3`，SW 快取 `readmei-v2.0.3`，紀錄格式不變。

**English**

- Startup compatibility guards: every browser API on the startup path is
  guarded (matchMedia, canvas measuring, ResizeObserver/
  IntersectionObserver, Intl, Turnstile, YouTube player, AbortController,
  etc.); failure skips that feature instead of blocking startup.
- Visible errors: the error boundary and boot watchdog show the actual
  error message for screenshot diagnosis.
- Assets `?v=2.0.3`, SW cache `readmei-v2.0.3`, record format unchanged.

## v2.0.2（2026-12-21）

**繁體中文**

- 全新開啟載入失敗修正：boot 看門狗改以 root 實際內容判定啟動成功、
  有內容永不清除、逾時拉長至 25 秒，只有 app.js 本身載入失敗才
  提早提示。
- ResizeObserver／字體事件、matchMedia 舊版 `addListener` 加守衛。
- 資產 `?v=2.0.2`，SW 快取 `readmei-v2.0.2`，紀錄格式不變。

**English**

- Fresh-open load failure fix: the boot watchdog now judges startup
  success by actual root content, never clears existing content, extends
  the timeout to 25 seconds, and only warns early when app.js itself fails
  to load.
- Guards for ResizeObserver/font events and legacy matchMedia
  `addListener`.
- Assets `?v=2.0.2`, SW cache `readmei-v2.0.2`, record format unchanged.

## v2.0.1（2026-12-21）

**繁體中文**

- 黑畫面快取修正：資產改以 `?v=2.0.1` 載入避開長期快取的 v2.0.0
  程式；`/assets/*` 不再送 immutable 快取標頭。
- 啟動看門狗改為渲染成功後才解除，渲染錯誤顯示重新載入提示。
- 使用者紀錄格式與 localStorage key 不變。

**English**

- Black-screen cache fix: assets load with `?v=2.0.1` to bypass long-cached
  v2.0.0 code; `/assets/*` no longer sends immutable cache headers.
- The startup watchdog disarms only after successful render; render errors
  show a reload prompt.
- User record format and localStorage keys unchanged.

---

更早版本見 App 內工作日誌（設定 → 關於）。
For earlier versions, see the in-app work log (Settings → About).
