# 儲存庫指南 Repo Guide

[繁體中文](#繁體中文)｜[English](#english)

## 繁體中文

這份文件說明讀咩 ReadMei 儲存庫每個資料夾／重要檔案的用途、部署流程、
APK 更新流程與版本統一原則，方便之後整理與查詢資料。

### 每個資料夾／重要檔案是做什麼的

| 路徑 | 用途 |
|---|---|
| `index.html` | 網頁版入口頁，載入 `assets/` 資產；部署時倒數第二上傳（只在 `apk-version.json` 之前） |
| `assets/app.js` | 網頁版主程式 bundle（IIFE 打包，勿手改） |
| `assets/app.css` | 網頁版樣式（建置產物，勿手改） |
| `assets/boot.js` | 啟動看門狗：判定啟動成功、顯示實際錯誤 |
| `assets/analytics.js` | Vercel Web Analytics 載入腳本（同源） |
| `assets/*.png`、`icon-*.png`、`apple-touch-icon.png` | PWA／桌面圖示 |
| `sw.js` | Service worker：離線殼快取（快取名稱含版本號）、更新偵測 |
| `manifest-light.webmanifest` | PWA 安裝資訊（淺色，theme `#f2f2f7`） |
| `manifest-dark.webmanifest` | PWA 安裝資訊（深色，theme `#000000`） |
| `manifest.webmanifest` | 舊連結相容（淺色內容） |
| `apk-version.json` | APK 殼最新版號 `latestShellVersion`＋下載連結 |
| `download/readmei.apk` | 正式簽名 APK 檔，供使用者下載更新 |
| `vercel.json` | 安全標頭（CSP 等）、快取、content-type、額度檢查 Cron |
| `api/feedback.js` | 網頁版回饋 API 入口（Vercel Function） |
| `api/backup.js` | 雲端備份 API 入口（v2.3.0，Vercel Function） |
| `lib/backup-core.js` | 雲端備份核心（密文儲存、限流、額度提醒） |
| `docs/CLOUD-BACKUP.md` | 雲端備份說明、加密方式與環境變數 |
| `docs/CODE-MAP.md` | 程式檔分類索引：改哪個功能去哪找 |
| `docs/ERROR-CODES.md` | 錯誤碼對照表 |
| `lib/feedback-core.js` | 回饋 API 核心邏輯（限流、驗簽、Neon 查詢） |
| `docs/web-feedback-schema.sql` | 回饋資料表建表 SQL |
| `docs/REPO-GUIDE.md` | 本文件 |
| `client/` | 主版前端原始碼 |
| `server/` | 主版後端原始碼（回饋收件匣簽章連接等） |
| `drizzle/` | 主版資料庫 schema／migration |
| `share-src/` | 網頁版建置來源（`build.mjs` IIFE 打包） |
| `tests/` | 主版邏輯測試（Bun test） |
| `package.json`、`bunfig.toml`、`tsconfig.base.json` | 建置與型別設定 |
| `space.json` | Muse Space 設定 |
| `README.md` | 專案說明（繁中＋英文） |
| `CHANGELOG.md` | 版本紀錄（繁中＋英文） |
| `NOTICE.md` | 授權與第三方聲明（繁中＋英文） |

注意：`readmei-github.zip` 為早期原始碼包、`.bun-cache/` 與
`node_modules/` 為本機建置快取，不是部署必要檔案，整理時可忽略。

### 部署流程（read-mei.vercel.app）

1. Vercel 專案 `readmei` 已連結本 repo，push `main` 自動部署
   read-mei.vercel.app，不需手動部署。
2. 上傳順序：**先資產、再 `index.html`、`apk-version.json` 永遠最後**
   （assets → download/apk 與根目錄設定檔 → `sw.js` → 文件 →
   `index.html` → **`apk-version.json` 最後**）。
   `apk-version.json` 是對外公布「最新版號」的開關：它一上線，
   舊版使用者就會看到更新通知，所以必須等主程式、index、APK
   全部上完才傳，否則部署半套時使用者按更新、重載仍是舊版，
   通知會再跳出來叫他更新同一個版本（v2.22.1 起 App 端另有
   保險：通知前先驗證 index 與 app.js 版號吻合才通知；
   部署順序與保險兩層都要守）。
3. 網頁版 bundle 必須 **IIFE（或 ESM）隔離打包**
   （`share-src/build.mjs` 的 Bun `format: "iife"`），
   頂層變數不可掛上 `window`（v2.0.5 `window.va` 撞名教訓）。
4. 每次發布同步升版：App 版號、資產 `?v=`、`sw.js` 快取名稱、
   工作日誌、README／CHANGELOG 版本紀錄。
5. 部署後驗證清單（真瀏覽器、含第三方腳本）：
   - 首頁正常載入、不是黑畫面或「載入失敗」
   - 重新載入一次仍正常
   - 設定頁顯示目前版本正確
   - `GET /api/feedback?action=config` 回 `enabled:true`
   - `/apk-version.json` 的 `latestShellVersion` 正確
   - `/download/readmei.apk` 可下載
   - manifest 淺／深變體可開啟、theme_color 無綠色殘留

### APK 更新流程

- APK 是 WebView 殼，載入線上 read-mei：**內容更新自動生效**，
  使用者不用下載新 APK，只會看到內容版號更新通知。
- 只有殼本身變更（系統列顏色、桌面小工具、icon、權限等原生功能）
  才需要新 APK：
  1. 殼版號升版（versionName 與 UA 標記 `ReadMeiAndroid/<版號>` 同步）。
  2. 用正式簽名金鑰打包（同一把金鑰才能覆蓋更新、保留資料；
     金鑰與密碼不進 repo、不經聊天）。
  3. 新 APK 放 `download/readmei.apk`。
  4. `apk-version.json` 的 `latestShellVersion` 升到新殼版號。
  5. push 部署後，舊殼使用者開啟 App 會看到「下載更新／稍後再說」
     通知，點下載更新直接下載新 APK 覆蓋安裝。
- **內容更新不要升 `latestShellVersion`**，否則會誤叫使用者下載 APK。

### 版本統一原則

- 主版（Muse Space）、網頁版（Muse 分享版）、read-mei 網站、
  GitHub、APK 殼，**統一同一個版號**（例如全部 v2.3.2）：
  內容版與 APK 殼版號對齊，不再分開編號（2026-12-23 使用者核准，
  殼 v2.2.6 重打包為 v2.3.2 與內容版統一）。
- APK 檔名帶版號註記：`readmei-v<版號>.apk`（例如
  `readmei-v2.3.2.apk`），三處一致：`your_files/`、
  `readmei-apk/download/`、`readmei-github/download/`；
  網站固定下載路徑 `download/readmei.apk` 內容與版號檔相同。
- 打包新殼時 versionName、versionCode、UA 標記
  `ReadMeiAndroid/<版號>`、`apk-version.json` 的
  `latestShellVersion` 與 `latestWebVersion` 全部用同一版號。
  只有內容更新、殼未變更時不要升 `latestShellVersion`
  誤叫使用者下載 APK（見上方 APK 更新流程）；下次打包殼時
  直接對齊當時內容版號。
- 先在主版完成並驗證，再同步網頁版與部署檔案，上傳 GitHub 部署
  read-mei，最後打包 APK；逐處確認版號再交付。
- Muse 公開連結需在分享連結 UI 同步更新才會換新版（連結不變）。
- 資料保存規則見 README，任何發布不可違反。

---

## English

This document explains what each folder/file in the 讀咩 ReadMei
repository is for, the deployment flow, the APK update flow, and the
version-unification principle, for easier organization and lookup later.

### What each folder / important file does

| Path | Purpose |
|---|---|
| `index.html` | Web-version entry page; loads `assets/`; uploaded second-to-last when deploying (only before `apk-version.json`) |
| `assets/app.js` | Web-version main bundle (IIFE; do not hand-edit) |
| `assets/app.css` | Web-version styles (build artifact; do not hand-edit) |
| `assets/boot.js` | Startup watchdog: judges startup success, shows real errors |
| `assets/analytics.js` | Vercel Web Analytics loader (same-origin) |
| `assets/*.png`, `icon-*.png`, `apple-touch-icon.png` | PWA / home-screen icons |
| `sw.js` | Service worker: offline shell cache (versioned cache name), update detection |
| `manifest-light.webmanifest` | PWA install metadata (light, theme `#f2f2f7`) |
| `manifest-dark.webmanifest` | PWA install metadata (dark, theme `#000000`) |
| `manifest.webmanifest` | Legacy-link compatibility (light content) |
| `apk-version.json` | Latest APK shell version `latestShellVersion` + download URL |
| `download/readmei.apk` | Release-signed APK for user update downloads |
| `vercel.json` | Security headers (CSP etc.), cache and content-type rules |
| `api/feedback.js` | Web feedback API entry (Vercel Function) |
| `lib/feedback-core.js` | Feedback API core logic (rate limiting, signature verification, Neon queries) |
| `docs/web-feedback-schema.sql` | Feedback table-creation SQL |
| `docs/REPO-GUIDE.md` | This document |
| `client/` | Main-version frontend source |
| `server/` | Main-version backend source (feedback inbox signed connection, etc.) |
| `drizzle/` | Main-version database schema / migrations |
| `share-src/` | Web-version build source (`build.mjs` IIFE bundling) |
| `tests/` | Main-version logic tests (Bun test) |
| `package.json`, `bunfig.toml`, `tsconfig.base.json` | Build and type settings |
| `space.json` | Muse Space settings |
| `README.md` | Project readme (Traditional Chinese + English) |
| `CHANGELOG.md` | Changelog (Traditional Chinese + English) |
| `NOTICE.md` | License and third-party notices (Traditional Chinese + English) |

Note: `readmei-github.zip` is an early source archive; `.bun-cache/` and
`node_modules/` are local build caches. None are required for deployment
and can be ignored when organizing.

### Deployment flow (read-mei.vercel.app)

1. The Vercel project `readmei` is connected to this repo; pushing to
   `main` auto-deploys read-mei.vercel.app. No manual deployment needed.
2. Upload order: **assets first, then `index.html`, and
   `apk-version.json` always last**
   (assets → download/apk and root config files → `sw.js` → docs →
   `index.html` → **`apk-version.json` last**).
   `apk-version.json` is the switch that publishes the "latest
   version": once it is live, old-version users see the update
   notice, so it must go up only after the main program, index, and
   APK are all deployed — otherwise a mid-deploy user taps update,
   reloads into the old version, and gets asked to update to the
   same version again. (Since v2.22.1 the app also safeguards this:
   it verifies the index and app.js versions match before notifying.
   Keep both layers.)
3. The web bundle must be **IIFE- (or ESM-) isolated**
   (Bun `format: "iife"` in `share-src/build.mjs`); top-level variables
   must not leak onto `window` (the v2.0.5 `window.va` collision lesson).
4. Bump together on every release: app version, asset `?v=`, `sw.js` cache
   name, in-app work log, README/CHANGELOG entries.
5. Post-deploy verification checklist (real browser, third-party scripts
   included):
   - Homepage loads normally — no black screen or "failed to load"
   - Reload once; still normal
   - Settings shows the correct current version
   - `GET /api/feedback?action=config` returns `enabled:true`
   - `/apk-version.json` has the correct `latestShellVersion`
   - `/download/readmei.apk` downloads
   - Light/dark manifests open; no green theme_color residue

### APK update flow

- The APK is a WebView shell loading the live read-mei site: **content
  updates apply automatically**; users do not download a new APK and only
  see the content-version update notice.
- A new APK is needed only when the shell itself changes (system-bar
  colors, home-screen widget, icon, permissions, other native features):
  1. Bump the shell version (versionName and the UA marker
     `ReadMeiAndroid/<version>` together).
  2. Package with the release signing key (the same key is required for
     overwrite updates that keep data; key and password never enter the
     repo or chat).
  3. Place the new APK at `download/readmei.apk`.
  4. Raise `latestShellVersion` in `apk-version.json` to the new shell
     version.
  5. After pushing/deploying, old-shell users see a "Download update /
     Later" notice on launch; tapping download fetches the new APK for
     overwrite install.
- **Do not raise `latestShellVersion` for content updates**, or users will
  be wrongly asked to download the APK.

### Version unification principle

- Main version (Muse Space), web version (Muse shared version), the
  read-mei site, GitHub, and the APK shell all share **one version number**
  (e.g. everything at v2.3.2): the content version and the APK shell
  version are aligned, no longer numbered separately (approved by the
  user on 2026-12-23; shell v2.2.6 was repackaged as v2.3.2).
- APK filenames carry the version: `readmei-v<version>.apk` (e.g.
  `readmei-v2.3.2.apk`), identical in three places: `your_files/`,
  `readmei-apk/download/`, and `readmei-github/download/`; the site's
  fixed download path `download/readmei.apk` holds the same file.
- When packaging a new shell, versionName, versionCode, the UA marker
  `ReadMeiAndroid/<version>`, and both `latestShellVersion` and
  `latestWebVersion` in `apk-version.json` all use that one version.
  For content-only updates with no shell change, do not raise
  `latestShellVersion` and wrongly prompt an APK download (see the APK
  update flow above); align to the then-current content version at the
  next shell packaging.
- Finish and verify on the main version first, then sync the web version
  and deployment files, push to GitHub to deploy read-mei, and package the
  APK last; confirm the version at each surface before delivering.
- The Muse public link only picks up the new version after syncing in the
  Share link UI (the link itself does not change).
- See the data preservation rules in the README; no release may violate
  them.
