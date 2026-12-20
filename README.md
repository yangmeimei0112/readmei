# 讀咩 ReadMei

以書和單元記錄閱讀頁數的讀書進度 App：液體進度圖塊、長按快速翻頁、六款番茄鐘、考試倒數配速、六語言。

- 網頁版：https://read-mei.vercel.app
- 開發者：咩創意工作室 meicreativestudio
- 聯絡：meicreativestudio.tw@gmail.com
- 授權：見 [NOTICE.md](NOTICE.md)（本 repo 未附開源授權，保留所有權利）

## 儲存庫結構

- `index.html`：網頁版單檔版（JS／CSS／manifest／icon 以 data: URI 內嵌），
  Vercel 專案 `readmei` 連結本 repo，push `main` 自動部署到 read-mei.vercel.app。
- `vercel.json`：安全標頭（CSP、frame-ancestors、Permissions-Policy 等）與快取規則。
- `sw.js`、`manifest.webmanifest`：PWA 離線殼與安裝資訊（部署根目錄版）。
  部署時根目錄還需 `icon-192.png`、`icon-512.png`、`icon-maskable-512.png`、
  `apple-touch-icon.png` 四個圖示檔，且 `index.html` 的 manifest／icon 連結
  需由 data: URI 改指向這些檔案（由建置流程產生，勿手改部署檔）。
- `client/`、`server/`、`drizzle/`、`tests/`：主版（Muse Space／Android 方向）
  原始碼與測試；網頁版原始碼與主版共用大部分模組，資料層不同
  （網頁版 localStorage、主版資料庫）。

## 資料保存規則（發布時不可違反）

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

## 建置說明

- 主版以 Bun＋TypeScript 建置（`package.json` scripts：`build`、`typecheck`）。
- **外部建置限制：** `package.json` 的 `@hatch/space-sdk` 指向 Muse 私有 SDK
  的本機路徑（`file:/opt/hatch/...`），不在公開 registry 上。因此本 repo
  在外部環境無法完整建置主版；公開的目的是原始碼透明與網頁版部署，
  不是可直接複製建置的開源專案。網頁版單檔 `index.html` 為建置產物，
  由維護者在 Muse 環境建置後提交。
- 測試：`tests/` 為主版邏輯測試（Bun test）；部分測試需主版相依套件齊全。

## 安全與隱私

- 網頁版沒有自建伺服器與帳號，讀書紀錄只存使用者瀏覽器；網站由 Vercel 代管，
  代管商會處理基本連線日誌。詳見 App 內隱私權政策與使用條款。
- 外部連線僅 Google Fonts（字體）與 YouTube（專注音樂嵌入，
  使用 youtube-nocookie 網域）；無廣告、無行為分析 SDK。
- 安全標頭見 `vercel.json`。現行單檔以 data: URI 載入 JS／CSS／manifest，
  CSP 因此需允許 `script-src data:`／`style-src data:`，防護力有限；
  拆成多檔案部署（同源 app.js／app.css）後應收緊為嚴格 CSP
  （移除 data:、style 僅保留必要 `'unsafe-inline'`），並先以
  Report-Only 驗證無違規再 enforce。
