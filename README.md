# 讀咩 ReadMei

[繁體中文](#繁體中文)｜[English](#english)

## 繁體中文

以書和單元記錄閱讀頁數的讀書進度 App：液體進度圖塊、長按快速翻頁、六款番茄鐘、考試倒數配速、六語言。

- 網頁版：https://read-mei.vercel.app
- 開發者：咩創意工作室 meicreativestudio
- 聯絡：meicreativestudio.tw@gmail.com
- 授權：見 [NOTICE.md](NOTICE.md)（本 repo 未附開源授權，保留所有權利）
- 版本紀錄：見 [CHANGELOG.md](CHANGELOG.md)
- 儲存庫指南：見 [docs/REPO-GUIDE.md](docs/REPO-GUIDE.md)

### 儲存庫結構

- `index.html`、`assets/`：網頁版部署檔案（`index.html` 載入
  `assets/app.js`、`assets/app.css`、`assets/boot.js` 等資產）。
  Vercel 專案 `readmei` 連結本 repo，push `main` 自動部署到 read-mei.vercel.app。
  部署上傳順序：先資產、最後 `index.html`，避免部署途中首頁引用到未更新的資產。
- `vercel.json`：安全標頭（CSP、frame-ancestors、Permissions-Policy 等）與快取規則。
- `sw.js`、`manifest-light.webmanifest`／`manifest-dark.webmanifest`：PWA 離線殼與安裝資訊（部署根目錄版，淺／深變體依主題選用；舊 `manifest.webmanifest` 已改為淺色內容相容舊連結）。
- `apk-version.json`：APK 殼最新版號設定（`latestShellVersion`）；只有殼本身更新、必須下載新 APK 時才升版，內容更新不要升。APK 檔放 `download/readmei.apk`。
  部署根目錄還需 `icon-192.png`、`icon-512.png`、`icon-maskable-512.png`、
  `apple-touch-icon.png` 四個圖示檔。
- `client/`、`server/`、`drizzle/`、`tests/`：主版（Muse Space／Android 方向）
  原始碼與測試；網頁版原始碼與主版共用大部分模組，資料層不同
  （網頁版 localStorage、主版資料庫）。
- `share-src/`：網頁版建置來源（`build.mjs` 以 IIFE 格式打包，見 v2.0.5 說明）。
- `api/feedback.js`、`lib/feedback-core.js`：網頁版回饋 API（Vercel Function，
  零 npm 依賴，Neon 以 SQL-over-HTTP 查詢）；`docs/web-feedback-schema.sql`
  為建表 SQL（API 首次請求也會自動 idempotent 建表）。

### 資料保存規則（發布時不可違反）

網頁版使用者資料只存在其瀏覽器 localStorage，同網域（origin）＋同 key
才會在版本更新後保留。以下規則保護既有使用者資料，任何發布都必須遵守：

1. **storage key 永不更名。** 現行 key：`reading-progress-share-v1`（讀書資料）、
   `app-language`、`app-theme-color`、`pomodoro-v2`（含舊版 `pomodoro-v1` 遷移）。
   新增 key 可以；改名或改語意必須寫一次性 migration：讀舊 key → 寫新 key →
   保留舊 key 備份至少一個大版本，遷移失敗時不得覆寫或刪除舊資料。
2. **欄位只增不改。** 新欄位一律 optional＋預設值；不得刪除欄位、改變既有欄位
   型別或語意。舊版讀新資料、新版讀舊資料都要能運作（降版開啟不應弄壞資料）。
3. **損壞不覆寫。** 載入解析或驗證失敗時，原始內容必須隔離保存並提供救援，
   絕不可直接以空資料覆寫原 key。
4. **換網域先引導、後切換。** localStorage 不跨網域。更換正式網域前，舊站必須
   先上線「匯出備份 → 新站匯入」引導並保留一段並行期，絕不直接切換或下線舊站。
5. **備份格式向後相容。** 匯出備份含 `schemaVersion`；升級備份格式時必須保留
   舊版匯入器，舊備份永遠要能匯入。匯入必須完整驗證後才一次寫入，
   驗證失敗不得更動現有資料。
6. **發布前跑舊資料測試。** 每次發布以「上一版真實資料 fixture → 新版開啟」
   驗證資料完整（書、單元、進度、考試、設定），並在真機確認更新後紀錄還在。
7. **service worker 只快取程式、不碰資料。** `sw.js` 快取名稱含版本號，
   每次發布與 App 版本一起更新；導覽 network-first，確保使用者拿到最新版。

### 建置說明

- 主版以 Bun＋TypeScript 建置（`package.json` scripts：`build`、`typecheck`）。
- **外部建置限制：** `package.json` 的 `@hatch/space-sdk` 指向 Muse 私有 SDK
  的本機路徑（`file:/opt/hatch/...`），不在公開 registry 上。因此本 repo
  在外部環境無法完整建置主版；公開的目的是原始碼透明與網頁版部署，
  不是可直接複製建置的開源專案。網頁版部署檔案為建置產物，
  由維護者在 Muse 環境建置後提交。
- 網頁版 bundle 必須以 IIFE（或 ESM）隔離打包，頂層變數不可掛上 `window`
  （見 v2.0.5 的 `window.va` 撞名事件）。
- 測試：`tests/` 為主版邏輯測試（Bun test）；部分測試需主版相依套件齊全。

### 安全與隱私

- 網頁版沒有帳號，讀書紀錄只存使用者瀏覽器、不上傳；唯一例外是使用者主動
  送出的意見回饋，經同網域 `/api/feedback` 存入 Neon（新加坡）回饋資料庫，
  進開發者主版收件匣（Turnstile 機器人驗證＋限流＋隔離，IP 只存 HMAC 雜湊，
  保留 2 年）。網站由 Vercel 代管，代管商會處理基本連線日誌；公開網頁版
  使用 Vercel Web Analytics 匿名流量統計（彙總造訪人數／瀏覽量等，
  不含讀書紀錄、不用 Cookie）。詳見 App 內隱私權政策與使用條款。
- 外部連線僅 Google Fonts（字體）、YouTube（專注音樂嵌入，
  使用 youtube-nocookie 網域）、Cloudflare Turnstile（回饋機器人驗證，
  challenges.cloudflare.com）與同源 Vercel Web Analytics 端點
  （`/_vercel/insights/*`，匿名彙總流量統計）；無廣告、無跨站追蹤。
  啟用方式：Vercel 專案後台 Analytics → Enable Web Analytics，
  之後重新部署，`/_vercel/insights/script.js` 才會由平台提供。
- 安全標頭見 `vercel.json`：多檔案同源部署（index.html＋assets/），
  嚴格 CSP（`script-src 'self'`，Analytics 腳本同源載入）。

### 網頁版回饋 API 部署（v2.0.0）

網頁版表單 POST 同網域 `/api/feedback` → Vercel Function → Neon
`web_feedback` 表；主版收件匣以簽章自動連接代理讀取合併顯示（v2.0.6 起不用貼權杖）。
讀書資料不經過 API。未設定完成前 API 回 `503 not_configured`，
表單自動退回電子郵件寄出，不會壞掉。

Vercel 專案 `readmei` → Settings → Environment Variables（Production）
需設定以下變數（密鑰只放 Vercel 後台，絕不進 GitHub／聊天／前端；公鑰非密鑰）：

| 變數 | 說明 |
|---|---|
| `DATABASE_URL` | Neon 專案 `reading-sync` 的連線字串（建議 pooled） |
| `FEEDBACK_OWNER_PUBLIC_KEY` | 主版收件匣簽章公鑰（SPKI base64，非密鑰）；由主版 action `getFeedbackPublicKey` 取得後放進來驗簽，使用者不用貼任何權杖 |
| `FEEDBACK_OWNER_TOKEN` | 舊擁有者權杖（保留相容，自動連接確認後可移除） |
| `FEEDBACK_HASH_SECRET` | IP／內容 HMAC 雜湊鹽，32 字元以上隨機字串（與權杖不同值） |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile widget 的 secret key |
| `TURNSTILE_SITE_KEY` | Turnstile site key（公開值，經 `GET /api/feedback?action=config` 回給前端，前端不硬編） |

Cloudflare Turnstile widget 網域只加 `read-mei.vercel.app`
（本機測試可另加 `localhost`）。設定完環境變數後重新部署，
再依序驗證：`GET /api/feedback?action=config` 回 `enabled:true`、
網頁版送出一則測試回饋、主版收件匣出現「網頁版」徽章、
已讀／刪除／隔離移動可用。金鑰輪換：主版 DB 清除簽章私鑰後重新取得公鑰、更新 Vercel 環境變數即可。

### 版本紀錄

完整雙語版本紀錄見 [CHANGELOG.md](CHANGELOG.md)。以下為各版摘要：

#### v2.2.3 同步主版（2026-12-22）

網頁版與 read-mei 同步主版 v2.2.3：手機系統列（狀態列＋下方三鍵／
手勢導航列）底色跟隨 App 淺／深色（淺 `#f2f2f7`、深 `#000000`，
不再綠色）——動態換新 meta theme-color、淺／深 manifest 變體依主題
選用、APK 橋接 `window.ReadMeiAndroid.setSystemBars(背景色, 是否深色)`；
APK 殼更新通知（UA 帶 `ReadMeiAndroid/<版號>` 且落後
`apk-version.json` 的 `latestShellVersion` 時才跳，只有「下載更新」
＋「稍後再說」；內容更新只跳內容版號通知）；APK 桌面小工具橋接
（`updateWidget(JSON)` 推目前書名／頁數／單元／百分比，
`consumePendingPageIncrements()` 套用小工具「下一頁 +1」累積次數）。
資產 `?v=2.2.3`，SW 快取 `readmei-v2.2.3`，紀錄格式不變。

#### v2.2.2 同步主版（2026-12-22）

網頁版與 read-mei 同步主版 v2.1.0–v2.2.2：單本書頁新增「一個人在讀書」
圖示＋番茄鐘倒數（休息時顯示咖啡杯圖示，可暫停／繼續）、番茄鐘樣式
滑動切換卡頓修正、版本更新通知（新版可用時提示立即更新／稍後更新）。
資產 `?v=2.2.2`，SW 快取 `readmei-v2.2.2`，紀錄格式不變。

#### v2.0.7 網頁版回饋讀不到修復（2026-12-21）

擁有者簽章呼叫不再套用瀏覽器 Origin 檢查（Space server fetch 可能自動帶 Origin 而被 403 誤擋，安全性由簽章驗證把關）；主版呼叫逾時 6 秒改 15 秒並自動重試一次，新增 `getFeedbackConnectionStatus` 診斷 action。資產 `?v=2.0.7`，SW 快取 `readmei-v2.0.7`。

#### v2.0.6 網頁版回饋自動連接（2026-12-21）

開發者收件匣移除「網頁版回饋權杖」欄位，不用再貼任何密碼。改為簽章自動連接：主版 server 首次使用時自產 ECDSA P-256 金鑰對，私鑰只存主版資料庫 settings（匯出備份白名單不含、不進前端、不經聊天）；公鑰（非密鑰）放 Vercel 環境變數 `FEEDBACK_OWNER_PUBLIC_KEY`（SPKI base64，由主版 action `getFeedbackPublicKey` 取得）。每次呼叫 `/api/feedback` 以私鑰簽 canonical 字串（版本＋時間戳＋method＋path＋body），Vercel 端驗簽＋5 分鐘時間窗防重放；`GET /api/feedback?action=config` 的 `ownerAuth: "signature"` 表示配對完成。舊 `FEEDBACK_OWNER_TOKEN` 保留相容、確認自動連接後可移除。資產 `?v=2.0.6`，SW 快取 `readmei-v2.0.6`，紀錄格式不變。

#### v2.0.5 window.va 撞名修復（2026-12-21）

真正根因確認：網頁版 `assets/app.js` 原為 classic script 且未包 IIFE，頂層 `var` 全部掛上 `window`；壓縮器把 React `useContext` 別名縮成全域 `va`，而 `assets/analytics.js`＋defer 載入的 `/_vercel/insights/script.js`（Vercel Web Analytics）會覆寫 `window.va`。App 渲染時呼叫到的已是 Analytics 函式、回傳 `undefined`，因此拋出「No QueryClient set, use QueryClientProvider to set one」——Provider 其實有包，本地/jsdom 未載入 insights 時不會觸發。v2.0.5 起 `share-src/build.mjs` 以 Bun `format: "iife"` 打包，變數隔離在函式作用域、不再污染 `window`。資產 `?v=2.0.5`，SW 快取 `readmei-v2.0.5`，紀錄格式不變。驗證：jsdom 依線上順序載入 analytics→boot→app 後再以 insights 方式覆寫 `window.va`，舊 v2.0.4 重現 No QueryClient 失敗，新 v2.0.5 五分頁正常渲染、`data-booted=1`。

#### v2.0.4 QueryClientProvider 修復（2026-12-21）

線上錯誤「No QueryClient set, use QueryClientProvider to set one」：網頁版 App 本體 hooks 必須在 QueryClientProvider 內。v2.0.4 起 share-src `App` 自帶 Provider 包住內層 `AppInner`（與主版 main 包 Provider 一致的保證，入口 main 不再重複包），任何入口直接渲染 `<App />` 都不會缺 Provider。資產 `?v=2.0.4`，SW 快取 `readmei-v2.0.4`，紀錄格式不變。全新 jsdom 驗證無此錯誤、五分頁正常渲染。

#### v2.0.3 啟動相容守衛＋錯誤可見（2026-12-21）

v2.0.2 線上全新瀏覽器仍顯示「載入失敗」：啟動路徑仍有多處未守衛的瀏覽器 API（matchMedia 於設定頁渲染/傾斜/主題/安裝偵測、FitOneLine canvas 量測、液體 ResizeObserver/IntersectionObserver 建構、Intl 日期格式、Turnstile render、YouTube player、AbortController），任一在真瀏覽器/WebView 缺失或丟錯都會整頁進錯誤邊界，jsdom 預設 stub 掩蓋了這類錯誤。v2.0.3 逐一守衛（失敗略過該功能、不擋啟動），錯誤邊界與 boot 看門狗顯示實際錯誤訊息（`data-boot-error` 可見小字）方便截圖診斷。資產 `?v=2.0.3`，SW 快取 `readmei-v2.0.3`，紀錄格式不變。敵意環境 jsdom 驗證（matchMedia 缺失、RO/IO 建構丟錯、canvas 丟錯、fonts 缺失）可正常渲染五分頁。

#### v2.0.2 全新開啟載入失敗修正（2026-12-21）

v2.0.1 的 boot 看門狗以 capture 監聽所有 error 事件，附屬資源（圖示／字體／統計腳本）載入失敗、ResizeObserver loop 警告或未處理的 promise 拒絕都可能在渲染前後清掉 root 誤顯示「載入失敗」（jsdom 不派發資源 error 事件，本地測試看不出來）。v2.0.2 改以 root 實際內容判定啟動成功、有內容永不清除、逾時拉長至 25 秒，只有 app.js 本身載入失敗才提早提示；FitOneLine／液體的 ResizeObserver 與字體事件、matchMedia 舊版 addListener 加守衛，缺新式 API 的舊瀏覽器／WebView 不再整頁進錯誤邊界。資產改以 `?v=2.0.2` 載入，SW 快取 `readmei-v2.0.2`，紀錄格式不變。

#### v2.0.1 黑畫面快取修正（2026-12-21）

資產改以 `?v=2.0.1` 載入避開已被瀏覽器長期快取的 v2.0.0 程式；`/assets/*` 不再送 immutable 快取標頭，避免部署途中被快取住舊檔後長期無法更新。啟動看門狗改為渲染成功後才解除，渲染錯誤顯示重新載入提示。使用者紀錄格式與 localStorage key 不變。

v2.0.0 與 v1 系列（v1.0.0–v1.27.0）雙語紀錄見
[CHANGELOG.md 的 v1 段落](CHANGELOG.md#v12702026-12-21)。

---

## English

A reading-progress app that tracks pages by book and unit: liquid progress
tiles, long-press fast page turning, six pomodoro styles, exam countdown
with pace hints, and six languages.

- Web version: https://read-mei.vercel.app
- Developer: 咩創意工作室 meicreativestudio
- Contact: meicreativestudio.tw@gmail.com
- License: see [NOTICE.md](NOTICE.md) (no open-source license is included;
  all rights reserved)
- Changelog: see [CHANGELOG.md](CHANGELOG.md)
- Repository guide: see [docs/REPO-GUIDE.md](docs/REPO-GUIDE.md)

### Repository structure

- `index.html`, `assets/`: web-version deployment files (`index.html` loads
  `assets/app.js`, `assets/app.css`, `assets/boot.js`, etc.).
  The Vercel project `readmei` is connected to this repo; pushing to `main`
  auto-deploys to read-mei.vercel.app.
  Upload order matters: assets first, `index.html` last, so the homepage
  never references assets that have not been updated yet mid-deploy.
- `vercel.json`: security headers (CSP, frame-ancestors, Permissions-Policy,
  etc.) and cache rules.
- `sw.js`, `manifest-light.webmanifest` / `manifest-dark.webmanifest`:
  PWA offline shell and install metadata (deployment-root files; light/dark
  variants are selected by theme; the legacy `manifest.webmanifest` now
  holds the light variant for old links).
- `apk-version.json`: latest APK shell version (`latestShellVersion`).
  Bump it only when the shell itself changes and users must download a new
  APK; do not bump it for content updates. The APK file lives at
  `download/readmei.apk`. The deployment root also needs four icon files:
  `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`,
  `apple-touch-icon.png`.
- `client/`, `server/`, `drizzle/`, `tests/`: main-version (Muse Space /
  Android direction) source and tests. The web version shares most modules
  with the main version; only the data layer differs (web: localStorage;
  main: database).
- `share-src/`: web-version build source (`build.mjs` bundles with IIFE
  format; see the v2.0.5 notes).
- `api/feedback.js`, `lib/feedback-core.js`: web feedback API (Vercel
  Function, zero npm dependencies, Neon queried over SQL-over-HTTP);
  `docs/web-feedback-schema.sql` is the table-creation SQL (the API also
  creates tables idempotently on first request).

### Data preservation rules (must not be violated when releasing)

Web-version user data lives only in the user's browser localStorage, and
survives updates only under the same origin and the same key. These rules
protect existing user data; every release must follow them:

1. **Never rename storage keys.** Current keys: `reading-progress-share-v1`
   (reading data), `app-language`, `app-theme-color`, `pomodoro-v2`
   (including migration from legacy `pomodoro-v1`). Adding keys is fine;
   renaming or changing semantics requires a one-time migration: read the
   old key → write the new key → keep the old key as backup for at least
   one major version, and never overwrite or delete old data if migration
   fails.
2. **Fields are additive only.** New fields must be optional with defaults;
   never delete fields or change existing field types or semantics. Old
   versions reading new data and new versions reading old data must both
   work (opening a downgrade must not corrupt data).
3. **Never overwrite on corruption.** If loading/parsing/validation fails,
   quarantine the original content and offer rescue; never overwrite the
   original key with empty data.
4. **Guide before switching domains.** localStorage does not cross domains.
   Before changing the production domain, the old site must first ship an
   "export backup → import on the new site" guide and keep an overlap
   period; never switch or shut down the old site directly.
5. **Backward-compatible backups.** Exported backups carry `schemaVersion`;
   when upgrading the backup format, keep the old importer so old backups
   always import. Imports must fully validate before writing anything, and
   failed validation must not touch existing data.
6. **Test with old data before releasing.** Every release is verified with
   "previous-version real-data fixture → open in new version" (books,
   units, progress, exams, settings), plus a real-device check that records
   survive the update.
7. **Service worker caches code only, never data.** The `sw.js` cache name
   contains the version and updates with every release; navigation is
   network-first so users get the latest version.

### Build notes

- The main version is built with Bun + TypeScript (`package.json` scripts:
  `build`, `typecheck`).
- **External build limitation:** `@hatch/space-sdk` in `package.json`
  points to a local path of the private Muse SDK (`file:/opt/hatch/...`)
  and is not on the public registry. This repo therefore cannot be fully
  built outside that environment; it is public for source transparency and
  web deployment, not as a clone-and-build open-source project. The web
  deployment files are build artifacts committed by the maintainer from the
  Muse environment.
- The web bundle must be isolated with IIFE (or ESM) format; top-level
  variables must not leak onto `window` (see the v2.0.5 `window.va`
  collision incident).
- Tests: `tests/` holds main-version logic tests (Bun test); some need the
  main version's dependencies installed.

### Security and privacy

- The web version has no accounts; reading records stay in the user's
  browser and are not uploaded. The only exception is feedback the user
  actively submits, stored via the same-domain `/api/feedback` into a Neon
  (Singapore) feedback database and shown in the developer's main-version
  inbox (Turnstile bot check + rate limiting + quarantine; IPs stored only
  as HMAC hashes; retained 2 years). The site is hosted by Vercel, which
  processes basic connection logs; the public web version uses Vercel Web
  Analytics for anonymous aggregate traffic stats (visit/page-view counts,
  no reading records, no cookies). See the in-app privacy policy and terms.
- External connections are limited to Google Fonts (fonts), YouTube (focus
  music embeds via the youtube-nocookie domain), Cloudflare Turnstile
  (feedback bot check, challenges.cloudflare.com), and the same-origin
  Vercel Web Analytics endpoint (`/_vercel/insights/*`, anonymous aggregate
  stats). No ads, no cross-site tracking. To enable analytics: Vercel
  project dashboard → Analytics → Enable Web Analytics, then redeploy so
  the platform serves `/_vercel/insights/script.js`.
- Security headers live in `vercel.json`: multi-file same-origin deployment
  (index.html + assets/) with a strict CSP (`script-src 'self'`; the
  analytics script loads same-origin).

### Web feedback API deployment (v2.0.0)

The web form POSTs to same-domain `/api/feedback` → Vercel Function → Neon
`web_feedback` table; the main-version inbox reads it through a signed
auto-connection proxy and merges the display (no token pasting since
v2.0.6). Reading data never goes through the API. Before setup is complete
the API returns `503 not_configured` and the form falls back to email, so
nothing breaks.

Set these variables in Vercel project `readmei` → Settings → Environment
Variables (Production). Secrets live only in the Vercel dashboard — never
in GitHub, chat, or the frontend; the public key is not a secret:

| Variable | Description |
|---|---|
| `DATABASE_URL` | Connection string for Neon project `reading-sync` (pooled recommended) |
| `FEEDBACK_OWNER_PUBLIC_KEY` | Signing public key for the main-version inbox (SPKI base64, not a secret); obtained via the main-version `getFeedbackPublicKey` action and placed here for signature verification — users never paste any token |
| `FEEDBACK_OWNER_TOKEN` | Legacy owner token (kept for compatibility; removable once auto-connection is confirmed) |
| `FEEDBACK_HASH_SECRET` | HMAC salt for IP/content hashing, random string of 32+ characters (different value from the token) |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile widget secret key |
| `TURNSTILE_SITE_KEY` | Turnstile site key (public value, returned to the frontend via `GET /api/feedback?action=config`; not hard-coded in the frontend) |

The Cloudflare Turnstile widget domain list contains only
`read-mei.vercel.app` (add `localhost` separately for local testing). After
setting the variables, redeploy and verify in order:
`GET /api/feedback?action=config` returns `enabled:true`; submit a test
feedback from the web version; it appears in the main-version inbox with a
"web version" badge; mark-read/delete/quarantine actions work. Key
rotation: clear the signing private key in the main-version DB, fetch the
new public key, and update the Vercel environment variable.

### Changelog

See [CHANGELOG.md](CHANGELOG.md) for the full bilingual changelog.
Summaries:

#### v2.2.3 Synced with main version (2026-12-22)

Web version and read-mei synced to main v2.2.3: phone system bars (status
bar + bottom three-button/gesture navigation bar) now follow the app's
light/dark appearance (light `#f2f2f7`, dark `#000000`, no longer green) —
the meta theme-color node is replaced dynamically, light/dark manifest
variants are selected by theme, and the APK bridge
`window.ReadMeiAndroid.setSystemBars(backgroundColor, isDark)` is called;
APK shell update notice (shown only when the UA carries
`ReadMeiAndroid/<version>` older than `latestShellVersion` in
`apk-version.json`, with only "Download update" + "Later" buttons; content
updates show only the content-version notice); APK home-screen widget
bridge (`updateWidget(JSON)` pushes current book title/page/unit/percent,
`consumePendingPageIncrements()` applies accumulated widget "next page +1"
taps). Assets `?v=2.2.3`, SW cache `readmei-v2.2.3`, record format
unchanged.

#### v2.2.2 Synced with main version (2026-12-22)

Web version and read-mei synced to main v2.1.0–v2.2.2: single-book page
gains a "person reading" icon + pomodoro countdown (coffee-cup icon during
breaks, pause/resume), pomodoro style swipe-lag fix, and version update
notice (update now / later when a new version is available).
Assets `?v=2.2.2`, SW cache `readmei-v2.2.2`, record format unchanged.

#### v2.0.7 Web feedback unreadable fix (2026-12-21)

Owner signed calls no longer go through the browser Origin check (Space
server fetch may attach an Origin automatically and get wrongly blocked
with 403; security is enforced by signature verification); main-version
call timeout raised from 6s to 15s with one automatic retry; new
`getFeedbackConnectionStatus` diagnostic action. Assets `?v=2.0.7`,
SW cache `readmei-v2.0.7`.

#### v2.0.6 Web feedback auto-connection (2026-12-21)

The developer inbox no longer has a "web feedback token" field — no
password pasting. Replaced by signed auto-connection: on first use the
main-version server generates its own ECDSA P-256 key pair; the private
key lives only in main-version DB settings (excluded from export-backup
whitelist, never in the frontend or chat); the public key (not a secret)
goes into Vercel env `FEEDBACK_OWNER_PUBLIC_KEY` (SPKI base64, obtained
via the main-version `getFeedbackPublicKey` action). Every `/api/feedback`
call signs a canonical string (version + timestamp + method + path + body)
with the private key; Vercel verifies the signature plus a 5-minute window
against replay; `ownerAuth: "signature"` from
`GET /api/feedback?action=config` means pairing is complete. Legacy
`FEEDBACK_OWNER_TOKEN` is kept for compatibility and can be removed once
auto-connection is confirmed. Assets `?v=2.0.6`, SW cache `readmei-v2.0.6`,
record format unchanged.

#### v2.0.5 window.va collision fix (2026-12-21)

True root cause confirmed: web `assets/app.js` was a classic script
without an IIFE wrapper, so top-level `var`s all landed on `window`; the
minifier shortened React's `useContext` alias to the global `va`, and
`assets/analytics.js` plus the deferred `/_vercel/insights/script.js`
(Vercel Web Analytics) overwrote `window.va`. At render time the app
called the Analytics function instead, got `undefined`, and threw
"No QueryClient set, use QueryClientProvider to set one" — the Provider
was actually present, and local/jsdom runs without insights never
triggered it. Since v2.0.5, `share-src/build.mjs` bundles with Bun
`format: "iife"`, isolating variables in function scope instead of
polluting `window`. Assets `?v=2.0.5`, SW cache `readmei-v2.0.5`, record
format unchanged. Verified: jsdom loading analytics→boot→app in online
order, then overwriting `window.va` the way insights does — old v2.0.4
reproduces the No QueryClient failure, new v2.0.5 renders all five tabs
with `data-booted=1`.

#### v2.0.4 QueryClientProvider fix (2026-12-21)

Online error "No QueryClient set, use QueryClientProvider to set one": web
app hooks must run inside a QueryClientProvider. Since v2.0.4, share-src
`App` wraps inner `AppInner` in its own Provider (the same guarantee as
the main version wrapping in main; the entry no longer wraps twice), so
rendering `<App />` directly from any entry never lacks a Provider.
Assets `?v=2.0.4`, SW cache `readmei-v2.0.4`, record format unchanged.
Fresh jsdom verification: no such error, all five tabs render.

#### v2.0.3 Startup compatibility guards + visible errors (2026-12-21)

v2.0.2 still showed "failed to load" in fresh online browsers: the startup
path had many unguarded browser APIs (matchMedia in settings
render/tilt/theme/install detection, FitOneLine canvas measuring, liquid
ResizeObserver/IntersectionObserver construction, Intl date formatting,
Turnstile render, YouTube player, AbortController); any of them missing or
throwing in a real browser/WebView sent the whole page to the error
boundary, and jsdom's default stubs hid this class of error. v2.0.3 guards
each one (failure skips that feature instead of blocking startup), and the
error boundary plus boot watchdog now show the actual error message
(visible `data-boot-error` small text) for screenshot diagnosis.
Assets `?v=2.0.3`, SW cache `readmei-v2.0.3`, record format unchanged.
Hostile-environment jsdom verification (matchMedia missing, RO/IO
constructors throwing, canvas throwing, fonts missing) renders all five
tabs.

#### v2.0.2 Fresh-open load failure fix (2026-12-21)

The v2.0.1 boot watchdog listened to all error events in capture phase, so
auxiliary resource failures (icons/fonts/analytics script),
ResizeObserver loop warnings, or unhandled promise rejections could clear
the root before/after render and wrongly show "failed to load" (jsdom
never dispatches resource error events, so local tests missed it). v2.0.2
judges startup success by actual root content, never clears content that
exists, extends the timeout to 25 seconds, and only warns early when
app.js itself fails to load; ResizeObserver/font events in
FitOneLine/liquid and legacy matchMedia `addListener` are guarded so older
browsers/WebViews without newer APIs no longer hit the error boundary.
Assets load with `?v=2.0.2`, SW cache `readmei-v2.0.2`, record format
unchanged.

#### v2.0.1 Black-screen cache fix (2026-12-21)

Assets load with `?v=2.0.1` to bypass long-cached v2.0.0 code in browsers;
`/assets/*` no longer sends immutable cache headers, avoiding old files
being cached mid-deploy and stuck long-term. The startup watchdog now
disarms only after successful render, and render errors show a reload
prompt. User record format and localStorage keys unchanged.

For v2.0.0 and the v1 series (v1.0.0–v1.27.0), see the
[v1 section of CHANGELOG.md](CHANGELOG.md#v12702026-12-21).
