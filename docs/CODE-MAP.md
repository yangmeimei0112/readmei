# 程式檔分類索引 Code Map

改哪個功能去哪找。`share-src/src/` 是網頁版（read-mei）原始碼，
`client/src/` 是主版前端原始碼，兩邊多數檔案同名同功能、需同步
修改；標「網頁版專屬」只在 share-src，「主版專屬」只在 client。

> 整理原則（2026-12-23）：先做分類索引、不大規模搬移檔案。
> 現有檔案以扁平結構互相 import，搬移需改全部 import 路徑並
> 重新驗證建置與主版同步，風險高於收益；日後若要搬移，依下表
> 分類分批進行、每批跑完整測試。

## 依功能分類

### 入口與導覽
| 檔案 | 用途 |
|---|---|
| `main.tsx` | 程式入口、錯誤邊界、錯誤回報安裝 |
| `App.tsx` | App 主體、五分頁導覽、閱讀頁圖塊與拖曳 |
| `tabRoot.ts` | 點導覽列回分頁根頁（pop-to-root） |
| `ui.tsx` | 共用 UI 元件、圖示（StrokeIcon）、`APP_VERSION` |
| `theme.css` | 設計 token、淺／深色、元件樣式 |
| `themeColor.ts` | 主題色選項與套用 |
| `fonts.ts` | 字體選項與載入；waitFontSlicesReady 等選定字體首頁切片就緒（v2.21.3，tests/fonts.test.ts） |
| `swipeDismiss.ts` | 彈窗下滑收回手勢 |

### 閱讀／書架
| 檔案 | 用途 |
|---|---|
| `bookshelf.tsx` | 書架、新增／編輯書、單元設定 |
| `bookPages.ts` | 閱讀圖塊分頁計算 |
| `bookReveal.ts` | 新增書後捲動與白框閃爍 |
| `shelfPaging.ts` | 書架捲動／分頁切換 |
| `pageStep.ts` | 翻頁連點／長按步進 |
| `liquid.ts` | 液體物理模型（水面形狀、動力學） |
| `liquidCover.tsx` | 液體 Canvas 繪製、小封面、本週閱讀卡、進度條 |
| `tilt.ts` | 裝置傾斜感應（液體跟隨） |
| `study.ts` | 進度／配速／連續天數等計算 |

### 專注／考試
| 檔案 | 用途 |
|---|---|
| `focus.tsx` | 番茄鐘、六款樣式、專注紀錄 |
| `focusStats.tsx`、`stats.ts` | 專注頁統計圖表（v2.21.0）：週／月切換、長條＋折線、月熱力圖、各書占比、空狀態；stats.ts 純邏輯（週一到週日、彙總、占比合併），資料來自 getState 的 statsDaily／statsByBook，tests/stats.test.ts |
| `timerStyleSwipe.ts` | 番茄鐘樣式滑動切換（網頁版） |
| `pomodoroNav.ts` | 閱讀頁番茄鐘狀態導覽（網頁版） |
| `streamMusic.tsx` | YouTube 串流音樂 |
| `exams.tsx` | 考試倒數、滑刪、配速提示 |

### 設定／文件
| 檔案 | 用途 |
|---|---|
| `settings.tsx` | 設定頁：語言／字體／外觀／資料／關於／回饋 |
| `settingsIcons.tsx` | 設定各列專屬圖示（方案 A 主題色底、灰色例外，v2.13.0） |
| `versionCheck.ts`、`versionCheckSection.tsx` | 設定版本檢查（內容／APK 目前與最新、同步／更新按鈕） |
| `devTest.ts`、`devTestSection.tsx` | 開發者測試：連點版本號、密碼雜湊、裝置預覽（v2.9.0） |
| `i18n.tsx` | 六語言文案字典與翻譯 |
| `privacyContent.ts` | 隱私權政策全文（六語言） |
| `termsContent.ts` | 使用條款全文（六語言） |
| `workLogContent.ts` | 工作日誌（六語言，每版條目） |
| `localizedDocs.ts` | 文件在地化輔助（英式拼寫等） |
| `installGuide.ts` | 安裝 APP 裝置偵測與步驟 |
| `installPrompt.ts` | 一鍵安裝提示（主版專屬） |
| `spaceTarget.ts` | Space 目標判定（主版專屬） |
| `Widget.tsx`、`widget-kit/` | Muse 小工具（主版專屬） |

