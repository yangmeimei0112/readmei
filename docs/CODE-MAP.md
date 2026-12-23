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
| `fonts.ts` | 字體選項與載入 |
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
| `timerStyleSwipe.ts` | 番茄鐘樣式滑動切換（網頁版） |
| `pomodoroNav.ts` | 閱讀頁番茄鐘狀態導覽（網頁版） |
| `streamMusic.tsx` | YouTube 串流音樂 |
| `exams.tsx` | 考試倒數、滑刪、配速提示 |

### 設定／文件
| 檔案 | 用途 |
|---|---|
| `settings.tsx` | 設定頁：語言／字體／外觀／資料／關於／回饋 |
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
| `errorCodes.ts` | 錯誤碼目錄（45 碼，999 未知） |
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

### 更新／PWA／APK（網頁版專屬）
| 檔案 | 用途 |
|---|---|
| `updateNotice.ts`、`updateBanner.tsx` | 版本更新通知邏輯與橫幅 |
| `apkShellUpdate.ts` | APK 殼更新通知 |
| `systemBars.ts` | 系統列顏色跟隨淺／深色 |
| `widgetBridge.ts` | APK 桌面小工具橋接 |
| `pwa.ts` | PWA 安裝、更新偵測、裝置資訊 |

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
