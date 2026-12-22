# 讀咩 ReadMei 網頁版原始碼（v2.2.3，2026-12-22）

注意：部署根目錄 `index.html` 是手寫維護的部署檔（share-src 只建置
app.js／app.css，不產出 index）。index 內含 GEO 靜態介紹（H1＋功能
條列，放在 `.boot` 載入畫面內，App 掛載後整段被取代；boot.js 看門狗
判定時會剝除 `.boot`，不可把靜態文字移到 `.boot` 外，否則會誤判
App 已啟動、擋住載入失敗提示）與 JSON-LD（WebSite／WebApplication／
FAQPage／Organization）。之後同步建置更新 index 時必須保留這兩段。

v2.2.3 同步主版 v2.2.3（使用者「同步所有版本」）：
- 系統列底色跟隨 App 淺／深色（淺 #f2f2f7、深 #000000，不再
  綠色）：systemBars.ts 與主版共用——動態換新 meta theme-color、
  manifest-light／manifest-dark 變體依主題選用（初始連結指淺色
  變體）、APK 橋接 window.ReadMeiAndroid.setSystemBars(背景色,
  是否深色)，無橋接安靜跳過；外觀鏡像 localStorage app-appearance
  讓啟動早期選對顏色。舊綠色 manifest.webmanifest 已移除
  （部署根目錄改淺色內容相容舊連結）。
- APK 殼更新通知（apkShellUpdate.ts＋updateBanner.tsx 與主版
  共用）：只在 UA 帶 ReadMeiAndroid/<版號> 且殼版號落後
  apk-version.json latestShellVersion（2.2.3）時跳，只有
  「下載更新」（https://read-mei.vercel.app/download/readmei.apk）
  ＋「稍後再說」；內容更新只跳內容版號通知。SW 不快取
  apk-version.json，確保讀到最新殼版號。
- APK 桌面小工具橋接（widgetBridge.ts，網頁版專屬）：資料載入與
  每次進度／書本變更 pushWidgetState 推 updateWidget(JSON)
  （書名／目前頁／總頁／目前單元／百分比，沒書傳空狀態，
  去重＋300ms debounce）；開啟時 consumePendingPageIncrements()
  套用小工具「下一頁 +1」累積次數（不超過總頁）後立即同步。
- i18n 補 apk* 六語言文案；工作日誌 v2.2.3 六語言（含桌面
  小工具一項）；APP_VERSION／sw 快取／資產 ?v= 全升 v2.2.3。
- 測試：同步主版 systemBars／apkShellUpdate 測試＋新增
  widgetBridge 測試，69 tests 全過；tsc 型別檢查通過。

v2.2.2 同步主版 v2.1.0–v2.2.2（使用者「同步所有版本」）：
- 閱讀單本書畫面返回列右欄番茄鐘狀態（v2.1.0–v2.1.2：「一個人
  在讀書」圖示＋倒數／咖啡杯休息顯示＋暫停繼續，點時間跳專注頁、
  再點「閱讀」回原書）；focus.tsx／theme.css／ui.tsx（圖示）與主版
  同步，ui.tsx 維持手寫 FIELDS。
- 番茄鐘樣式可中斷連續滑動（v2.1.3，timerStyleSwipe.ts）。
- 版本更新通知（v2.2.0–v2.2.2，updateBanner.tsx／updateNotice.ts
  與主版共用）：網頁版接上真實偵測——pwa.ts createWebUpdateSource
  於開啟後／回前景／每 30 分鐘檢查部署版號（sw.js 快取名稱
  readmei-vX.Y.Z，取不到退回 index.html 的 app.js?v=），有新版才
  滑下橫幅；立即更新通知 waiting SW 接管後重載，稍後更新 10 分鐘
  再提醒、關閉重開直接新版。部署時根目錄 sw.js 的 CACHE 與 SHELL
  ?v= 必須同步升版，否則偵測不到新版。
- i18n 補 update* 六語言文案；工作日誌補 v2.0.7–v2.2.2 六語言
  條目；APP_VERSION／sw 快取／資產 ?v= 全升 v2.2.2；設定工作
  日誌日期 2026-12-22。網頁版專屬邏輯（localStorage 資料層、
  回饋直送＋mailto 備援、PWA 安裝、損壞救援、網頁版措辭）全保留。
- 測試：同步主版 updateNotice／timerStyleSwipe／pomodoroNav／
  i18n 測試（i18n 分組期望依網頁版日誌調整），49 tests 全過；
  tsc 型別檢查通過。

v2.0.5：修復 window.va 撞名——build.mjs 改 Bun format:"iife" 隔離作用域，壓縮變數不再掛 window 與 Vercel Analytics 互相覆寫（No QueryClient 真正根因）。

v2.0.4：修復「No QueryClient set」載入失敗——App 自帶 QueryClientProvider 包住 AppInner，main 入口不再重複包。

v2.0.3：啟動路徑瀏覽器 API 全面守衛（matchMedia/canvas/RO/IO/Intl/Turnstile/YouTube/AbortController 失敗不擋啟動），錯誤邊界與 boot 顯示實際錯誤訊息（data-boot-error 可見）。

v2.0.2：修復全新瀏覽器開啟誤顯示載入失敗——boot 看門狗改以 root 實際內容判定、忽略附屬資源錯誤與未處理拒絕、逾時拉長至 25 秒；FitOneLine／液體 ResizeObserver 與字體事件、matchMedia addListener 加舊瀏覽器守衛。

v2.0.1：黑畫面快取修正——資產以 ?v=2.0.1 載入避開長期快取的舊程式，main.tsx 渲染成功後才標記啟動並加錯誤邊界，boot 看門狗 root 被清空時也會顯示重新載入。