### 資料層
| 檔案 | 用途 |
|---|---|
| `api.ts` | 資料層：share 為 localStorage、client 為 Space API；匯出／匯入／回收站／損壞救援 |
| `server/src/actions.ts` | 主版後端動作（回饋收件匣、簽章連接） |
| `server/src/schema.ts`、`drizzle/` | 主版資料庫 schema 與 migration |

### 回饋／錯誤回報
| 檔案 | 用途 |
|---|---|
| `feedbackWeb.ts` | 網頁版回饋送出＋Turnstile（網頁版專屬） |
| `errorReport.ts` | 錯誤自動回報偵測與佇列（網頁版專屬） |
| `errorCodes.ts` | 錯誤碼目錄（57 碼，999 未知） |
| `api/feedback.js`、`lib/feedback-core.js` | 回饋 API（Vercel＋Neon） |
| `lib/error-codes.js` | 錯誤碼伺服器鏡像 |
| `docs/ERROR-CODES.md` | 錯誤碼對照表 |

### 雲端備份（v2.3.0）
| 檔案 | 用途 |
|---|---|
| `cloudBackup.ts` | 加密（AES-GCM／PBKDF2）、同步碼、自動上傳狀態機（網頁版專屬） |
| `cloudBackupSection.tsx` | 設定頁雲端備份區塊與彈窗（網頁版專屬） |
| `api/backup.js`、`lib/backup-core.js` | 雲端備份 API（密文儲存、限流、額度提醒） |
| `docs/CLOUD-BACKUP.md` | 雲端備份說明與環境變數 |

### NFC 移轉（v2.5.0）
| 檔案 | 用途 |
|---|---|
| `nfcTransfer.ts` | 原生橋接合約（含 v2.22.0 防呆 warning 事件）、payload 剔密鑰、接收預覽解析、錯誤對應、QR 自行編碼、防呆判定純函式（雜湊比大小／RSSI 門檻／停滯／頁面飛行節奏，client 鏡像） |
| `nfcTransferSection.tsx` | 設定頁 NFC 移轉區塊與傳送／接收流程（網頁版專屬，僅 APK 顯示）；v2.22.0 兩邊都傳送琥珀提示卡＋一鍵切接收、12 秒溫和提示、等待→配對→傳送→完成同一 SVG 不卸載連續變換、資料頁弧線飛＋進度環／文字線＋速度連動 |
| APK `NfcTransferManager.java` | NFC 移轉原生核心（HCE＋BLE GATT 加密傳輸）；v2.22.0 傳送等待 BLE 掃描偵測對方傳送廣播（RSSI ≥ −65 持續 1.5s、雜湊比大小指定一邊改接收、掃描權限選用拒絕不擋傳送，`readmei-apk/app-src/`） |

### 本機通知（v2.7.0，網頁版專屬）
| 檔案 | 用途 |
|---|---|
| `notifications.ts` | 通知設定（本機保存）、排程計算（每日／考試／番茄鐘／備份／彙整／更新／安靜時段）、原生橋接對接 |
| `notificationScheduler.ts` | 資料變動自動重算整包交給殼（debounce） |
| `notificationSection.tsx` | 設定頁「通知」區塊（APK 完整／舊殼更新說明／非 APK 說明） |

### 載入動畫（v2.6.3 起；v2.22.0 開頭靜止 0.4s／整輪 2.25s 四處對齊，tests/bootTiming.test.ts 守門）
| 檔案 | 用途 |
|---|---|
| `bootLogo.tsx` | Logo 動畫元件（環／書／文字線／名稱，逐幀定版）；圖層順序 ring-track→ring→book→tline，書永遠在環之上（v2.21.2，tests/bootLogoLayer.test.ts 守門；APK BootSplash 同順序） |
| `bootGate.tsx`、`bootGateLogic.ts` | 載入閘門：開場播完進轉圈才掛載 App＋預載（v2.20.0 動畫隔離，bundle 執行延後判定 appLoadDelayMs）、沒載好轉圈短弧、載好滑停回 Logo、交接淡出 |
| `assets/boot.js`、`assets/boot-head.js` | 啟動看門狗＋主程式延後注入（boot.js，判定同 appLoadDelayMs）／更新標記判定（boot-head.js，head 同步）；正式站 CSP 禁內嵌腳本，index.html 不得放可執行內嵌 script（v2.20.1，tests/bootLoaderCsp.test.ts 守門） |
| `animationPriority.ts` | 非核心初始化延後到動畫結束（readmei-boot-done 事件）後空閒時執行 |
| `bootRingSpin.ts` | 繞圈／停回角度控制器（WAAPI transform） |
| `loadingAnimationTest.tsx` | 設定「測試載入動畫」暫時按鈕（使用者說移除才移除） |
| `index.html` 靜態 boot | 網站首屏同一套動畫（visually-hidden 介紹＋JSON-LD 勿動） |
| APK `BootSplashView.java` | 原生層開場／更新動畫（SurfaceView 專用繪製執行緒，v2.20.0；`readmei-apk/app-src/`，橋接 supportsNativeBoot/nativeBootReady/requestUpdateBoot） |

### 更新／PWA／APK（網頁版專屬）
| 檔案 | 用途 |
|---|---|
| `updateNotice.ts`、`updateBanner.tsx` | 版本更新通知邏輯與橫幅 |
| `apkShellUpdate.ts` | APK 殼更新通知 |
| `systemBars.ts` | 系統列顏色跟隨淺／深色 |
| `widgetBridge.ts` | APK 桌面小工具橋接 |
| `pwa.ts` | PWA 安裝、更新偵測、裝置資訊；更新通知保險（v2.22.1）：通知前驗證 index 的 app.js?v= 與 app.js 內容版號都吻合才通知，部署半套不通知（tests/updateVerify.test.ts）。部署順序規則：`apk-version.json` 永遠最後上傳（見 docs/REPO-GUIDE.md 部署流程）。殼版號守門 tests/shellVersion.test.ts：SHELL_VERSION＝manifest versionName＝apk-version latestShellVersion，build-apk.sh 讀 manifest 不寫死（v2.22.1） |

## 常見修改去哪找

| 想改什麼 | 去哪 |
|---|---|
| 升版號 | `share-src/src/ui.tsx` 的 `APP_VERSION`＋`index.html` 資產 `?v=`＋`sw.js` 快取＋工作日誌 |
| 新增介面文案 | `i18n.tsx` 六語言各加一條（en-GB 可 null） |
| 改隱私政策 | `privacyContent.ts`（share＋client，六語言逐節對齊） |
| 改工作日誌 | `workLogContent.ts`（繁中＋四譯本，條目數相同） |
| 改液體顏色／物理 | `liquidCover.tsx`（繪製）／`liquid.ts`（物理） |
| 改資料格式／匯入 | `api.ts`（注意舊備份相容與損壞救援） |
| 改回饋限流 | `lib/feedback-core.js` |
| 改雲端備份加密／限流 | `cloudBackup.ts`／`lib/backup-core.js` |
| 改部署標頭／排程 | `vercel.json` |

## 測試位置

- `share-src/tests/`：網頁版（i18n、雲端備份加密、資料安全等）
- `tests/`：主版邏輯＋回饋／備份 API（mock DB）
- 跑法：`bun test tests`（各目錄內）

## 檔案存放位置（2026-12-24 整理）

- 現役原始碼：`workspace/readmei-github/`（share-src 為準，client/src 為舊鏡像）、
  `workspace/readmei-apk/`（含 signing 金鑰，勿刪）、`workspace/reading-widget-android/`（工具鏈）。
- 交付成品：`workspace/your_files/apk/`（各版 APK，最新版也在此）、`your_files/promo/`
  （宣傳影片 mp4 與腳本）、`your_files/plans/`（企劃書）、`your_files/reports/`（報告／模擬）。
- 封存備案：`workspace/archive/readmei/`（舊宣傳逐幀 `promo-frames/*.tar.zst` 逐版壓縮、
  `deploy/` 舊部署包、`misc/` 散檔）；還原用 `tar --zstd -xf <檔>`。
- APK 打包輸出到 `your_files/apk/readmei-v<版號>.apk`，再複製到兩處 `download/`
  （固定名 `readmei.apk` 為網站下載路徑）；download 只留最新版＋固定名，舊版在 your_files/apk。