v2.0.0：意見回饋改為直接送出到同網域 `/api/feedback`
（`src/feedbackWeb.ts`：config 取 Turnstile site key、widget 驗證、
honeypot、送出計時），存 Neon `web_feedback` 進主版收件匣；
沒有 API 的環境（Muse 分享版）或送出失敗時保留內容退回 mailto。
CSP 需允許 challenges.cloudflare.com（script／frame／connect，
見根目錄 vercel.json）；service worker 不快取 `/api/`。
部署與環境變數見根目錄 README「網頁版回饋 API 部署」。
以下為先前版本紀錄（v1.25.0 以前，mail 敘述已被本版取代）。

v1.25.0 同步主版 v1.25.0：設定「安裝 APP」一鍵安裝按鈕改為主版
定版樣式——瀏覽器支援一鍵安裝（攔到 beforeinstallprompt）時顯示
說明文字＋下載圖示「立即安裝」按鈕（六語言 installNow／
installNowDesc），點按叫出原生安裝對話框；不支援只顯示步驟指引，
安裝完成顯示「已安裝」，取消回到指引。網頁版專屬的紀錄保存提醒
（installDataNote）保留在欄位下方。另補齊 share-src 原始碼先前
落後的 v1.24.4（專注最近紀錄日期與書名分兩行＋六語言工作日誌
條目），工作日誌新增 v1.25.0／v1.24.4 條目，APP_VERSION 與
service worker 快取版本同步為 v1.25.0，share-src/index.html
單檔版已重新產生（內嵌新版 app.js／app.css）。

v1.24.3 一次同步主版自網頁版 v1.21.1 後的全部更新：Android 傾斜
授權修正、無感應器隱藏動態效果欄、番茄鐘樣式名稱／左右箭頭淡出
與名稱上下等距、回收站全選勾選方框（無外層底框）、工作日誌 1.x
系列分組下拉、書架捲動／分頁（icon 切換、與標題同高）、配速只
顯示綁定書、最近紀錄書名完整顯示、效能優化、CSV 公式注入與匯入
驗證、新增書總頁數必填、設定帳號 Coming Soon、安裝 APP 依裝置／
瀏覽器偵測指示＋已安裝偵測、隱私政策開發者／信箱換行縮字、
長按提示淡出收合、進度環置中。正式網址 read-mei.vercel.app
（Vercel 專案 readmei，由 parent 部署 `share-src/index.html`
單檔版：app.js／app.css／manifest／icon 皆內嵌 data URI，
與先前部署方式相同）。

介面沿用主版（du-shu-jin-du-ji-lu v1.25.0）的 React 原始碼，
`src/api.ts` 為 localStorage 資料層（起始空白、免註冊、每位使用者
各自獨立、換裝置不同步，建議匯出 JSON 備份；localStorage key 與
備份檔 app 欄位維持 reading-progress 不變，舊備份可直接匯入），
回饋收件匣移除、意見回饋改 mailto 並自動附裝置資訊（品牌／型號／
系統／瀏覽器，`src/pwa.ts` 偵測），隱私政策為網頁版六語言
（`src/privacyContent.ts`，含傾斜／安裝偵測只在本機、帳號佔位
揭露），工作日誌保留網頁版歷史，v1.24.3 條目記錄該次同步、
v1.24.4／v1.25.0 條目沿用主版（六語言）。開發者名稱「咩創意工作室 meicreativestudio」、聯絡／
回饋信箱 meicreativestudio.tw@gmail.com（不用本名）。

PWA 可安裝：`../assets/manifest.webmanifest`＋`../assets/sw.js`
（快取版本 readmei-v1.25.0）＋天空藍 icon（icon-192/512、
maskable、apple-touch-icon），設定「安裝 APP」欄依偵測到的裝置／
瀏覽器顯示對應步驟、已安裝顯示「已安裝」，支援的瀏覽器另有「立即安裝」
一鍵按鈕（pwa.ts 的 beforeinstallprompt）。

重新打包（需要主版的 node_modules 提供 react／tailwind）：
在含 node_modules 的目錄放 share-src/src 與 build.mjs，執行
`bun build.mjs`，把 dist/app.js、dist/app.css 複製到 ../assets/，
並重新產生 share-src/index.html 單檔版。同步主版時注意：
App.tsx 的 SafeAreaTopScrim 改回 env(safe-area-inset-top) div、
ui.tsx 的 FIELDS 維持手寫（不用 actionFields macro）、
settings.tsx 移除回饋收件匣並保留 API 直接送出＋mailto 備援表單（feedbackWeb.ts）、pwa 一鍵安裝
（installNow 按鈕＋installDataNote 提醒）與 download 圖示、
api.ts 補主版新增設定（v1.24.3 補 shelfDisplay、addBook 總頁數
必填、匯入設定驗證與目前頁數夾限）。i18n 空狀態第三行、
tiltDataNoteLine2、dataNote、feedbackSent／feedbackIntro／
feedbackAutoNote、privacySummary3、installDataNote
為網頁版措辭，勿被主版帳號／伺服器版覆蓋。

## Service worker scope（2026-12-19 確認）

平台只提供 `index.html` 與 `assets/` 下的檔案，根目錄 `sw.js`
不會被提供（會 404），因此 service worker 無法取得根目錄 scope
控制整個 App；`assets/sw.js` 註冊只涵蓋 `assets/`，離線殼為加分
嘗試、失敗不影響使用。安裝成 App 走 manifest＋icon 路徑
（iOS「加入主畫面」、Android／Mac／Windows 安裝提示或選單），
不受此限制影響。
