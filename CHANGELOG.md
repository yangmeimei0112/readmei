# 版本紀錄 Changelog

讀咩 ReadMei 版本紀錄（繁體中文＋English），由新到舊。
v1 系列條目整理自 App 內工作日誌（設定 → 關於 → 工作日誌）。

Release notes for 讀咩 ReadMei (Traditional Chinese + English), newest
first. The v1 entries are condensed from the in-app work log
(Settings → About → Work log).

---

## v2.22.2（2026-12-26）

**繁體中文**

- 文案修正：公開站首頁搜尋／分享說明、
  JSON-LD、FAQ、靜態介紹與 noscript，
  以及 App 內空狀態、網頁版提示、
  安裝／資料說明、隱私摘要與隱私權
  政策註記（六語言），舊的「只存在
  瀏覽器」說法全數改為
  預設本機＋可選雲端備份加密上傳
  （伺服器只存密文）＋同步碼／密碼
  還原＋沒開備份建議匯出。
- 公開站 FAQ 小工具句改「可看目前
  書名與進度」，移除未實測的 +1 宣傳句。
- 內容 v2.22.2、殼維持 v2.22.1
  （latestWeb 2.22.2／latestShell 2.22.1），
  不用下載 APK。

**English**

- Wording fix: the public homepage search/share
  descriptions, JSON-LD, FAQ, static intro and
  noscript text, plus the in-app empty states,
  web-version notes, install/data notes, privacy
  summary and the privacy-policy note (six
  languages) no longer use the old browser-only
  wording that contradicted cloud backup.
  They now say records stay on your device by
  default, with optional cloud backup uploaded
  encrypted (ciphertext only on the server) and
  restored with a sync code or password, and
  regular export recommended without it.
- Public FAQ widget line now says widgets show
  the current book title and progress; the
  unverified "+1" claim is removed.
- Content v2.22.2, shell stays v2.22.1
  (latestWeb 2.22.2 / latestShell 2.22.1);
  no APK download needed.

---

## v2.22.1（2026-12-25）

**繁體中文**

- 更新通知保險：跳出「立即更新」前先確認
  新版主程式真的部署完成（index 引用的
  app.js 版號與 app.js 內容版號都吻合）
  才通知；部署半套時不通知、等下次開啟
  再檢查，修復更新完又被叫更新同一個
  版本的問題。驗證通過的版號不重複下載
  主程式驗證（串流讀取、找到版號即停）。
- 部署順序規則寫入 docs/REPO-GUIDE.md
  （繁英）與 CODE-MAP：`apk-version.json`
  永遠最後上傳（index 之後），它是公布
  最新版號的開關，全部上完才傳。
- 修復 APK 殼版號漏改：v2.22.0 的
  ErrorReporter.SHELL_VERSION 停在 2.21.2，
  UA 仍報舊版，更新完仍被叫重複更新。
  殼重打包對齊 v2.22.1（versionCode
  22201、SHELL_VERSION 2.22.1），
  build-apk.sh 改讀 manifest 版號不寫死，
  新增守門測試 shellVersion.test.ts 確保
  SHELL_VERSION＝manifest versionName＝
  apk-version latestShellVersion。
- 內容與 APK 殼同版 v2.22.1
  （latestWeb 2.22.1／latestShell 2.22.1），
  本次需更新 APK。

**English**

- Update notice safeguard: before showing
  "Update now", the app verifies the new main
  program is really deployed (the app.js version
  referenced by index and the version inside
  app.js both match). Mid-deployment it stays
  silent and re-checks next launch, fixing the
  notice asking to update to the same version
  again right after updating. A verified version
  is not re-downloaded for re-verification
  (streamed read, stops once the version is found).
- Deployment order rule documented in
  docs/REPO-GUIDE.md (zh/en) and CODE-MAP:
  `apk-version.json` is always uploaded last
  (after index) — it is the switch that publishes
  the latest version, so it goes up only once
  everything else is deployed.
- Fixed a missed APK shell version bump:
  v2.22.0 shipped with
  ErrorReporter.SHELL_VERSION still at 2.21.2,
  so the UA reported the old shell and the
  update notice kept repeating after updating.
  Shell repackaged as v2.22.1 (versionCode
  22201, SHELL_VERSION 2.22.1); build-apk.sh
  now reads the version from the manifest
  instead of hardcoding it, and a guard test
  (shellVersion.test.ts) enforces
  SHELL_VERSION = manifest versionName =
  apk-version latestShellVersion.
- Content and APK shell both v2.22.1
  (latestWeb 2.22.1 / latestShell 2.22.1);
  an APK update is needed this time.

---

## v2.22.0（2026-12-25）

**繁體中文**

- 載入開頭靜止 0.6 → 0.4 秒，整輪
  2.45 → 2.25 秒，四處對齊（index 靜態
  boot、theme.css、bootGateLogic
  BOOT_ANIMATION_MS=2250、APK 原生
  BootSplash INTRO_DELAY_MS=400），
  動畫優先原則不變。
- NFC 兩邊都按「傳送資料」防呆：傳送端
  等待時同時 BLE 掃描讀咩傳送廣播
  （RSSI ≥ −65 dBm 持續 1.5 秒判定，
  廣播格式不變、舊版對方也偵測得到），
  彈窗內滑入琥珀提示卡（橘色上箭頭徽章
  ＋波紋撞回動畫）；系統依一次性編號
  雜湊比大小指定一邊「這支改按接收
  資料」（一鍵切換）／另一邊保持傳送，
  廣播消失自動收起，繼續等待可手動收起。
  掃描權限選用：拒絕傳送照常、改靠
  12 秒溫和提示（傳送／接收兩版，涵蓋
  兩邊都接收；QR 備援仍在 20 秒）。
  不新增錯誤碼、不送錯誤回報；隱私政策
  補掃描說明（六語言）。
- NFC 連接中→連接成功改為同一個 SVG
  元件不卸載連續變換約 1.4 秒：手機停穩、
  波紋收攏、中心點長成徽章（邊框藍轉
  青綠）、勾勾一筆畫出、確認碼與按鈕
  淡入上浮；傳送中、完成接續同一元件。
- NFC 傳送中精細化：資料頁（圓角矩形＋
  文字線）沿弧線飛、微傾斜落地縮小，
  接收方向反向飛；傳送端進度環、接收端
  文字線跟著百分比；飛行節奏依真實進度
  速度連動，停滯 2 秒放慢＋軌道變淡＋
  「傳送變慢了」提示；完成徽章長回打勾。
  減少動態效果靜態顯示完成態。
- 內容與 APK 殼同版 v2.22.0
  （latestWeb／latestShell 皆 2.22.0，
  versionCode 22200），需下載 APK。

**English**

- Loading opening still frame 0.6s → 0.4s,
  one round 2.45s → 2.25s, aligned in all
  four places (static index boot, theme.css,
  bootGateLogic BOOT_ANIMATION_MS=2250,
  native APK BootSplash INTRO_DELAY_MS=400);
  the animation-first rule is unchanged.
- NFC both-phones-sending foolproofing: while
  waiting to send, the sender also BLE-scans
  for ReadMei sending advertisements (RSSI
  ≥ −65 dBm sustained 1.5s; advertisement
  format unchanged, so older peers are
  detected too) and slides an amber prompt
  card into the sheet (orange up-arrow badges,
  ripples bouncing back). The system compares
  the one-time ID hashes and designates one
  side to switch to Receive Data (one tap)
  while the other keeps sending; the prompt
  clears when the advertisement disappears,
  and Keep Waiting dismisses it manually.
  Scanning permission is optional: declining
  keeps sending working, falling back to the
  12-second gentle hint (send/receive versions,
  covering both-phones-receiving; QR fallback
  still at 20s). No new error code and no
  error report; the privacy policy gains a
  scanning note in all six languages.
- NFC connecting → connected is now one SVG
  component that never unmounts, morphing
  continuously over ~1.4s: phones settle,
  ripples gather in, the center dot grows
  into a badge (border blue → teal), the
  check draws itself, and the confirmation
  code and buttons fade up; transferring and
  done continue in the same component.
- Finer NFC transferring: data pages (rounded
  rectangle + text lines) fly along an arc,
  tilting slightly and shrinking as they land,
  reversed when receiving; the sender's
  progress ring and receiver's text lines
  follow the percentage; flight pace tracks
  the real progress rate, and a 2-second stall
  slows the pages, fades the track, and shows
  a "transfer slowed down" hint; on completion
  the badge grows back with its check. Reduced
  motion shows the static end state.
- Content and APK shell share v2.22.0
  (latestWeb / latestShell both 2.22.0,
  versionCode 22200); APK download required.

---

## v2.21.3（2026-12-24）

**繁體中文**

- 載入完成標準新增一項：選定字體不只等
  Google Fonts CSS 下載完，還要等首頁用到
  的 woff2 切片（依實際字重、介面字＋書名
  樣本）真的載好才揭露，進 App 後字不再
  閃一下換樣。等待只在開場播完進轉圈後
  進行（動畫隔離不變），全程非同步、不做
  版面量測；切片最多等約 6 秒、字體總等待
  上限 12 秒，逾時放行。系統字體跳過，
  其他字體／圖示／版號／統計維持不等。
  內容 v2.21.3、殼維持 2.21.2
  （latestWeb 2.21.3／latestShell 2.21.2），
  不用下載 APK。

**English**

- The loading-complete standard gains one
  item: the chosen font now waits not only
  for its Google Fonts CSS but for the woff2
  slices the home screen uses (actual
  weights, UI text + book-title sample), so
  text no longer flashes and swaps after
  entering. The wait runs only after the
  intro, while the ring spins (animation
  isolation unchanged), fully asynchronously
  with no layout measurement; slices wait at
  most ~6s and total font wait is capped at
  12s. System font is skipped; other fonts,
  icons, version check and analytics still
  do not block. Content v2.21.3, shell stays
  2.21.2 (latestWeb 2.21.3 / latestShell
  2.21.2); no APK download needed.

---

## v2.21.2（2026-12-24）

**繁體中文**

- 修復載入與更新動畫中 Logo 的書被外環
  蓋住：繪製順序改為軌道環→漸層環→書，
  書永遠在最上層（APK 原生開場／更新動畫
  與網頁版一致），動畫外觀與時間（開頭
  靜止 0.6 秒、整輪 2.45 秒、繞圈、停回、
  交接）不變。內容與 APK 殼同版 v2.21.2
  （latestWeb／latestShell 皆 2.21.2），
  本次需更新 APK。

**English**

- Fixed the book in the logo being covered
  by the outer ring during the loading and
  update animations: draw order is now track
  ring → gradient ring → book, so the book
  always stays on top (APK native intro /
  update animation and web alike). Look and
  timing (0.6s opening still frame, 2.45s
  per round, spinning wait, settle-back,
  handover) are unchanged. Content and APK
  shell share v2.21.2 (latestWeb/latestShell
  both 2.21.2); this update requires a new
  APK.

---

## v2.21.1（2026-12-24）

**繁體中文**

- 載入動畫開頭「進度條還沒跑」的靜止起始
  畫面由 1 秒改為 0.6 秒，整輪由 2.85 秒
  縮短為 2.45 秒；繞圈等待、停回與交接
  淡出不變。內容與 APK 殼同版 v2.21.1
  （latestWeb／latestShell 皆 2.21.1），
  APK 原生開場一併對齊 0.6 秒，本次需
  更新 APK。統計圖表（v2.21.0）一併包含
  在這版上線。

**English**

- The loading animation's opening still frame
  (before the progress arc starts drawing) is
  shortened from 1s to 0.6s, bringing one
  round from 2.85s down to 2.45s; the spinning
  wait, settle-back, and handover fade are
  unchanged. Content and APK shell share
  v2.21.1 (latestWeb/latestShell both
  2.21.1); the APK native intro aligns to
  0.6s as well, and this update requires a
  new APK. The statistics charts (v2.21.0)
  ship in this release too.

---

## v2.21.0（2026-12-24）

**繁體中文**

- 專注頁新增統計圖表（升級原「最近 7 天」卡）：
  週／月切換，連續閱讀天數、本週（月）專注
  與頁數大數字；週檢視專注長條＋閱讀頁數折線
  同圖，月檢視熱力圖（深淺＝專注分鐘，點某天
  看那天數字）；日均與跟上週／上月比較；
  下方各書占比橫條（書自己的顏色，未分類灰色
  放最後、其餘合併「其他」）；完全沒紀錄時
  顯示空狀態引導，不顯示一排 0。
- 統計的「週」改為週一到週日，跟閱讀頁
  「本週閱讀」一致（以前專注頁是最近 7 天
  滾動，數字會略有不同）。
- 資料結構與備份格式不變，只放大 getState
  彙總回傳範圍；純 div／SVG 不裝圖表套件，
  不進開場路徑。內容更新（latestWeb 2.21.0），
  APK 殼維持 2.20.1、不用下載 APK。

**English**

- Statistics charts on the Focus tab (upgrading
  the old Last 7 Days card): week/month switch,
  big numbers for reading streak, focus time
  and pages; the week view combines focus bars
  with a pages line, the month view is a
  heatmap (shade = focus minutes, tap a day to
  see its numbers); daily average and comparison
  with last week/month; a by-book breakdown
  below in each book's own colour (uncategorized
  last in grey, the rest merged as Other); an
  empty-state guide instead of a row of zeros
  when there are no records yet.
- A statistics "week" now runs Monday to
  Sunday, matching This Week on the Reading
  tab (the Focus tab previously used a rolling
  last 7 days, so numbers may differ slightly).
- Data structure and backup format unchanged;
  only the getState aggregate range grew. Pure
  div/SVG, no chart library, nothing added to
  the boot path. Content update (latestWeb
  2.21.0); APK shell stays 2.20.1, no APK
  download needed.

---

## v2.20.1（2026-12-24）

**繁體中文**

- 緊急修復 v2.20.0 正式網站重新載入失敗：
  v2.20.0 把主程式延後載入寫成 index.html
  內嵌腳本，正式站 CSP（script-src 無
  'unsafe-inline'）會擋掉內嵌腳本，重新載入
  時 app.js 永遠不注入、看門狗逾時顯示
  「載入失敗或太久了」。改由外部同源腳本
  負責（assets/boot.js 延後注入 app.js、
  新增 assets/boot-head.js 判定更新標記），
  CSP 維持嚴格不放寬；載入動畫隔離、外觀
  與時間不變，設定最下方官方 Threads 卡
  維持不變。
- 內容與 APK 殼同版 v2.20.1（需更新 APK）。

**English**

- Emergency fix for v2.20.0 failing to reload
  on the official website: v2.20.0 put the main
  program's deferred loading in an inline
  script in index.html, which the site's CSP
  (script-src without 'unsafe-inline') blocks,
  so on reload app.js was never injected and
  the watchdog timed out with "loading failed
  or took too long". Deferred loading now lives
  in external same-origin scripts (assets/boot.js
  injects app.js; new assets/boot-head.js checks
  the update marker), and the CSP stays strict.
  The isolated loading animation, its look and
  timing, and the official Threads card at the
  bottom of Settings are unchanged.
- Content and APK shell both v2.20.1
  (APK update required).

---

## v2.20.0（2026-12-24）

**繁體中文**

- 載入與更新動畫完全隔離播放：開場播放期間不
  載入主程式與資料（網頁版只先下載不執行），
  等環進入轉圈狀態才開始載入，載好後環停回
  正確位置再淡出；非核心初始化延後到動畫
  結束後。Android APK 開場與更新動畫改由
  SurfaceView 專用繪製執行緒播放、WebView
  延後到轉圈才建立載入，不跟網頁載入搶效能。
  動畫外觀與時間不變。
- 設定頁最下方新增官方 Threads 資訊卡：
  點按開啟官方帳號 @readmei.tw（圖示依官方
  螺旋造型以 App 線條風格重繪）。
- 內容與 APK 殼同版 v2.20.0（需更新 APK）。

**English**

- Loading and update animations now play fully
  isolated: during the intro, the main program
  and data do not load (the web version only
  downloads the bundle without executing it);
  loading starts once the ring enters its
  spinning state, and when it finishes the ring
  settles back into place before fading in.
  Non-core setup waits until the animation ends.
  In the Android APK, the intro and update
  animations render on a dedicated SurfaceView
  thread, and the WebView is only created and
  loaded once the spinner is up, so they never
  compete with web loading. Look and timing are
  unchanged.
- New official Threads card at the very bottom
  of Settings: tap to open @readmei.tw (icon
  redrawn from the official spiral shape in the
  app's line style).
- Content and APK shell both v2.20.0
  (APK update required).

---

## v2.19.0（2026-12-24）

**繁體中文**

- 新增更新動畫（六階段）：按「立即更新」或設定
  「同步到最新版」時，Logo 先在原畫面上浮現、
  背景變黑、環縮成短弧轉圈並顯示「正在更新
  版本」，轉圈建立後才在黑畫面底下套用新版與
  重新載入；載好後環停回正確位置、文字換回
  「讀咩 ReadMei」，再淡出回到更新前的頁面。
  套用失敗會淡回原畫面並顯示失敗提示，不假完成。
  Android APK 由原生層播放同一套更新動畫，
  網頁版／PWA／舊殼由網頁覆蓋層播放。
- 動畫優先：開場與更新動畫期間，資料預載與
  非核心初始化延後到動畫首幀／轉圈建立後才
  開始，不跟動畫搶效能。
- 內容與 APK 殼同版 v2.19.0（需更新 APK）。

**English**

- New six-stage update animation: tapping
  "Update Now" or Settings → "Sync to Latest"
  first raises the Logo over the current screen,
  fades the background to black, and shrinks the
  ring into a short spinning arc labeled
  "Updating to the new version"; only once the
  spinner is up does the new version apply and
  reload underneath the black screen. When
  loading finishes, the ring settles back into
  place, the text swaps back to "讀咩 ReadMei",
  and the screen fades back to where you were.
  If applying fails, it fades back and shows the
  failure notice instead of pretending to finish.
  The Android APK plays the same animation
  natively; web, PWA, and older shells use the
  web overlay.
- Animation-first loading: during the intro and
  update animations, data preloading and non-core
  setup wait until the first animation frame /
  spinner is on screen, so they never compete
  with the animation.
- Content and APK shell both v2.19.0
  (APK update required).

---

## v2.18.0（2026-12-24）

**繁體中文**

- 設定每一列的圖示改用 Lucide 圖示庫（lucide.dev，
  ISC 授權）：同一家族、同一線寬，大眾熟悉造型；
  底色維持方案 A 柔和主題色底，灰色例外與危險
  紅圖不變。AirDrop 保留自繪官方三圈造型；
  傾斜感應圖示改為手機搖晃（傾斜手機＋搖晃線），
  與通知「震動」直立圖示區分。
- 內容更新 v2.18.0，APK 殼維持 v2.17.0，
  不用下載 APK。

**English**

- Every Settings row icon now uses the Lucide icon
  library (lucide.dev, ISC license): one family, one
  stroke width, familiar shapes. Backgrounds keep the
  soft theme-color style, with the same gray exceptions
  and red danger icons. AirDrop keeps its hand-drawn
  official three-ring shape; the tilt sensing icon is
  now a shaking phone (tilted phone with shake lines),
  distinct from the upright vibration icon in
  Notifications.
- Content update v2.18.0; APK shell stays v2.17.0,
  no APK download needed.

---

## v2.17.0（2026-12-24）

**繁體中文**

- 載入動畫開頭「進度條還沒跑」的靜止起始畫面由
  0.3 秒改為 1 秒：只有淺色軌道環、進度弧未開始、
  書合起、文字線與名稱未出現，1 秒後銜接原本開場
  （一輪 2.15 秒→2.85 秒）；繞圈等待、轉圈短弧、
  停回與交接淡出不變。網頁靜態首屏、閘門、測試
  載入動畫與 APK 原生層一致。
- 內容與 APK 殼同版 v2.17.0（需更新 APK）。

**English**

- The loading animation's opening still frame — the
  progress bar has not started yet — now lasts 1s
  instead of 0.3s: only the pale track ring shows, the
  progress arc has not begun, the book stays closed,
  and the text lines and name have not appeared. After
  1s the original intro plays (one round 2.15s →
  2.85s); the spinning wait, short-arc spinner,
  settle-back, and handover fade are unchanged.
  Consistent across the static boot screen, the gate,
  the test animation, and the native APK.
- Content and APK shell both v2.17.0 (APK update required).

---

## v2.16.0（2026-12-24）

**繁體中文**

- 書架分頁模式的頁碼列固定在滿頁 3 本書底下的位置：
  最後一頁只有 2 本（或 1 本）時，下方留白補滿到
  3 本的高度，頁碼不再往上移，換頁時不再閃動。
- 內容更新 v2.16.0，APK 殼維持 v2.15.0，不用下載 APK。

**English**

- In paged bookshelf mode, the page-number row now stays
  fixed below a full page of 3 books: when the last page
  has only 2 books (or 1), blank space fills the height
  of 3 books, so the page numbers no longer move up or
  flicker when changing pages.
- Content update v2.16.0; APK shell stays v2.15.0,
  no APK download needed.

---

## v2.15.0（2026-12-24）

**繁體中文**

- 載入動畫開頭加 0.3 秒「進度條還沒跑」的靜止起始畫面：
  只有淺色軌道環可見，進度弧未開始畫、書維持合起、
  文字線與名稱未出現；0.3 秒後原本開場動畫整體平移
  銜接（一輪 1.85 秒→2.15 秒），繞圈等待、轉圈短弧、
  停回與交接淡出（底 1.2 秒、停 0.4 秒、Logo 1.8 秒）
  不變。網頁靜態首屏、閘門、測試載入動畫與 APK 原生層
  一致。
- 內容與 APK 殼同版 v2.15.0（需更新 APK）。

**English**

- The loading animation now opens with a 0.3s still starting
  frame — the progress bar has not started yet: only the pale
  track ring is visible, the progress arc has not begun
  drawing, the book stays closed, and the text lines and name
  have not appeared. After 0.3s the original intro plays,
  shifted as a whole (one round 1.85s → 2.15s); the spinning
  wait, short-arc spinner, settle-back, and handover fade
  (background 1.2s, pause 0.4s, Logo 1.8s) are unchanged.
  Consistent across the static boot screen, the gate, the test
  animation, and the native APK.
- Content and APK shell both v2.15.0 (APK update required).

---

## v2.14.0（2026-12-24）

**繁體中文**

- 載入等待改成網站轉圈：開場後資料未就緒時 Logo 外環縮成
  短弧（約 100 度）快速繞圈（0.9 秒一圈），載好後展開回
  原本弧長並滑停回 Logo 正確位置。網頁靜態首屏、閘門、
  測試載入動畫與 APK 原生層一致。
- APK 開場計時改首幀畫出才起算：點進來從頭播，不再播一半。
- 交接淡出放慢：底 1.2 秒先換主頁、Logo 停 0.4 秒、
  再 1.8 秒慢慢消失（網頁版同節奏）。
- 內容與 APK 殼同版 v2.14.0（需更新 APK）。

**English**

- Loading wait is now a website-style spinner: if data is not
  ready after the intro, the Logo ring shrinks to a short arc
  (~100 degrees) and spins fast (0.9s per revolution); when
  ready it expands back to its full arc and glides to a stop
  in the Logo position. Consistent across the static boot
  screen, the gate, the test animation, and the native APK.
- The APK intro clock now starts on the first drawn frame, so
  it plays from the beginning instead of halfway through.
- Slower handover fade: background becomes the home page over
  1.2s, the Logo pauses 0.4s, then fades over 1.8s (same on web).
- Content and APK shell both v2.14.0 (APK update required).

---

## v2.13.0（2026-12-24）

**繁體中文**

- 設定圖示重新設計：62 顆專屬圖示整顆重繪（無右下角徽章），
  底色統一跟隨主題色（柔和底＋深淺一階線條，七主題色與深淺
  模式自動適應）；未開放／回收站／條款／隱藏／測試維持灰色，
  清空與救援灰底紅圖。參考 iOS 設定與 SF Symbols 慣例，風格
  統一、大眾一看就懂、不重複。
- APK 原生開場動畫：原生層 Canvas 重繪播放，WebView 背後
  載入；外觀時間軸不變（1.85 秒開場→環繞圈→滑停回正確位置）。
  交接分兩段：Logo 留著、底先換主頁，Logo 再漸漸消失。
  只冷啟動播，逾時 12 秒出口，網頁版／PWA 不受影響。
- 內容與 APK 殼同版 v2.13.0（需更新 APK）。

**English**

- Redesigned Settings icons: 62 purpose-drawn icons (no corner
  badges), backgrounds unified with the theme color (soft tint,
  one-step darker/lighter strokes, all seven themes and both
  appearances); unavailable/Trash/Terms/hidden/test stay gray,
  destructive actions gray with red. Following iOS Settings and
  SF Symbols conventions — one consistent, instantly readable
  style with no repeats.
- Native APK boot animation: drawn and played in the native
  layer while the WebView loads behind it; look and timing
  unchanged (1.85s intro, ring spin, glide back into place).
  Two-stage handover: the Logo stays while the background
  switches to the home page first, then the Logo gradually
  fades away. Cold start only, 12s timeout exit; web/PWA
  unaffected.
- Content and APK shell both v2.13.0 (APK update required).

---

## v2.12.0（2026-12-24）

**繁體中文**

- 載入動畫環繞圈：開場一輪後資料未就緒，不再整套重播，
  改 Logo 外環順時針繞圈等待（加速 0.5 秒、之後 1.2 秒
  一圈，書與名字不動）；載好後環繼續往前約 0.9 秒滑停回
  正確位置、定格後淡入，無縫不跳格。網站靜態首屏同步
  繞圈，閘門接手依已繞時間接續角度；設定「測試載入
  動畫」示範完整四階段。減少動態效果與同工作階段不重播
  規則不變。
- 內容版 v2.12.0，APK 殼維持 v2.11.0（不用下載 APK）。

**English**

- Loading ring spin: after the intro round, if data is not
  ready the animation no longer replays in full; the Logo's
  outer ring spins clockwise instead (0.5s spin-up, then one
  revolution per 1.2s, book and name stay still). Once loaded,
  the ring glides forward and settles back into the exact
  Logo position in about 0.9s before fading in — seamless,
  no jump. The static first screen spins the same way and
  the gate resumes from the elapsed angle; Settings → Test
  loading animation demos all four stages. Reduced-motion
  and once-per-session rules unchanged.
- Content v2.12.0; APK shell stays v2.11.0 (no APK download).

---

## v2.11.0（2026-12-24）

**繁體中文**

- 常駐通知版面二選一（設定 → 通知）：頂端膠囊優先（預設，
  Android 16 Live Updates）／右側倒數優先（自訂版面，右邊
  大字倒數系統逐秒跳、不申請膠囊）；切換即時重發、計時不
  重來、選擇存本機。膠囊優先時附可展開「膠囊沒有顯示？」
  說明（Samsung 開發者選項 Live notifications for all apps
  步驟＋改選右側倒數退路）。
- AirDrop 分享備份圖示改官方造型（三圈同心弧線＋三角開口）
  線條重繪；設定頁所有欄位加設計彩色圓角圖示（深淺色適應）。
- 內容與 APK 殼同版 v2.11.0（versionCode 21100）。

**English**

- Ongoing-notification layout choice (Settings → Notifications):
  top capsule first (default, Android 16 Live Updates) or
  right-side countdown first (custom layout with a large
  countdown on the right, ticking by the system, no capsule
  request); switching reposts instantly without restarting the
  timer, stored on-device. Capsule mode includes an expandable
  "capsule not showing?" help note (Samsung Developer options
  "Live notifications for all apps" steps plus the right-side
  fallback).
- AirDrop backup-sharing icon redrawn in the official AirDrop
  shape (three concentric arcs, triangular opening) in ReadMei
  line style; every Settings row now has a designed colorful
  rounded icon (light/dark adaptive).
- Content and APK shell both v2.11.0 (versionCode 21100).

## v2.10.0（2026-12-24）

**繁體中文**

- 番茄鐘頂端倒數（Android 16 Live Updates）：倒數時頂端狀態列
  顯示膠囊倒數（系統逐秒跳動），暫停停在剩餘時間，結束／
  跳過／重置消失；常駐通知與操作不變，跟隨常駐通知開關。
  Samsung 可能需系統允許（開發者選項／商店核准）才顯示，
  未顯示退回常駐通知。通知右邊大圖 Logo 移除（一般提醒與
  常駐通知皆然），小圖示維持 Logo 剪影。內容與 APK 殼同版 v2.10.0
  （versionCode 21000）。

**English**

- Pomodoro status-bar countdown (Android 16 Live Updates): a
  countdown chip in the top status bar while the timer runs
  (ticking by the system), frozen at the remaining time when
  paused, removed on finish/skip/reset; the ongoing notification
  and its actions are unchanged and follow the same toggle.
  Samsung devices may need system allowance (developer option /
  store approval) for the chip; otherwise it falls back to the
  ongoing notification. The large Logo image on the right side
  of notifications is removed (reminders and ongoing alike);
  the small icon stays as the Logo silhouette. Content and APK
  shell both v2.10.0
  (versionCode 21000).

## v2.9.2（2026-12-24）

**繁體中文**

- 安裝安全提醒改為可展開收合：預設只顯示標題與向下箭頭，
  點按展開全文，再點收合（更新通知／版本檢查／下載 APK／
  通知舊殼說明四處共用）。

**English**

- The install safety note is now expandable: title and down
  arrow by default, tap to expand the full note, tap again to
  collapse (update notice, version check, Download APK, and
  the old-shell notification note).

## v2.9.1（2026-12-24）

**繁體中文**

- 設定頁重新排版為五大區：外觀與語言、資料與備份、通知、
  App 與版本、關於。只調順序與分區，功能與各區版面不變。

**English**

- Settings reorganized into five sections: Appearance & Language,
  Data & Backup, Notifications, App & Version, and About. Order
  and grouping only; features and layouts unchanged.

## v2.9.0（2026-12-24）

**繁體中文**

- 開發者測試第一期：連點版本號 7 次、自訂密碼解鎖（PBKDF2
  加鹽雜湊只存本機、session 解鎖、輸錯 5 次冷卻 1 分鐘），
  裝置預覽切換（iPhone／iPad／Android／APK／電腦／PWA），
  頂部提示條一鍵回真實裝置；假裝 APK 時原生功能顯示預覽
  說明不假裝成功。
- 修正記錄進度小視窗左滑開單元清單：全視窗（含遮罩、按鈕、
  輸入框）可起手，斜滑不被下滑關閉搶走，點按不受影響。
- 番茄鐘通知欄常駐通知（Android APK）：倒數中顯示階段與
  剩餘時間（Chronometer），可暫停／繼續／跳過／重置，點開
  專注頁；預設跟隨番茄鐘結束提醒，設定可單獨開關；背景
  操作樂觀生效＋待套用佇列。
- 內容與 APK 殼同版 v2.9.0（versionCode 20900）；apk-version
  latestWeb 2.9.0／latestShell 2.9.0；資產 `?v=2.9.0`、SW 快取
  `readmei-v2.9.0`。

**English**

- Developer test phase 1: tap the version number 7 times and
  unlock with a self-set password (salted PBKDF2 hash stored
  locally only, session unlock, 1-minute cooldown after 5 wrong
  tries); device preview switching (iPhone / iPad / Android /
  APK / computer / PWA) with a top banner to return to the real
  device; native features under a pretend APK show a preview
  notice instead of faking success.
- Fixed swipe-left on the record-progress sheet to open the unit
  list: swipes may start anywhere (backdrop, buttons, input),
  diagonal swipes are not stolen by swipe-down to close, and
  plain taps are unaffected.
- Ongoing Pomodoro notification (Android APK): shows phase and
  remaining time (Chronometer) while counting down, with pause /
  resume / skip / reset actions and tap-to-open Focus; follows
  the Pomodoro-end reminder by default, separately toggleable;
  background actions apply optimistically with a pending queue.
- Content and APK shell both v2.9.0 (versionCode 20900);
  apk-version latestWeb 2.9.0 / latestShell 2.9.0; assets
  `?v=2.9.0`, SW cache `readmei-v2.9.0`.

## v2.8.1（2026-12-24）

**繁體中文**

- 修正書架分頁滑動重疊破圖（使用者影片回報）：頁間加 16px
  間距，滑動中兩頁卡片不再貼死；拖曳／吸附期間視窗高度撐到
  相鄰頁最高者，2 本頁滑到 3 本頁時第 3 本不被裁掉、停穩
  高度平順收回；頁碼改停穩才更新，吸附中途反抓不再出現
  頁碼與內容不一致。
- 內容版 v2.8.1、APK 殼維持 2.7.1；apk-version latestWeb
  2.8.1／latestShell 2.7.1；資產 `?v=2.8.1`、SW 快取
  `readmei-v2.8.1`。

**English**

- Fixed shelf paging overlap while swiping (user video report):
  16px gap between pages so cards no longer stick together;
  viewport height expands to the tallest neighboring page during
  drag/settle so the third book is not clipped when swiping from
  a 2-book page to a 3-book page, then eases back on settle; the
  page indicator now updates only on settle, so re-grabbing
  mid-swipe cannot desync it from the content.
- Content v2.8.1, APK shell stays 2.7.1; apk-version latestWeb
  2.8.1 / latestShell 2.7.1; assets `?v=2.8.1`, SW cache
  `readmei-v2.8.1`.

## v2.8.0（2026-12-24）

**繁體中文**

- 書架分頁跟手指滑動（拖曳位移、速度／距離吸附、吸附中可反抓、
  邊界橡皮筋、相鄰頁預載不整組重掛）；導覽列保留透明毛玻璃，
  換頁期間凍結模糊取樣減負、文字獨立層。實機翻頁字消失待
  Galaxy A25 連翻實測，不宣稱已根治。
- 記錄進度小視窗左滑關閉並滑出單元清單（輸入框／按鈕起點
  不觸發、下滑關閉不變）。
- AirDrop 分享備份（設定資料區，只在 iPhone 顯示，iPad／
  Android／電腦／APK／唯讀訪客不顯示）：系統分享面板傳送
  同匯出格式 JSON，成功更新上次備份時間、取消不算、不支援
  退回下載；隱私政策六語言補說明。
- 黃色淺色修正：大面積明亮黃 #ffc400＋近黑字、小字加深琥珀；
  紫色移除換石墨灰，舊值 purple 自動遷移 graphite（設定、
  匯入備份皆然，書色獨立色票不動）。
- 內容版 v2.8.0、APK 殼維持 2.7.1 不重打包；apk-version
  latestWeb 2.8.0／latestShell 2.7.1；資產 `?v=2.8.0`、
  SW 快取 `readmei-v2.8.0`。

**English**

- Bookshelf paging follows the finger (drag offset, distance/
  velocity snap, re-grab mid-snap, rubber-band edges, adjacent
  pages preloaded instead of remounting); the navigation bar
  keeps its transparent frosted glass with blur sampling frozen
  during paging and labels on their own layer. Label flicker on
  device still needs a Galaxy A25 repeated-paging test; not
  claimed fixed.
- Swipe left in the record-progress sheet to close it and slide
  out the unit list (no trigger from inputs/buttons; swipe-down
  to close unchanged).
- AirDrop backup sharing (Settings → Data, shown only on
  iPhone; hidden on iPad/Android/desktop/APK/read-only):
  system share sheet sends the same JSON as export, success
  updates the last-backup time, cancel doesn't count, fallback
  downloads the file; privacy policy updated in six languages.
- Light-mode yellow fixed: bright yellow #ffc400 with near-black
  text for large fills, deeper amber for small text; purple
  removed for graphite, legacy `purple` auto-migrates to
  `graphite` (settings and imported backups; book colors are a
  separate palette, untouched).
- Content v2.8.0, APK shell stays 2.7.1 (no repack);
  apk-version latestWeb 2.8.0 / latestShell 2.7.1; assets
  `?v=2.8.0`, SW cache `readmei-v2.8.0`.

---

## v2.7.1（2026-12-23）

**繁體中文**

- 通知欄通知圖片改為讀咩 Logo：通知大圖（large icon）顯示
  完整彩色 Logo（藍綠漸層進度環＋攤開的書，取 App 圖示
  ic_launcher），狀態列／標題旁小圖示改為同款 Logo 剪影
  （進度環弧線＋書，白色向量、系統自動上色），通知強調色
  改品牌藍 #257BFC。Logo 載入失敗不擋通知。
- 載入動畫不卡：播放期間凍結底下液體圖塊重繪（揭露後
  恢復流動）、設定頁預覽字體改進入後空閒時載入（選定
  字體仍動畫期間預載）、圖示低優先非同步解碼、動畫圖層
  獨立合成（translateZ／contain／will-change）、index
  boot／app 腳本改 defer 先播動畫再解析。動畫外觀、播完
  一輪、預載優先規則不變。Logo 下方新增 App 名字
  「讀咩 ReadMei」淡入上浮動畫（opacity／transform，
  0.95s 起 0.65s 定位，靜態 boot／閘門／測試按鈕一致，
  減少動態效果直接顯示）。
- 內容與 APK 殼同升 v2.7.1；apk-version latestWeb／
  latestShell 皆 2.7.1；資產 `?v=2.7.1`、SW 快取
  `readmei-v2.7.1`。

**English**

- Notification image is now the ReadMei logo: the large icon
  shows the full-color logo (blue-to-green progress ring with
  an open book, from the app icon ic_launcher), and the small
  status-bar/title icon is the same logo as a silhouette (ring
  arc and book, white vector tinted by the system), with the
  notification accent color set to brand blue #257BFC. A logo
  load failure never blocks the notification.
- Smoother loading animation: liquid tiles freeze repainting
  underneath while it plays (flow resumes after reveal),
  Settings preview fonts load in idle time after entry (the
  selected font still preloads during the animation), icons
  decode async at low priority, the animation gets its own
  composited layer, and index boot/app scripts are deferred
  so the animation starts before parsing. Look, full-round
  playback, and preload-first rules are unchanged. The app
  name “讀咩 ReadMei” now fades and rises in below the logo
  (opacity/transform, 0.95s start, 0.65s settle; static boot,
  gate, and test button match; reduced motion shows it).
- Content and APK shell both move to v2.7.1; apk-version
  latestWeb / latestShell are both 2.7.1; assets `?v=2.7.1`,
  SW cache `readmei-v2.7.1`.

---

## v2.7.0（2026-12-23）

**繁體中文**

- 新增本機通知第一期（設定「通知」，僅 Android APK 顯示完整
  功能，總開關預設關、打開才要求權限；舊殼顯示更新 App
  說明，非 APK 白話說明建議改用 APK）：每日閱讀提醒
  （預設 20:00 每天、今天讀過不跳預設開、延後 30 分鐘／
  今天跳過按鈕）、考試倒數（30／14／7／3／1 天＋當天早上
  節點勾選，帶配速）、番茄鐘結束（震動開關）、備份提醒
  （7／14／30 天，雲端備份成功不跳）、本週彙整（週日
  20:00，預設關）、更新提醒（只殼更新，預設關）、安靜
  時段 23:00–07:00（每日跳過、考試當天照跳、其他延後）、
  測試通知按鈕、權限被拒白話說明＋直達系統設定、鎖屏
  隱藏書名。排程邏輯網頁端計算（notifications.ts），設定
  存本機不進備份／雲端，資料變動（讀書、考試、備份狀態、
  番茄鐘開始／暫停／結束）自動 debounce 重算整包交給殼
  （scheduleNotifications）；點通知以 #tab= deepLink 跳
  對應分頁。六語言文案、鈴鐺／月亮／彙整線條圖示、隱私
  政策六語言補通知本機排程資料不出手機。錯誤碼新增
  701–704（701 權限拒絕不自動回報、702 排程／703 頻道／
  704 開機重排自動回報），同步 errorCodes.ts、
  lib/error-codes.js、docs/ERROR-CODES.md 與伺服器錯誤
  類別白名單（notification_error）。自訂提醒未做（企劃
  待決定）。
- 內容與 APK 殼同升 v2.7.0；apk-version latestWeb／
  latestShell 皆 2.7.0；資產 `?v=2.7.0`、SW 快取
  `readmei-v2.7.0`。

**English**

- Local notifications, phase one (Settings → Notifications;
  full features only in the Android APK, master switch off
  by default and permission asked only when turned on; old
  shells get update guidance, non-APK environments get a
  plain-language explanation suggesting the APK): daily
  reading reminder (20:00 every day by default, skip-if-read
  on by default, snooze-30-minutes / skip-today actions),
  exam countdowns (30/14/7/3/1-day and exam-day-morning
  nodes, with pace), Pomodoro end alerts (vibration toggle),
  backup reminders (7/14/30 days, quiet while cloud backup
  succeeds), weekly summary (Sundays 20:00, off by default),
  update reminders (shell updates only, off by default),
  quiet hours 23:00–07:00 (daily skipped, exam-day morning
  still comes, others deferred), a test notification button,
  plain-language permission-denied guidance with a shortcut
  to system settings, and hiding titles on the lock screen.
  Scheduling is computed on the web side (notifications.ts);
  settings stay on the device (not in backups or cloud
  backup), and data changes (reading, exams, backup state,
  Pomodoro start/pause/end) debounce-recompute the whole
  schedule for the shell (scheduleNotifications). Tapping a
  notification opens the matching tab via a #tab= deep link.
  Six-language copy, bell/moon/summary line icons, and a
  privacy-policy note in all six languages that notifications
  are scheduled locally and data never leaves the phone.
  New error codes 701–704 (701 permission denied is not
  auto-reported; 702 scheduling / 703 channel / 704 boot
  rescheduling are), synced across errorCodes.ts,
  lib/error-codes.js, docs/ERROR-CODES.md, and the server
  error-category whitelist (notification_error). Custom
  reminders are not included (pending decision in the plan).
- Content and APK shell both move to v2.7.0; apk-version
  latestWeb / latestShell are both 2.7.0; assets `?v=2.7.0`,
  SW cache `readmei-v2.7.0`.

---

## v2.6.7（2026-12-23）

**繁體中文**

- 修正書架分頁模式（三本一列）點第 1／2 頁換頁時，下方
  導覽列文字消失一下再回來（v2.6.2 獨立合成層未根治，
  使用者實測仍發生）：根因是導覽列 backdrop blur 每幀
  依下方換頁動畫＋液體 canvas 重算，Android WebView 合成
  丟掉小字圖層。保留原本透明毛玻璃（半透明 --ios-bar＋
  blur 16px，捲動內容照樣透出模糊），改把毛玻璃拆到
  ::before 獨立背景層、圖示文字放 .md-nav-inner 上層
  合成層固定，blur 重算不再牽動文字；換頁 320ms 期間
  暫停液體重繪（新封面首幀照畫）減輕合成負擔，動畫結束
  自動恢復流動。外觀與換頁動畫不變。
- 內容版 v2.6.7；APK 殼維持 v2.6.0，apk-version
  latestWeb 2.6.7／latestShell 2.6.0；資產 `?v=2.6.7`、
  SW 快取 `readmei-v2.6.7`。

**English**

- Fixed tab bar labels briefly disappearing when switching
  pages in bookshelf paged mode (three per page, page 1/2;
  the v2.6.2 isolated-layer fix did not fully cure it on
  device): the tab bar's backdrop blur recomposited every
  frame over the page-change animation and liquid canvases,
  and Android WebView dropped the small-text layer. The
  original translucent frosted glass stays; the frosted
  background moves to a separate ::before layer and the
  icons/labels sit fixed on their own layer above it, so
  blur recompositing no longer touches the text. Liquid
  repainting also pauses for 320ms during the page change
  (new covers still paint their first frame) and resumes
  flowing right after. Look and animation unchanged.
- Content v2.6.7; APK shell stays v2.6.0, apk-version
  latestWeb 2.6.7 / latestShell 2.6.0; assets `?v=2.6.7`,
  SW cache `readmei-v2.6.7`.

---

## v2.6.6（2026-12-23）

**繁體中文**

- 設定「安裝 APP」新增「下載 APK」按鈕：Android 手機與
  電腦可直接下載官方 APK 安裝檔（含桌面小工具與 NFC
  移轉），不用再自己找下載連結。iPhone／iPad 無法安裝
  APK 所以不顯示；已在 APK 裡開啟時也不重複顯示，更新
  仍走「版本檢查」的「更新 APK」。按鈕下方附安裝安全
  提醒（Play 安全防護誤判點「仍要安裝」），並說明 App
  紀錄與瀏覽器版分開保存、搬移用匯出／匯入或雲端備份。
- 內容版 v2.6.6；APK 殼維持 v2.6.0，apk-version
  latestWeb 2.6.6／latestShell 2.6.0；資產 `?v=2.6.6`、
  SW 快取 `readmei-v2.6.6`。

**English**

- Settings → Install App now has a Download APK button:
  Android phones and computers can download the official
  APK installer directly (with home-screen widgets and
  NFC transfer) instead of hunting for the link. It is
  hidden on iPhone/iPad, which cannot install APKs, and
  inside the APK itself, where updates still go through
  Version Check → Update APK. An install safety note sits
  under the button (tap "Install anyway" if Play Protect
  blocks it), and the text explains that app records are
  kept separately from the browser version.
- Content v2.6.6; APK shell stays v2.6.0, apk-version
  latestWeb 2.6.6 / latestShell 2.6.0; assets `?v=2.6.6`,
  SW cache `readmei-v2.6.6`.

---

## v2.6.5（2026-12-23）

**繁體中文**

- NFC 感應動畫精細循環：動畫只演目前進行到的步驟，
  還沒做到的不先演。等待＝兩支手機靠近感應、波紋擴散；
  已配對＝連結成立待確認確認碼（資料不流動）；傳送中＝
  資料點依傳送／接收方向流動；完成＝勾勾。手機圖示
  細節加深（螢幕、鏡頭、NFC 標記），減少動態效果靜止示意。
- 內容版 v2.6.5；APK 殼維持 v2.6.0，apk-version
  latestWeb 2.6.5／latestShell 2.6.0；資產 `?v=2.6.5`、
  SW 快取 `readmei-v2.6.5`。

**English**

- Refined looping NFC sensing animation: it only acts out
  the step you are actually on, never later steps early.
  Waiting shows the phones moving close with spreading
  ripples; paired shows the link established while you
  check the confirmation code (no data moves yet);
  transferring shows data dots flowing in the send or
  receive direction; done shows the check mark. Phone
  details are richer (screen, camera, NFC mark), and
  Reduce Motion keeps a still illustration.
- Content v2.6.5; APK shell stays v2.6.0, apk-version
  latestWeb 2.6.5 / latestShell 2.6.0; assets `?v=2.6.5`,
  SW cache `readmei-v2.6.5`.

---

## v2.6.4（2026-12-23）

**繁體中文**

- 載入動畫播完一輪再進入 App：開啟時 Logo 動畫完整播完
  （約 1.85 秒）才淡出揭露，不再播到一半跳進去；同一個
  瀏覽工作階段內重新整理／更新重載不重複播放
  （sessionStorage 記錄），關閉瀏覽器後下次開啟再播；
  網站版接續 index.html 已先播的部分不重頭，減少動態
  效果不播放也不等待。
- 播放同時預載：全部狀態（書本／單元／考試／設定）進
  查詢快取、選定字體＋設定預覽字體、版號設定與圖示
  先抓，App 先在動畫底下掛載渲染，揭露後切分頁／開
  設定流暢。預載優先於動畫：一輪播完資料未載好就再
  播一輪，直到載入完成才揭露（非核心預載有逾時防掛住）。
- 內容版 v2.6.4；APK 殼維持 v2.6.0，apk-version
  latestWeb 2.6.4／latestShell 2.6.0；資產 `?v=2.6.4`、
  SW 快取 `readmei-v2.6.4`。

**English**

- The loading animation now plays one full round before
  entering the app: the logo animation finishes (about
  1.85s) and fades out instead of cutting off halfway.
  Refreshing or reloading for an update within the same
  browsing session does not replay it (recorded in
  sessionStorage); it plays again next launch after the
  browser is closed. On the website it continues from
  where the static boot screen left off instead of
  restarting, and Reduce Motion skips playback and waiting.
- Preloading while it plays: all state (books, units,
  exams, settings) into the query cache, the chosen font
  plus Settings preview fonts, version info and icons are
  fetched first, and the app mounts and renders underneath
  the animation, so tab switches and Settings feel smooth
  after reveal. Preloading takes priority over the
  animation: if a round finishes before the data is ready,
  another round plays until loading completes (non-core
  preloads time out so a hung network cannot block entry).
- Content v2.6.4; APK shell stays v2.6.0, apk-version
  latestWeb 2.6.4 / latestShell 2.6.0; assets `?v=2.6.4`,
  SW cache `readmei-v2.6.4`.

---

## v2.6.3（2026-12-23）

**繁體中文**

- 完成單元跳出的「第 N 單元讀完了」改為彈入彈出流暢動畫：
  整行帶回彈彈入、停留、縮小上移淡出，高度同步收放，
  下方單元區塊平滑讓位／歸位不跳版面；減少動態效果時
  改為淡入淡出。
- 設定「雲端備份」移除「顯示同步碼」左邊的
  「同步碼：••••-••••-••••-••••」標籤，只保留
  「顯示同步碼」與「複製同步碼」按鈕。
- 載入畫面換成模擬 v5 的 Logo 動畫：藍→青綠漸層單環
  順時針畫出、書由書脊展開、文字線逐條由內往外延展；
  不要背景、無名稱／標語／載入文字，只留 Logo 置中。
  設定「測試載入動畫」同步同一套；減少動態效果直接
  顯示完成畫面。
- 內容版 v2.6.3；APK 殼維持 v2.6.0，apk-version
  latestWeb 2.6.3／latestShell 2.6.0；資產 `?v=2.6.3`、
  SW 快取 `readmei-v2.6.3`。

**English**

- The "Finished Unit N" message now pops in and out
  smoothly: the whole line springs in with a bounce, stays a
  moment, then shrinks, rises and fades, with its height
  easing open and closed so the unit block below glides out
  of the way and back without jumping. With Reduce Motion
  on, it simply fades in and out.
- Settings > Cloud Backup no longer shows the masked
  "Sync code: ••••-••••-••••-••••" label to the left of
  Show Sync Code; only the Show / Copy buttons remain.
- Loading screen now plays the approved v5 logo animation:
  a blue-to-teal gradient ring draws clockwise, the book
  opens from its spine, and text lines grow outward one
  by one; no background, name, tagline or loading text,
  just the centred logo. The Test Loading Animation
  button plays the same animation; Reduce Motion shows
  the finished logo immediately.
- Content v2.6.3; APK shell stays v2.6.0, apk-version
  latestWeb 2.6.3 / latestShell 2.6.0; assets `?v=2.6.3`,
  SW cache `readmei-v2.6.3`.

---

## v2.6.2（2026-12-23）

**繁體中文**

- NFC 移轉接收等待畫面新增感應動畫圖示，與傳送端一致：
  兩支手機背對背靠近、中央波紋擴散，並顯示
  「正在感應另一支手機…」；掃描 QR code 時改顯示相機畫面，
  深淺色跟隨外觀，開啟減少動態效果時維持靜止示意。
- 修正單本書版面跳動：讀到單元最後一頁時單元區塊不再
  縮成一行，下一單元以相同版面（標籤／標題／進度條／
  統計）呈現，進度環與文字位置維持原樣。
- 修正書架分頁瀏覽換頁時下方導覽列文字消失一下再回來：
  換頁書列重掛滑入＋液體封面重繪壓在毛玻璃導覽列下方，
  WebView 合成丟掉小字圖層；導覽列改獨立合成層、標籤改
  實體元素、換頁動畫層 will-change 隔離，外觀不變。
- 內容版 v2.6.2；APK 殼維持 v2.6.0（殼未變更，不誤叫
  下載），apk-version latestWeb 2.6.2／latestShell 2.6.0；
  資產 `?v=2.6.2`、SW 快取 `readmei-v2.6.2`。

**English**

- The NFC Transfer receive-waiting screen now shows the same
  sensing animation as the sending side: two phones coming
  together back to back with ripples spreading from the
  centre, plus a “Sensing the other phone…” status. Scanning
  a QR code shows the camera view instead; it follows
  light/dark appearance and stays still with Reduce Motion.
- Fixed the book page layout jumping on a unit's last page:
  the unit block no longer collapses to one line; the next
  unit uses the same layout (label/title/progress/stats), so
  the ring and text stay in place.
- Fixed bottom navigation labels briefly disappearing when
  changing pages in bookshelf paged view: the remounted,
  sliding book list plus repainting liquid covers forced the
  frosted nav bar's backdrop blur to recompute every frame and
  the WebView compositor dropped the small-text layer. The nav
  bar now has its own compositor layer, labels are real
  elements, and the page-change animation layer is isolated
  with will-change; appearance unchanged.
- Content v2.6.2; APK shell stays v2.6.0 (unchanged, so no
  needless download prompt), apk-version latestWeb 2.6.2 /
  latestShell 2.6.0; assets `?v=2.6.2`, SW cache
  `readmei-v2.6.2`.

---

## v2.6.1（2026-12-23）

**繁體中文**

- NFC 移轉傳送等待畫面新增感應動畫示意：兩支手機背對背
  靠近、中央波紋擴散，並顯示「正在感應另一支手機…」；
  深淺色跟隨外觀，開啟減少動態效果時維持靜止示意。
- QR code 配對備援改為延遲顯示：傳送等待 20 秒仍未感應到
  才自動出現，也可點「改用 QR code 配對」提前顯示；
  感應成功切換到確認碼畫面時清除計時，不會再跳出 QR。
- 效能優化：捲動時液體降幀繼續流動（不暫停）、番茄鐘秒數
  改變才重繪、
  捲動偵測 rAF 節流，滑動更流暢。
- 內容版 v2.6.1；APK 殼維持 v2.6.0（殼未變更，不誤叫
  下載），apk-version latestWeb 2.6.1／latestShell 2.6.0；
  資產 `?v=2.6.1`、SW 快取 `readmei-v2.6.1`。

**English**

- The NFC Transfer send-waiting screen now shows a sensing
  animation: two phones coming together back to back with
  ripples spreading from the centre, plus a “Sensing the
  other phone…” status. It follows light/dark appearance,
  and stays still when Reduce Motion is on.
- The QR code pairing fallback is now delayed: it appears
  automatically only after 20 seconds without sensing, or
  sooner via “Use QR Code Pairing Instead”. A successful
  sense moves to the confirmation code and clears the
  timer, so no QR code pops up afterwards.
- Performance: while scrolling, the liquid keeps flowing
  at a lower frame rate instead of freezing; the pomodoro
  re-renders only when the seconds change; scroll detection
  is throttled to once per frame.
- Content v2.6.1; APK shell stays v2.6.0 (shell unchanged,
  no needless download prompt). apk-version latestWeb
  2.6.1 / latestShell 2.6.0; assets `?v=2.6.1`, SW cache
  `readmei-v2.6.1`.

---

## v2.6.0（2026-12-23）

**繁體中文**

- 傾斜感應重做：改讀 DeviceMotion 真重力向量
  （accelerationIncludingGravity，低通濾波約 0.08 秒，
  高頻分量激起波浪），DeviceOrientation 作備援；
  液面永遠垂直真實重力、角度 1:1，移動加速會被甩。
- 真水動力學：參數依圖塊尺寸推導（大圖塊慢而沉、
  小封面快而輕，zeta≈0.55 約 1 秒平穩），水面加
  輕微彎月面；體積守恆不變。
- 設定「動態效果」新增即時水平儀（氣泡＋重力箭頭＋
  左右／前後角度）、「以目前姿勢為水平」校準＋恢復
  預設、靈敏度三段（柔和／標準／靈敏）；校準與
  靈敏度存本機，隱私政策感應條目六語言微調。
- 番茄鐘小工具改 Android Chronometer 倒數元件，
  每秒跳動不用喚醒 App；暫停停在剩餘秒數。
- 內容與 APK 殼同版 v2.6.0（versionCode 20600，
  APK `readmei-v2.6.0.apk`），apk-version
  latestWeb／latestShell 皆 2.6.0；資產 `?v=2.6.0`、
  SW 快取 `readmei-v2.6.0`。

**English**

- Tilt sensing rebuilt on the real gravity vector
  (DeviceMotion accelerationIncludingGravity, ~0.08s
  low-pass, high-frequency component drives waves),
  with DeviceOrientation as fallback. The surface stays
  perpendicular to real gravity at a true 1:1 angle, and
  movement sloshes the liquid.
- Real-water dynamics: parameters derive from tile size
  (big tiles slow and heavy, small covers quick and
  light, zeta≈0.55 settling in about a second), with a
  slight meniscus; volume conservation unchanged.
- Settings → Motion Effects gains a live level (bubble,
  gravity arrow, roll/pitch), “Use current hold”
  calibration with reset, and Gentle/Standard/Sensitive
  sensitivity. Calibration and sensitivity stay on
  device; privacy sensor wording updated in six languages.
- Pomodoro widget uses an Android Chronometer countdown,
  ticking every second without waking the app; paused it
  holds at the remaining seconds.
- Content and APK shell both v2.6.0 (versionCode 20600,
  APK `readmei-v2.6.0.apk`); apk-version latestWeb and
  latestShell both 2.6.0; assets `?v=2.6.0`, SW cache
  `readmei-v2.6.0`.

---

## v2.5.1（2026-12-23）

**繁體中文**

- 設定選完語言後，語言列表改為往下收回動畫消失（與下滑／
  點遮罩關閉同一條滑出動畫，滑完才真正關閉），不再直接
  消失；開啟減少動態效果時維持直接關閉。
- 切換顯示模式（淺色／深色）改為整個畫面顏色慢慢漸變
  （外觀 token 註冊為 `<color>` 自訂屬性過渡 500ms；
  跟隨系統時系統切換同樣漸變；減少動態效果時直接切換；
  不支援 `@property` 的舊瀏覽器維持直接切換）。
- 內容版 v2.5.1；APK 殼維持 v2.5.0（殼未變更，不誤叫
  下載），apk-version latestWeb 2.5.1／latestShell 2.5.0；
  資產 `?v=2.5.1`、SW 快取 `readmei-v2.5.1`。

**English**

- After choosing a language in Settings, the language list
  now slides back down before disappearing (the same closing
  animation as swiping down or tapping the backdrop; it
  closes for real only after sliding out) instead of vanishing
  instantly. With Reduce Motion on, it still closes instantly.
- Switching the display mode (Light/Dark) now fades the
  whole screen gradually (appearance tokens registered as
  `<color>` custom properties transitioning over 500ms;
  system light/dark switches fade the same way when
  following the system; Reduce Motion switches instantly;
  older browsers without `@property` keep instant switching).
- Content v2.5.1; APK shell stays v2.5.0 (shell unchanged,
  no needless APK download), apk-version latestWeb 2.5.1 /
  latestShell 2.5.0; assets `?v=2.5.1`, SW cache
  `readmei-v2.5.1`.

---

## v2.5.0（2026-12-23）

**繁體中文**

- 新增 NFC 移轉（Android APK 專屬，設定「NFC 移轉」，非 APK
  不顯示）：舊手機傳送、新手機接收，兩支手機背對背碰一下
  配對（NFC 交換一次性鑰匙、藍牙加密傳輸），雙邊確認碼
  相同才傳，進度即時顯示；QR code 配對備援（自行編碼繪製，
  不引入外部 CDN）＋接收端掃描（相機 BarcodeDetector）或
  手動貼上配對文字。接收後預覽書／考試數量與紀錄日期，
  選合併（importData 合併）或取代（先救援匯出下載、再確認
  一次後整份覆蓋）。雲端備份同步碼、密碼、權杖等密鑰
  剔除、不進移轉 payload。錯誤白話提示六語言（NFC 未開啟／
  不支援／藍牙未開啟／權限拒絕／配對逾時／傳輸中斷／對方
  版本太舊／解密失敗），錯誤碼新增 6xx（601–608）同步
  errorCodes／lib／docs。隱私政策六語言補 NFC 條目（只在
  兩支手機間傳、不上傳）。
- 設定「版本檢查」APK 列說明與內容列一樣整列全寬顯示：
  「最新 APK vX，已是最新版本。」同一行，徽章不擠壓換行，
  六語言長譯文自然換行不截斷。
- APK 更新／下載流程新增安裝安全提醒（六語言）：更新通知與
  設定「版本檢查」更新 APK（僅有更新時）說明 Google Play
  安全防護「已封鎖有害的應用程式」為未上架商店的誤判、點
  「仍要安裝」即可，並說明安裝檔只從官方網站
  read-mei.vercel.app 下載、具正式簽名、更新只連官方
  網站、不收集個人資料。安裝引導（PWA 加主畫面）不重複
  顯示。
- 殼與內容同版號 v2.5.0；apk-version latestShell/latestWeb
  2.5.0；資產 `?v=2.5.0`、SW 快取 `readmei-v2.5.0`。

**English**

- New NFC Transfer (Android APK only, Settings → NFC Transfer;
  hidden outside the APK): send on the old phone, receive on
  the new one, touch the phones back to back to pair (NFC
  exchanges a one-time key, encrypted data follows over
  Bluetooth), confirm the same code on both sides, with live
  progress. QR-code pairing fallback (encoded in-app, no
  external CDN) plus camera scanning (BarcodeDetector) or
  manual pairing-text entry on the receiver. After receiving,
  a preview shows book/exam counts and the latest record
  date; choose Merge (importData merge) or Replace (rescue
  export download first, confirm again, then replace all).
  Secrets such as the cloud backup sync code, password, and
  tokens are stripped and never enter the transfer payload.
  Plain-language errors in six languages (NFC off /
  unsupported / Bluetooth off / permission denied / pairing
  timeout / interrupted / peer too old / decryption failed);
  new 6xx error codes (601–608) synced across errorCodes /
  lib / docs. Privacy Policy gains an NFC item in six
  languages (phone-to-phone only, never uploaded).
- Settings → Version Check: the APK row note now spans the
  full row like the content row — “Latest APK vX — you're up
  to date.” on one line, the badge no longer squeezes the
  text, and longer translations wrap naturally without
  truncation.
- APK update/download flows gain an install safety note (six
  languages): the update notice and Settings → Version Check
  (only when an APK update is available) explain that Google
  Play Protect's “Blocked harmful app” is a false alarm
  because ReadMei is not on Google Play yet — tap “Install
  anyway” — and that the installer comes only from the
  official read-mei.vercel.app site, is properly signed,
  updates connect only to the official site, and it does not
  collect personal data. The PWA install guide does not
  repeat it.
- Shell and content unified at v2.5.0; apk-version
  latestShell/latestWeb 2.5.0; assets `?v=2.5.0`, SW cache
  `readmei-v2.5.0`.

---

## v2.4.0（2026-12-23）

**繁體中文**

- Android 桌面小工具六款：2x2 進度環、4x2 目前書 +1（重新設計，
  已放置自動變新設計）、4x1 考試倒數、4x2 番茄鐘（暫停／繼續、
  每分鐘更新）、4x2 本週閱讀、4x4 今日總覽；每款 previewLayout＋
  previewImage 預覽、淺深色，點按開對應分頁／書本。資料橋接一包
  共用（目前書、三本書、考試、本週頁數、今日統計、番茄鐘狀態）。
- 載入畫面 Logo 動畫（進度環畫出、書頁打開、名稱浮現）取代轉圈，
  參考宣傳影片結尾以 SVG/CSS 重繪；靜態介紹 visually-hidden 與
  JSON-LD 保留。
- 設定新增暫時「測試載入動畫」（TEMP，之後移除）：全螢幕播放載入
  Logo 動畫，播完或點按關閉。
- 殼與內容同版號 v2.4.0（versionCode 20400），APK
  readmei-v2.4.0.apk；apk-version latestShell/latestWeb 2.4.0。

**English**

- Six Android home-screen widgets: 2x2 progress ring, 4x2 current
  book +1 (redesigned; placed widgets update in place), 4x1 exam
  countdown, 4x2 pomodoro (pause/resume, per-minute updates), 4x2
  weekly reading, 4x4 today overview; each with previewLayout +
  previewImage previews, light/dark, tap-through to the matching
  tab/book. One shared bridge payload (current book, top books,
  exam, weekly pages, today stats, pomodoro state).
- Loading logo animation (ring draws, book opens, name fades in)
  replaces the spinner, redrawn in SVG/CSS after the promo video
  ending; visually-hidden intro and JSON-LD kept.
- Shell and content unified at v2.4.0 (versionCode 20400), APK
  readmei-v2.4.0.apk; apk-version latestShell/latestWeb 2.4.0.

---

## v2.3.4（2026-12-23）

**繁體中文**

- 載入畫面只顯示轉圈＋「載入中」：index.html 靜態介紹
  （H1／功能條列／連結）改 visually-hidden（1px＋clip，
  不用 display:none），使用者看不到、搜尋引擎仍讀得到；
  JSON-LD 保留，介紹仍在 `.boot` 內供看門狗剝除。
- 資產 `?v=2.3.4`，SW 快取 `readmei-v2.3.4`；
  apk-version latestWebVersion 2.3.4、latestShellVersion 維持
  2.3.2（殼未變更，不誤叫下載 APK）。

**English**

- Loading screen shows only the spinner and “Loading…”:
  the static intro in index.html (H1, feature list, links)
  is now visually hidden (1px + clip, not display:none) —
  invisible to users, still readable by search engines;
  JSON-LD kept, intro stays inside `.boot` for the watchdog.
- Assets `?v=2.3.4`, SW cache `readmei-v2.3.4`;
  apk-version latestWebVersion 2.3.4, latestShellVersion stays
  2.3.2 (shell unchanged, no needless APK download prompt).

---

## v2.3.3（2026-12-23）

**繁體中文**

- 設定新增「版本檢查」：顯示目前／最新內容版本，已是最新
  標示「已是最新版本」，不是最新顯示「同步到最新版」按鈕
  一鍵切換新版；檢查失敗可重新檢查。APK 環境另外顯示
  APK 目前／最新版本（註記 APK），不是最新顯示「更新 APK」
  按鈕走 App 內更新，舊殼 fallback 下載連結；非 APK 不顯示。
- 資產 `?v=2.3.3`，SW 快取 `readmei-v2.3.3`；
  apk-version latestWebVersion 2.3.3、latestShellVersion 維持
  2.3.2（殼未變更，不誤叫下載 APK）。

**English**

- Settings gains Version Check: shows current/latest content
  version, marks "Up to date", or a Sync to Latest button to
  switch in one tap; failed checks can be retried. In the APK
  it also shows current/latest APK version (annotated APK)
  with an Update APK button using in-app updates (older shells
  fall back to the download link); hidden outside the APK.
- Assets `?v=2.3.3`, SW cache `readmei-v2.3.3`;
  apk-version latestWebVersion 2.3.3, latestShellVersion stays
  2.3.2 (shell unchanged, no needless APK download prompt).

---

## v2.3.2（2026-12-23）

**繁體中文**

- APK App 內更新（殼 v2.2.6）：殼更新通知點「下載更新」改為
  App 內下載＋進度對話框，完成自動跳系統安裝畫面確認一次，
  不用去下載資料夾點檔案；含安裝未知來源權限引導（回 App
  自動接續）、下載失敗重試、檔名帶版號 readmei-v<版號>.apk。
  舊殼無橋接時 fallback 外部下載連結。
- 資產 `?v=2.3.2`，SW 快取 `readmei-v2.3.2`。

**English**

- In-app APK updates (shell v2.2.6): tapping Download Update in
  the shell-update notice now downloads inside the app with a
  progress dialog and opens the system install screen
  automatically when done — confirm once, no need to open the
  file from the downloads folder. Includes unknown-sources
  permission guidance (resumes automatically on return),
  download retry, and versioned file names
  (readmei-v<version>.apk). Older shells without the bridge
  fall back to the external download link.
- Assets `?v=2.3.2`, SW cache `readmei-v2.3.2`.

---

## v2.3.1（2026-12-23）

**繁體中文**

- 設定備份密碼改為兩步驟：輸入時不倒數，兩次一致按下「確認」
  後才開始 10 分鐘倒數完成設定，逾時自動取消、同步碼備份
  不受影響；密碼欄位新增眼睛按鈕查看／隱藏輸入內容。
- 設定頁「顯示同步碼」改為從下方彈出視窗查看並複製，可下滑
  關閉，不再直接露在設定列上。
- 設定頁「開啟雲端備份」與「還原雲端備份」改為同一行並排、等寬。
- 資產 `?v=2.3.1`，SW 快取 `readmei-v2.3.1`。

**English**

- Setting a backup password is now two steps: no countdown while
  typing; the 10-minute countdown to finish setup starts only
  after both entries match and you tap Confirm. Timing out
  cancels setup and leaves sync-code backup unaffected. Password
  fields gain an eye button to show/hide what you typed.
- Show Sync Code in Settings now opens a bottom sheet to view
  and copy the code (swipe down to close) instead of revealing
  it inline in the settings row.
- Turn On Cloud Backup and Restore Cloud Backup in Settings
  are now side by side on one row, equal width.
- Assets `?v=2.3.1`, SW cache `readmei-v2.3.1`.

---

## v2.3.0（2026-12-23）

**繁體中文**

- 新增雲端備份（選用、預設關閉、免帳號）：開啟自動產生同步碼
  並立即備份，備份在裝置上以 AES-256-GCM 加密後上傳，伺服器
  只存密文；可另設備份密碼（10 分鐘內完成設定），同步碼或
  密碼任一可還原。改動自動上傳（停頓合併、離線待上傳連網
  補傳、狀態小字），衝突跳提示不自動覆蓋，歷史保留 3 份、
  1 年未更新自動刪除，每日上傳上限 50 次安全閥，額度達
  70%／90% 收件匣提醒。隱私權政策六語言兩段式更新。
- 修復深色模式書本圖塊液體顏色太淡：液體顏色跟隨 App 外觀
  設定，深色維持飽和深色、文字可讀。
- 程式檔分類索引 `docs/CODE-MAP.md`。
- 資產 `?v=2.3.0`，SW 快取 `readmei-v2.3.0`。

**English**

- New optional Cloud Backup (off by default, no account): turning
  it on generates a sync code and backs up right away. Backups
  are encrypted on-device with AES-256-GCM; the server stores
  ciphertext only. An optional backup password (set within
  10 minutes) works as a second key. Changes upload
  automatically (debounced, queued offline), conflicts prompt
  instead of overwriting, 3 history versions are kept, backups
  idle for 1 year are deleted, daily uploads cap at 50, and
  quota alerts fire at 70%/90%. Privacy Policy updated in six
  languages.
- Fixed washed-out book-tile liquid in dark mode: liquid color
  now follows the app appearance setting and stays saturated.
- Code classification index in `docs/CODE-MAP.md`.
- Assets `?v=2.3.0`, SW cache `readmei-v2.3.0`.

---

## v2.2.4（2026-12-23）

**繁體中文**

- 新增錯誤自動回報（閃退／程式錯誤／載入失敗／API 失敗，附
  錯誤碼、未知 999），與一般回饋區分；隱私權政策備註六語言。

**English**

- Automatic error reporting (crashes, program errors, load and
  API failures, with error codes; 999 = unknown), separated from
  regular feedback; Privacy Policy note in six languages.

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

## v1 系列與 v2.0.0（整理自 App 工作日誌）

以下 v2.0.0 與 v1.0.0–v1.27.0 條目整理自 App 內工作日誌
（設定 → 關於 → 工作日誌）繁中原文精簡條列，英文為對應翻譯。

The v2.0.0 and v1.0.0–v1.27.0 entries below are condensed from the
in-app work log (Settings → About → Work log), with English translations.

## v2.0.0（2026-12-21）

**繁體中文** — 讀咩進入 v2：回饋直達＋網頁版修復

- 網頁版「意見回饋」正式改為按下送出就直接傳給開發者收件匣，不用再開郵件 App；送出時自動附上 App 版本、時間與裝置資訊，並做機器人驗證防止濫用。直接送出失敗時內容會保留在表單裡，可以改用電子郵件寄出。
- 修復網頁版開不起來／黑畫面：更新程式與快取版本避免舊快取卡住載入，啟動太久或失敗時會顯示重新載入提示，不再只剩黑畫面。
- 主版與網頁版同步進入 v2.0.0。

**English** — ReadMei enters v2: direct feedback + web fix

- Web feedback now goes straight to the developer inbox when you tap Send — no mail app needed. It automatically includes the app version, time, and device info, with bot verification to prevent abuse.
- Fixed the web version failing to open or showing a black screen: updated the app and cache version so stale cache no longer blocks loading, and a reload prompt now appears if startup takes too long or fails instead of leaving a black screen.
- The main and web versions move to v2.0.0 together, with all existing books, units, exams, and reading records kept intact.

## v1.27.0（2026-12-21）

**繁體中文** — 網頁版回饋直接送達收件匣

- 網頁版「意見回饋」改為按下送出就直接傳給開發者，不用再開郵件 App、也不怕忘記寄出；送出時自動附上 App 版本、時間與裝置資訊，並做機器人驗證防止濫用。直接送出失敗時內容會保留在表單裡，可以改用電子郵件寄出。
- 開發者收件匣合併顯示主版與網頁版回饋並標示來源；疑似垃圾的網頁版回饋會先進隔離區，確認是真人回饋可放回收件匣，也可一鍵清空隔離區。
- 隱私權政策同步更新：揭露網頁版回饋的儲存位置（Neon 新加坡）、機器人驗證（Cloudflare Turnstile）、IP 只存雜湊值與保留 2 年等事項。

**English** — Web feedback delivered straight to the inbox

- Feedback on the web version now goes straight to the developer when you tap Send — no mail app to open and nothing to forget to send.
- The developer inbox now combines app and web feedback with source badges.
- The Privacy Policy now discloses where web feedback is stored (Neon, Singapore), the bot check (Cloudflare Turnstile), that IPs are stored only as hashes, and the 2-year retention period.

## v1.26.1（2026-12-21）

**繁體中文** — 公開網頁版匿名流量統計

- 公開網頁版（read-mei.vercel.app）新增 Vercel Web Analytics 匿名流量統計，讓開發者知道大約有多少人使用；畫面上不會顯示任何東西，只彙總造訪人數與瀏覽量、來源網站、國家／地區與裝置／瀏覽器類型，不使用 Cookie、不做廣告或跨站追蹤，也不包含書名、閱讀進度等讀書紀錄。

**English** — Anonymous traffic statistics on the public web version

- The public web version (read-mei.vercel.app) now uses Vercel Web Analytics for anonymous traffic statistics so the developer can see roughly how many people use it.

## v1.26.0（2026-12-21）

**繁體中文** — 上架前資料安全與法務補齊

- 資料保護升級：紀錄損壞時不再被空白覆寫，原始資料會被隔離保存並顯示救援提示，可下載原始資料、匯入備份還原或確認後重置；每次儲存保留上一份完好副本，主資料異常時自動退回備份。
- 匯入備份完整驗證：檔案大小、筆數與每個欄位都會先檢查，異常或惡意檔案會被拒絕且完全不動現有紀錄；同時開兩個分頁時會自動同步最新紀錄，不再互相覆蓋。
- 備份提醒：設定「資料」顯示上次匯出備份時間，太久沒備份會提醒；iPhone／iPad Safari 未加入主畫面時提示加入，避免瀏覽器自動清除紀錄。
- 新增使用條款，隱私權政策補上網站代管連線資訊、Safari 自動清除情境與個人資料告知事項；網站加上安全標頭與離線快取，更新後紀錄保存方式不變。

**English** — Pre-launch data safety and legal updates

- Stronger data protection: corrupted records are no longer overwritten with a blank database.
- Full backup-import validation: file size, record counts, and every field are checked first, and invalid or malicious files are rejected without touching existing records.
- Backup reminders: Settings > Data shows when you last exported a backup and reminds you if it has been too long. iPhone/iPad Safari prompts you to add the app to the Home Screen so the browser does not clear records automatically.
- Added Terms of Use; the Privacy Policy now covers hosting connection data, Safari automatic clearing, and personal-data notices. The website adds security headers and an offline cache, with record storage unchanged after updates.

## v1.25.0（2026-12-19）

**繁體中文** — 安裝 APP 新增一鍵安裝按鈕

- 設定「安裝 APP」新增「立即安裝」按鈕：裝置與瀏覽器支援一鍵安裝時（例如 Android 或電腦的 Chrome／Edge）才會顯示，點按直接叫出瀏覽器的安裝對話框，確認後圖示就加到主畫面，不用再自己翻選單。

**English** — One-tap Install button in Install App

- Settings → Install App gains an “Install Now” button: it appears only when your device and browser support one-tap install (such as Chrome or Edge on Android or desktop), and tapping it opens the browser's install dialog directly — confirm and the icon lands on your home screen, no menu-diving needed.

## v1.24.4（2026-12-19）

**繁體中文** — 最近紀錄日期與書名分兩行

- 專注頁「最近紀錄」每一筆改為兩行：日期一行（例如「12/19（六）」），書名另起一行（例如「《範例書名》」），不再用「·」把日期和書名接在同一行。書名維持完整顯示，分鐘數與刪除按鈕位置不變；沒有綁定書本的紀錄只顯示日期一行。

**English** — Recent sessions: date and book on separate lines

- Each entry under Recent Sessions on the Focus tab now takes two lines: the date on one line (e.g. “12/19 (Sat)”) and the book title on the next line, instead of joining them with “·” on a single line.

## v1.24.3（2026-12-19）

**繁體中文** — 進度環看起來更置中

- 記錄讀書頁的進度環其實一直水平置中在卡片正中央，但看起來像偏掉：未讀部分的淺灰軌道太淡幾乎看不見，畫面上只剩右上角一小段書色弧，視覺重心被拉向右上；卡片右緣的滑動把手又比環心低一截，更拉偏視線。

**English** — Progress ring now looks centered

- The progress ring on a book's reading screen was always horizontally centered in the card, but it looked off-center: the light gray track for the unread part was so faint it nearly vanished, leaving only the short colored arc at the upper right and pulling the visual weight that way, while the swipe handle on the card's right edge sat below the ring's center and pulled the eye further.

## v1.24.2（2026-12-19）

**繁體中文** — 長按提示改為短暫顯示

- 「長按上一頁／下一頁可快速增減頁數」提示不再常駐：剛點進一本書時顯示在上一頁／下一頁按鈕下方，停留幾秒後以淡出動畫消失並收合高度，下方的「記錄進度／單元清單」按鈕隨動畫往上移補位，畫面更乾淨。

**English** — Press-and-hold hint now shows briefly

- The “Press and hold Previous or Next to move faster” hint no longer stays on screen: it appears under the Previous/Next buttons when you first open a book, then after a few seconds it fades out and collapses, and the Log progress / Unit list buttons below slide up to fill the space, leaving a cleaner screen.

## v1.24.1（2026-12-19）

**繁體中文** — 開發者與電子信箱換行顯示

- 隱私權政策的開發者與電子信箱改為標籤、內容分兩行：「開發者：」一行，下一行「咩創意工作室 meicreativestudio」自動縮小字體維持在同一行；「電子信箱：」一行，下一行信箱同樣縮小字體維持在同一行，不再被擠到換行或斷字。

**English** — Developer and email on their own lines

- The Privacy Policy now puts the developer and email labels and values on separate lines: “Developer:” on one line with “咩創意工作室 meicreativestudio” below it, automatically shrunk to stay on a single line; “Email:” on one line with the address below it, likewise shrunk to one line instead of wrapping or breaking.

## v1.24.0（2026-12-19）

**繁體中文** — 效能優化＋新增書總頁數必填＋帳號與安裝欄位

- 全軟體效能優化，流暢度優先：書本液體靜止後降低物理運算頻率（傾斜或拖曳時立即恢復跟隨，手感不變）；設定頁不在前景時不再輪詢傾斜狀態、不預先載入全部字體、回饋收件匣改為進設定頁才查詢；每日頁數與專注總計改由資料庫直接加總，紀錄越多、開啟與小工具更新越不卡。
- 相容性補強：舊瀏覽器不支援 dvh 高度或 color-mix 混色時自動使用後備樣式，不破版、文字仍清楚；iOS／Android／桌面瀏覽器與深淺色維持一致行為。
- 新增書本時「總頁數」改為必填：未填不能儲存並會顯示提示，避免建出無法計算進度的書；編輯既有書維持相容，原本沒填總頁數的書仍可編輯儲存。
- 設定新增「帳號」欄位，標示 Coming Soon：帳號登入尚未開放，先佔位預告，不影響現有資料與使用方式。

**English** — Performance pass, required total pages, Account and Install sections

- A whole-app performance pass with smoothness first: book liquid lowers its physics rate once settled (tilting or dragging restores full-rate following instantly, feel unchanged); Settings no longer polls tilt state, preloads every font, or queries the feedback inbox while it is off-screen; daily pages and focus totals are now summed by the database, so opening the app and refreshing widgets stay smooth as records grow.
- Compatibility fallbacks: older browsers without dvh heights or color-mix get fallback styles automatically — no broken layout, text stays readable — with consistent behavior across iOS, Android, desktop browsers, and light/dark appearance.
- Total pages is now required when adding a book: leaving it blank blocks saving with a prompt, so you cannot create a book whose progress cannot be calculated.
- Settings gains an Account section marked Coming Soon: account sign-in is not open yet; this is a placeholder and does not affect your existing data or how you use the app.

## v1.23.5（2026-12-19）

**繁體中文** — 配速只顯示在綁定的書＋小修正

- 單本書畫面的考試配速文字（例如「學測 34 天後 · 每天至少讀 8 頁」）改為只有綁定該考試的書才顯示：沒有被考試綁定的書不再出現配速文字，不會誤以為每本書都要趕同一場考試。
- 修正桌面小工具（大尺寸）單元名稱被省略號截斷的問題：單元列左右內距與間距微調，給標題多一點寬度，範例長單元名這類長度現在能完整顯示；更長的單元名仍以省略號收尾。
- 閱讀頁書本圖塊右下角「繼續閱讀／尚未開始」狀態字顏色加深一階，壓在書色液體上也清楚可讀（已讀完的灰字同樣加深）；書本分頁與考試倒數的指示點實際點按範圍上下擴大，比較好點，版面與間距不變。
- 設定「關於」工作日誌列的說明改為兩行：「開發與更新紀錄」一行、「目前版本」與日期另起一行，不再擠在同一行。

**English** — Pace hint only on the linked book, plus small fixes

- The exam pace line on a book's reading screen (for example, “GSAT in 34 days · at least 8 pages a day”) now shows only on the book linked to that exam.
- Fixed unit names being cut off with an ellipsis in the large home-screen widget: the unit rows' side padding and spacing were trimmed slightly to give the title a little more width, so names of that length now show in full.
- The “Continue reading / Not started” status text at the bottom right of each book tile on the Reading tab is now a step darker, so it stays clearly readable over the book-colored liquid (the gray “Finished” text is deepened the same way).
- The What's New row in Settings > About now puts its description on two lines: “Development and release notes” on one line and the current version and date on the next, instead of squeezing both onto one line.

## v1.23.4（2026-12-19）

**繁體中文** — 番茄鐘樣式名稱上下等距

- 番茄鐘下方「時鐘刻度」等樣式名稱的位置調整為上下等距：名稱與上方計時器、與下方開始／重設等按鈕的距離相同，不再貼近按鈕、離計時器一大截。六款樣式共用同一個名稱位置，左右滑切換時名稱不上下跳；按鈕位置與名稱淡出行為都不變。

**English** — Pomodoro style name evenly spaced above and below

- The style name under the Pomodoro timer (such as “Clock Ticks”) now sits at an equal distance from the timer above and from the Start/Reset buttons below, instead of hugging the buttons with a long gap under the timer.

## v1.23.3（2026-12-19）

**繁體中文** — 書架顯示切換與「新增」拉開間隔

- 書架標題右側的顯示方式圖示切換與「新增」按鈕之間拉開一點間隔，兩者不再貼在一起，點按時比較不容易誤觸；圖示、與標題同高和切換行為都不變。

**English** — A little space between the Bookshelf display switch and Add

- The display-switch icons beside the Bookshelf title now sit a little farther from the Add button, so the two no longer crowd each other and are harder to tap by mistake.

## v1.23.2（2026-12-19）

**繁體中文** — 書架顯示方式改為圖示、與標題同高

- 書架標題右側的顯示方式切換不再顯示「捲動／分頁」文字，改為一眼看懂的圖示：左邊是清單加上上下箭頭，代表全部書列出來上下滑；右邊是一頁紙加上下方頁碼點，代表每頁 3 本、一頁一頁切換。
- 切換選項的高度改為與「書架」大標題同高，上下緣與標題齊平對齊，右側「新增」也同高置中，標題列看起來整齊一致。

**English** — Bookshelf display switch is now icons, as tall as the title

- The display switch beside the Bookshelf title no longer shows the words Scroll and Pages; it uses icons you can read at a glance.
- The switch is now exactly as tall as the large Bookshelf title, with its top and bottom edges aligned with the title; the Add button beside it matches the same height, so the title row lines up neatly.

## v1.23.1（2026-12-19）

**繁體中文** — 番茄鐘樣式箭頭改為左右雙箭頭、短暫顯示後淡出

- 番茄鐘樣式切換改為左右各一顆箭頭：停在第一款（經典圓環）時只有右箭頭，切到第二款起左箭頭出現，中間幾款左右都顯示；切回第一款時左箭頭會淡出並往外滑開消失，切到最後一款時右箭頭同樣淡出消失，不再是單顆箭頭翻轉方向。

**English** — Pomodoro style arrows: a left/right pair that fades out

- Pomodoro style switching now has an arrow on each side: on the first style (Classic Ring) only the right arrow shows, from the second style on the left arrow appears too, and the middle styles show both; switching back to the first style fades the left arrow out as it slides away, and reaching the last style fades the right arrow out the same way — no more single arrow flipping direction.

## v1.23.0（2026-12-19）

**繁體中文** — 書架新增捲動／分頁顯示方式

- 書架標題右側新增「捲動｜分頁」切換：捲動維持全部書列出來慢慢滑；分頁每頁固定 3 本，下方頁碼點數字直接跳到該頁（例如第 1 頁點「3」直達第 3 頁），也有上一頁／下一頁箭頭，頁數多時中間以「…」省略。
- 選擇會記住，下次開啟沿用上次的顯示方式（唯讀訪客僅本次瀏覽）；分頁停留的頁只記在本次瀏覽，重開回到第 1 頁。

**English** — Bookshelf display: Scroll or Pages

- A “Scroll | Pages” switch now sits beside the Bookshelf title: Scroll keeps listing every book to swipe through, while Pages shows a fixed 3 books per page with page numbers below — tap a number to jump straight there (for example, tap “3” on page 1 to land on page 3), with previous/next arrows and “…” collapsing the middle when there are many pages.
- Your choice is remembered for next time (read-only visitors keep it for the visit only), while the current page is session-only and reopening starts back on page 1.

## v1.22.0（2026-12-19）

**繁體中文** — 工作日誌改為依系列分組下拉

- 工作日誌整理成下拉欄位：以 v1.21、v1.20 這樣的系列為一個整理單位，同系列的修訂版（例如 v1.21.0～v1.21.3）收在同一欄，點按欄位右側箭頭展開或收起。

**English** — What's New grouped into expandable series

- What's New is now organized into expandable sections: each series (such as v1.21 or v1.20) is one group, with its patch releases (for example v1.21.0–v1.21.3) tucked inside. Tap the arrow on the right to expand or collapse a group.

## v1.21.3（2026-12-19）

**繁體中文** — 移除「全選」外層底框

- 回收站頂端「全選」外層的膠囊底框移除了：現在只剩勾選方框與「全選」文字，不再框中有框。點按範圍、勾選動畫與部分選取橫線都不變，復原／永久刪除按鈕維持原樣。

**English** — Removed the frame behind “Select All”

- The pill-shaped frame behind “Select All” at the top of the Trash is gone: now only the checkbox and the “Select All” label remain, with no box inside a box.

## v1.21.2（2026-12-19）

**繁體中文** — 「全選」改為打勾方框＋番茄陰影修正

- 回收站頂端的「全選」按鈕改為核取方框：方框在左、「全選」文字在右。點按全選時方框填滿主題色並輕彈一下，勾以描邊動畫畫出來；只勾選一部分書本時方框顯示橫線，點按即補齊全選；已全選時再點按取消全部，勾快速縮回消失。
- 修正番茄刻度樣式果身陰影下方被裁切的問題：計時區上下加上留白，陰影與番茄蒂完整顯示、不再被切出一條硬邊；六款樣式共用同一高度，左右滑切換不會跳位，右側箭頭仍對齊計時面中心。

**English** — “Select All” checkbox + tomato shadow fix

- The “Select All” button at the top of the Trash is now a checkbox: the box sits on the left with the “Select All” label beside it.
- Fixed the tomato dial's body shadow being clipped at the bottom: the timer area now has vertical breathing room so the shadow and the tomato stem show in full with no hard cut-off edge.

## v1.21.1（2026-12-19）

**繁體中文** — 修正 Android 誤顯示 iOS 授權按鈕

- 修正 Android 手機在設定「動態效果」看到 iOS 授權說明、還要點「允許動作感應」才能用傾斜感應的問題：新版 Chrome 在 Android 也提供了授權 API，軟體誤判成 iOS。

**English** — Fixed Android wrongly showing the iOS permission button

- Fixed Android phones seeing iOS permission wording in Settings → Motion Effects and having to tap “Allow Motion Sensing” before tilt sensing worked: newer Chrome also provides the permission API on Android, and the app mistook that for iOS.

## v1.21.0（2026-12-19）

**繁體中文** — 無傾斜感應器的裝置不顯示動態效果欄

- 用電腦或一般筆電開啟時，設定不再顯示「動態效果」欄：軟體改為實際偵測裝置有沒有傾斜感應器（讀感應事件是否回傳真實角度），不是看裝置類型猜測。

**English** — Motion Effects hidden on devices without a tilt sensor

- When you open the app on a computer or an ordinary laptop, Settings no longer shows the Motion Effects section: the app now actually checks whether the device has a tilt sensor (whether sensor events report real angles) instead of guessing from the device type.

## v1.20.1（2026-12-19）

**繁體中文** — 番茄鐘樣式名稱改為短暫顯示後淡出

- 番茄鐘下方「經典圓環」等樣式名稱不再一直存在：只有進專注頁、左右滑動切換樣式（或點箭頭）時才會顯示幾秒，之後以淡出動畫消失，畫面更乾淨；滑動過程中名稱保持顯示，放開後才開始倒數淡出。

**English** — Pomodoro style name now fades out

- The style name under the pomodoro timer (such as Classic Ring) no longer stays on screen: it appears for a few seconds only when you open the Focus tab or swipe to switch styles (or tap the arrow), then fades out for a cleaner look.

## v1.20.0（2026-12-19）

**繁體中文** — 軟體改名「讀咩 ReadMei」

- 軟體正式改名為「讀咩 ReadMei」：App 標題、設定「關於」、隱私權政策（六種語言）、工作日誌與桌面小工具名稱全面換上新名，開發者仍為咩創意工作室 meicreativestudio。

**English** — Renamed to 讀咩 ReadMei

- The app is now officially called 讀咩 ReadMei: the app title, Settings → About, the Privacy Policy (all six languages), What's New, and the home-screen widget names all carry the new name, still developed by 咩創意工作室 meicreativestudio.

## v1.19.4（2026-12-19）

**繁體中文** — 隱私權政策「聯絡我們」加上工作室 logo

- 隱私權政策「聯絡我們」段落加上咩創意工作室通用 logo「Mei Flow」：logo 在左，右邊並列工作室名稱「咩創意工作室 meicreativestudio」與聯絡信箱 meicreativestudio.tw@gmail.com（信箱可點按寄信）。

**English** — Studio logo added to Contact us in the Privacy Policy

- The Contact us section of the Privacy Policy now shows the 咩創意工作室 meicreativestudio logo “Mei Flow” on the left, with the studio name “咩創意工作室 meicreativestudio” and the contact email meicreativestudio.tw@gmail.com (tap to write) beside it.

## v1.19.3（2026-12-19）

**繁體中文** — 開發者名稱與聯絡信箱更新

- 隱私權政策的開發者名稱改為「咩創意工作室 meicreativestudio」，聯絡信箱改為 meicreativestudio.tw@gmail.com；政策生效日期同步更新。意見回饋與資料刪除等聯絡方式一律以新信箱為準。

**English** — Developer name and contact email updated

- The developer named in the Privacy Policy is now 咩創意工作室 meicreativestudio, and the contact email is now meicreativestudio.tw@gmail.com; the policy effective date was updated to match.

## v1.19.2（2026-12-19）

**繁體中文** — 點「閱讀」回書籍第一頁

- 閱讀頁書籍分多頁時，按下底部導覽列的「閱讀」會平順滑回第一頁的書籍頁面，頁面指示點同步跟著移動；已經停在閱讀選書頁、或從單本書畫面及其他分頁點「閱讀」回來，都一樣回到第一頁。其他分頁點按回根頁的行為不變。

**English** — Tap Reading to return to the first book page

- When the books on the Reading tab span multiple pages, tapping Reading in the bottom navigation now smoothly slides back to the first book page, with the page dots moving in sync.

## v1.19.1（2026-12-19）

**繁體中文** — 書架書列入場動畫

- 切換到書架頁面時，書架底下的各本書欄位會依序往上彈出並淡入，帶一點彈簧回彈感；只在切換進書架時播放，在書架頁內操作或捲動不會重播。新增書本後滑到該書定位時維持原本的滑動與白框閃爍，不疊加入場動畫；開啟減少動態效果時不播放。

**English** — Bookshelf rows animate in

- When you switch to the Bookshelf tab, each book row now pops up and fades in one after another with a slight spring. It plays only when entering the Bookshelf — actions and scrolling within the page don't replay it.

## v1.19.0（2026-12-19）

**繁體中文** — 番茄鐘新增多款樣式，左右滑切換

- 番茄鐘新增五款樣式，加上原來的經典圓環共六款：極簡大數字（放大數字＋細進度條）、液體填充（液面隨剩餘時間下降、波浪輕晃）、番茄刻度（紅果身綠蒂、內圈刻度逐格亮起）、柔和光暈（主題色光暈呼吸＋細環）、時鐘刻度（60 格刻度逐格亮起）。
- 在計時區左滑／右滑即可切換樣式：畫面跟隨手指、放開平順吸附，滑到第一款／最後一款有回彈感；不用指示點，右側箭頭提示可以滑，滑到最後一款箭頭自動轉向左，點箭頭也能切換。
- 修正長按「上一頁／下一頁」連續翻頁時，上方記錄數字會重新播放一次彈出動畫的問題：長按連續增減期間數字只即時更新、不重播動畫，放開也不再彈一次；短按翻頁保留輕微滾動回饋。
- 修正番茄鐘內圓點與「第 N 輪」沒有置中的問題：以前圓點本身置中、輪次文字另外貼在圓點右邊，整組看起來偏右；現在圓點與輪次整組在番茄鐘內水平置中，六款樣式一致，休息時圓點單獨置中。

**English** — Six pomodoro styles — swipe to switch

- The pomodoro timer gained five new styles, six in total with the original Classic Ring: Minimal Digits (oversized numbers with a slim progress bar), Liquid Fill (the surface sinks as time runs out, waves drifting), Tomato Dial (red body with a green stem and ticks that light up), Soft Glow (a breathing theme-color halo with a thin ring), and Clock Ticks (60 ticks lighting up one by one).
- Swipe left or right on the timer to change styles: it follows your finger and settles smoothly, with a gentle bounce at the first and last style.
- Fixed the page number replaying its pop animation during press-and-hold page flipping: while holding, the number now updates in place with no animation replay, and releasing no longer pops it once more; a short tap keeps its gentle roll feedback.
- Fixed the pomodoro dots and round label not being centered: the dots were centered on their own with the round text pinned to their right, so the pair looked shifted right.

## v1.18.0（2026-12-19）

**繁體中文** — 翻頁數字即時同步修正＋長按連續翻頁

- 修正快速連點「下一頁」時上方記錄數字偶爾沒有即時同步：以前連點後數字先跳到最新頁，伺服器逐筆回應時又把數字覆寫回中間值再爬回來，看起來像回跳、漏計。
- 「上一頁／下一頁」新增長按連續翻頁：短按仍只翻一頁；按住約 0.4 秒後開始連續增減，速度漸進加速（每秒 5 → 10 → 20 頁），數字與進度環即時跳動，按鈕上方膠囊顯示這次累計增減的頁數，箭頭輕推提示方向，開始與到邊界有輕微觸覺回饋。
- 還沒有書時的空狀態說明改為三行定版換行，並補上紀錄保存方式：紀錄會保存在你的帳號裡，換裝置登入也能接著讀。

**English** — Page numbers now stay in sync + press-and-hold to flip pages

- Fixed the recorded page number occasionally falling out of sync when tapping Next rapidly: the number used to jump ahead with your taps, then each server response overwrote it with an intermediate value before it climbed back, looking like it jumped backward or missed pages.
- Previous and Next now support press-and-hold: a short tap still moves one page; hold for about 0.4 seconds and pages keep moving, speeding up gradually (5 → 10 → 20 pages per second) with the number and progress ring updating live, a capsule above the button showing how many pages this hold has moved, the chevron nudging in the direction of travel, and a light haptic tick when the hold starts and when it reaches a boundary.
- The empty-state message shown before you add any books now uses the fixed three-line layout and explains where records live: they're saved to your account, so you can pick up where you left off on another device.

## v1.17.1（2026-12-19）

**繁體中文** — 「開始讀第 1 頁」停用狀態重新設計

- 書本還沒設定總頁數時，「開始讀第 1 頁」不再蓋淡灰色遮罩，改為柔和中性底、虛線描邊、次要文字與鎖定圖示的停用樣式，一眼看出還沒設定好、暫時不能開始，淺色與深色模式都清楚好看；點按跳通知、點「書架」跳轉定位的行為不變。

**English** — Redesigned disabled state for Start on page 1

- When a book has no total page count yet, Start on page 1 no longer sits under a light gray overlay.

## v1.17.0（2026-12-19）

**繁體中文** — 工作日誌與隱私權政策納入多語言＋未設總頁數引導

- 工作日誌全部版本條目與隱私權政策全文納入六語言：依目前語言顯示繁體中文、简体中文、English (US)、English (UK)、日本語或한국어版本，翻譯採各語言慣用說法（英式／美式拼寫分開），不再只有繁體中文全文。
- 其他語言版頂部保留一句譯本說明：譯本僅供參考，如有歧義以繁體中文版為準。
- 書本還沒設定總頁數時，「開始讀第 1 頁」按鈕加上淡灰色遮罩停用；點按會跳出通知，提醒到書架頁面設定這本書的總頁數，通知中的「書架」以主題色顯示、可以點按，點下直接切換到書架分頁、從最上面平順滑到那本書，並以白色框框閃爍兩次定位。
- 主題色新增黃色選項：明亮清新的琥珀黃，淺色模式文字用芥末深黃、深色模式用明亮黃，文字與裝飾對比都達標；點色票即套用到整個 App 並保存同步。

**English** — What's New and Privacy Policy in six languages + guidance when total pages aren't set

- Every What's New entry and the full Privacy Policy are now available in six languages — Traditional Chinese, Simplified Chinese, English (US), English (UK), Japanese, and Korean — shown in your current language with natural, localized wording (including separate US and UK spelling) instead of Traditional Chinese only.
- Other-language versions keep a short note at the top: the translation is provided for convenience, and the Traditional Chinese version prevails if anything differs.
- When a book has no total page count yet, the Start on page 1 button is disabled under a light gray overlay; tapping it shows a notification reminding you to set the book's total pages on the Bookshelf page, with “Bookshelf” in the theme color and tappable — tapping it switches straight to the Bookshelf tab, smoothly scrolls from the top to that book, and flashes a white frame twice to locate it.
- Theme color gained a Yellow option: a bright, fresh amber — deep mustard for text in Light mode and bright yellow in Dark mode, with text and decorative contrast both meeting the bar.

## v1.16.21（2026-12-19）

**繁體中文** — 考試列底色修正＋通知左右滑消失

- 「所有考試」的考試列未滑開時，列底下不再透出編輯／刪除按鈕的底色：按鈕層改為左滑開始才繪製、收回原位即完全隱藏，前景列靜止時也不再掛位移圖層。左滑浮現、長左滑刪除與點按編輯的手感不變。
- 底部彈出通知除了下滑，左滑、右滑也能讓它消失：跟隨手指移動並隨距離淡出，滑過門檻（或快速甩動）放開就朝該側滑出，未達門檻則彈回原位；下滑消失與通知上的按鈕點按照常。

**English** — Exam row background fix + swipe notifications away sideways

- Exam rows under All Exams no longer show the Edit/Delete button colors bleeding through underneath when closed: the button layer is now drawn only once a left swipe begins and hidden completely when the row settles back, and a resting row no longer carries a transform layer.
- Bottom notifications can now be dismissed with a left or right swipe as well as a downward one: they follow your finger and fade with distance, slide out on release past the threshold (or after a quick flick), and spring back if you let go short of it.

## v1.16.20（2026-12-19）

**繁體中文** — 回收站工具列排版調整

- 回收站頂端工具列改為「全選」「復原」「永久刪除」三顆按鈕等寬並列一排；已選數量與操作說明文字移到按鈕下方置中顯示。選取模式功能不變：點整列勾選多選、未勾選時復原／永久刪除停用、永久刪除仍跳確認。

**English** — Recently Deleted toolbar layout

- The toolbar at the top of Recently Deleted is now three equal-width buttons in a row — Select All, Restore, and Delete Permanently — with the selected count and instructions centered underneath.

## v1.16.19（2026-12-19）

**繁體中文** — 修復考試列左滑失效

- 「所有考試」列表的考試列左滑恢復：觸控改走原生 touch 事件，接管水平滑動的當下擋下頁面捲動，不再被捲動搶走手勢；方向判定同步放寬，手指自然斜左滑（帶一點上下分量）也能滑開，不會被誤判成捲頁面。
- 滑開後立刻點「編輯」或「刪除」不再偶爾沒反應：防誤觸攔截只擋滑動本身產生的點擊，新的點按一開始就解除；列還在展開動畫途中點到前景邊緣也不會誤收回。

**English** — Fixed left-swipe on exam rows

- Left-swipe on exam rows under All Exams works again: touch handling now uses native touch events and blocks page scrolling the moment a horizontal swipe is claimed, so scrolling no longer steals the gesture.
- Tapping Edit or Delete right after swiping no longer occasionally does nothing: the accidental-tap guard now blocks only the click produced by the swipe itself and clears as soon as a new tap begins, and tapping the edge of the foreground row mid-animation no longer closes it by mistake.

## v1.16.18（2026-12-19）

**繁體中文** — 考試長左滑刪除文字動畫

- 「所有考試」列表的考試列長左滑進入刪除觸發區時，紅色刪除鈕文字由「刪除」平順變為「長滑刪除」：舊字向上滾出、新字由下滾入，垃圾桶圖示同步微放大；滑回門檻內同樣以動畫恢復「刪除」。手指停在門檻邊緣時文字不會反覆閃爍切換。

**English** — Animated label for full-swipe exam delete

- When you swipe an exam row under All Exams far enough to arm deletion, the red button's label rolls smoothly from “Delete” to “Full swipe delete” — the old text rolls up and out, the new text rolls in from below, and the trash icon scales up slightly.

## v1.16.17（2026-12-19）

**繁體中文** — 專注計時排版位置統一

- 專注分頁計時圓環內的排版位置統一：書名／「休息一下」標題、計時數字與下方圓點列在專注、短休息、長休息三個階段都固定在同一位置，切換階段時不再上下或左右跳位；「第 N 輪」固定顯示在圓點右側，休息時消失也不影響其他元素。

**English** — Consistent focus timer layout

- Inside the focus tab's timer ring, the book title or “Take a break” heading, the timer digits, and the dots below now sit in exactly the same place across Focus, Short Break, and Long Break, so nothing jumps up, down, or sideways when the phase changes.

## v1.16.16（2026-12-19）

**繁體中文** — 單本書畫面一屏呈現＋字體標籤調整

- 閱讀頁點書進入單本書畫面後，全部內容改為呈現在一個畫面內、不需滑動：版面依視窗高度自適應，螢幕較矮時自動壓縮間距、進度環與按鈕高度，螢幕較高時維持舒展的定版尺寸；返回列、書名與單元、進度環、進度資訊、上一頁／下一頁、記錄進度／單元清單與配速提示都保留原位。
- 設定「字體」目前字體列的標籤由「目前使用」改為「使用中」，並移到一旁兩行文字（字體名稱／介紹與預覽句）的正中間垂直置中對齊。

**English** — Single-book screen fits one page + font label tweak

- Opening a book from the Reading tab now shows everything on one screen with no scrolling: the layout adapts to the window height, compressing spacing, the progress ring, and button heights on shorter screens while keeping the roomy standard sizes on taller ones.
- In Settings → Font, the current-font label changed from “Currently using” to “In use” and is now vertically centered between the two lines beside it (font name/description and the preview sentence).

## v1.16.15（2026-12-19）

**繁體中文** — 回收站改為選取模式＋彈出視窗流暢化

- 回收站的復原與永久刪除改為統一放在頂端：先勾選書本（可多選，附全選／取消全選與已選數量），再按頂端的「復原」或「永久刪除」一次批次處理；未勾選時兩顆按鈕停用，永久刪除仍會跳出確認。
- 修復彈出視窗偶爾卡頓：檢查後主因是背景書本圖塊的液體物理在彈窗開啟時仍持續重繪（包含看不見的離屏圖塊），與彈窗滑入動畫及導覽列毛玻璃搶效能。

**English** — Recently Deleted selection mode + smoother sheets

- Restore and permanent deletion in Recently Deleted moved to a shared toolbar at the top: select books first (multiple selection, with Select All/Deselect All and a selected count), then tap Restore or Delete Permanently to act on them in one batch.
- Fixed occasional sheet stutter: the main cause was the liquid physics in the background book tiles continuing to repaint while a sheet was open (including off-screen tiles you couldn't see), competing with the sheet's slide-in animation and the tab bar's frosted glass.

## v1.16.14（2026-12-19）

**繁體中文** — 導覽列點按不出現底色

- 底部導覽列點按任一分頁時，不再出現灰色或主題色底色；目前所在分頁只以圖示與文字顏色標示。

**English** — No background flash on tab bar taps

- Tapping any tab in the bottom tab bar no longer flashes a gray or theme-color background; the current tab is indicated by icon and label color only.

## v1.16.13（2026-12-19）

**繁體中文** — 專注階段切換更明顯

- 專注分頁「專注／短休息／長休息」切換改为主題色實心膠囊指示：選中的階段以主題色實心底、加粗文字與柔和陰影標示，未選中維持次要灰字；切換時膠囊平順滑到新的階段，目前在哪個階段一眼可辨。

**English** — Clearer focus phase switcher

- The Focus / Short Break / Long Break switcher on the Focus tab now uses a solid theme-color capsule: the selected phase has a filled theme-color background, bold text, and a soft shadow, while unselected phases stay in secondary gray.

## v1.16.12（2026-12-19）

**繁體中文** — 設定新增支持開發者欄位

- 設定「關於」新增「支持開發者」欄位：小額贊助即將開放，目前先顯示 Coming Soon 佔位，贊助管道開通後即可在此支持開發者。

**English** — Support the Developer row in Settings

- Settings → About gained a “Support the Developer” row: small tips are coming soon, shown as a Coming Soon placeholder for now, and you'll be able to support the developer there once a payment channel is set up.

## v1.16.11（2026-12-19）

**繁體中文** — 底部通知配色跟隨外觀設定＋設定新增清空所有資料

- 底部通知（例如刪除後的復原提示）配色改為跟隨設定中的外觀：淺色模式淺底深字、深色模式深底淺字，跟隨系統時依系統深淺顯示，與 App 整體外觀一致；通知上的動作按鈕與關閉圖示維持主題色，對比清晰。
- 設定「資料」新增紅色「清空所有資料」選項：經兩段確認後，永久刪除所有書本（包含回收站）、單元、閱讀紀錄、考試與專注紀錄，清空後回到空狀態，無法復原（建議先匯出備份）；語言、字體、外觀、主題色等偏好設定與意見回饋保留。

**English** — Notifications follow appearance + Clear All Data in Settings

- Bottom notifications (such as the restore prompt after deleting) now follow your appearance setting: light background with dark text in Light mode, dark background with light text in Dark mode, and the system setting when set to follow the system — matching the rest of the app.
- Settings → Data gained a red “Clear All Data” option: after a two-step confirmation it permanently deletes all books (including Recently Deleted), units, reading history, exams, and focus sessions, returning the app to its empty state with no undo (export a backup first).

## v1.16.10（2026-12-19）

**繁體中文** — 考試列左滑刪除動畫流暢化＋資收車台灣回收標誌＋編輯表單不自動聚焦

- 「所有考試」的考試列長左滑時，紅色刪除區改為跟隨手指連續擴展，編輯按鈕隨滑動距離平順被推走並淡出，不再滑到門檻才突然被遮掉；放開後的吸附展開／收回與刪除滑出改用彈簧動畫並銜接手指放開的速度，整段滑動連貫不跳格。
- 移除書本確認說明的小資源回收車，貨斗上的標誌改為台灣資源回收標誌：四支彎曲箭頭組成的方形循環圖案、箭頭斜指中心，圖示大小與位置不變。
- 考試編輯表單開啟時不再自動進到名稱欄位：不跳鍵盤、不選取文字，點欄位才編輯；新增考試、書本、單元與意見回饋等表單一致不自動聚焦（記錄頁數的跳頁輸入框與專注自訂分鐘是打開就要打字，維持自動聚焦）。
- 修正設定字體「目前使用」列的框：描邊圓角改為跟隨卡片圓角，四角不再突出；展開字體清單時下緣改直角與選項銜接。

**English** — Smoother exam swipe-delete + Taiwan recycling mark + no autofocus in edit forms

- On a long left swipe of an exam row under All Exams, the red delete area now expands continuously with your finger and the Edit button is pushed away and fades smoothly with swipe distance, instead of being abruptly covered at the threshold.
- The little recycling truck in the remove-book confirmation now carries the Taiwan recycling mark on its cargo bed — four bent arrows forming a square cycle, arrowheads pointing toward the center.
- The exam edit form no longer jumps straight into the name field when it opens: no keyboard, no text selection — tap a field to edit.
- Fixed the outline around the current-font row in Settings → Font: its corners now follow the card radius instead of poking out, and its bottom edge squares off to meet the options when the font list expands.

## v1.16.9（2026-12-19）

**繁體中文** — 新增書本定位動畫修正

- 修正新增書本後書架定位動畫可能沒有實際播放的問題：新增完成立即進到書架，從第一本書平順滑動到新增書本的那一列，不再等待資料重新載入才觸發，滑動中途的觸摸也不會誤取消定位。
- 新增書本列的白色框框在淺色模式也清楚可見（白框內外加深色細邊定義邊緣），抵達後閃爍兩次後消失，只在這次新增時顯示一次，之後不再出現。

**English** — Add-book scroll-to animation fix

- Fixed the bookshelf scroll-to animation after adding a book sometimes not actually playing: adding a book now goes straight to the bookshelf and smoothly scrolls from the first book to the new book's row without waiting for data to reload, and touching mid-scroll no longer cancels it by mistake.
- The white frame on the new book's row is clearly visible in Light mode too (dark hairlines inside and out define its edges), flashes twice on arrival, then disappears — shown only once for that addition and never again.

## v1.16.8（2026-12-19）

**繁體中文** — 資收車圖示移到文字右邊＋本週閱讀卡回復固定位置

- 移除書本確認說明的小資源回收車圖示改放在「資源回收車」文字右邊，與文字同高、垂直置中。
- 取消「本週閱讀」卡依上方書本圖塊列數移動位置，回復原本圖塊下方固定間距的位置，不隨列數或分頁上下移動。

**English** — Recycling truck icon beside the text + This Week card back to fixed position

- The little recycling truck icon in the remove-book confirmation moved to the right of the words “recycling truck”, level with the text and vertically centered.
- The This Week card on the Reading tab no longer moves with the number of book-tile rows above it; it's back at its original fixed spacing below the tiles and doesn't shift with row count or paging.

## v1.16.7（2026-12-19）

**繁體中文** — 本週閱讀卡位置跟隨書本數量

- 閱讀頁「本週閱讀」卡改依上方書本圖塊的實際列數移動：圖塊只有一列時卡片上移貼近圖塊，兩列或分頁時下移，與圖塊保持固定間距，不留大空白也不重疊；切換到只有一列的末頁、或新增／刪除書本改變列數時，卡片平順滑動到新位置，桌面版同樣依列數貼近。

**English** — This Week card follows the book count

- The This Week card on the Reading tab now moves with the actual number of book-tile rows above it: with a single row it moves up close to the tiles, with two rows or paging it moves down, always keeping a fixed gap — no big empty space, no overlap.

## v1.16.6（2026-12-19）

**繁體中文** — 資源回收車小圖示

- 移除書本確認說明的「資源回收車」文字旁加上一台自己畫的小資源回收車圖示（貨斗上有回收符號），與文字同高、垂直置中，車身顏色跟隨主題色，淺色與深色模式都清楚可見。

**English** — Little recycling truck icon

- A hand-drawn little recycling truck icon (with a recycling symbol on its cargo bed) now sits beside the words “recycling truck” in the remove-book confirmation, level with the text and vertically centered, its body colored with the theme color and clearly visible in both Light and Dark mode.

## v1.16.5（2026-12-19）

**繁體中文** — 字體說明兩行版＋保留強調

- 設定「字體」下方的說明改為兩行：「點選後立即套用到整個 app 並保存，重開後仍保留；」「字體經網路載入，載入失敗時自動改用系統字體。」
- 移除書本確認說明的「保留」也加粗並以主要文字色強調，「保留 30 天」整段在淺色與深色模式都更醒目。

**English** — Two-line font note + emphasized “kept”

- The note under Settings → Font is now two lines: “Applies to the whole app immediately and is saved; it stays after reopening.” and “Fonts load over the network; if loading fails, the system font is used automatically.”
- In the remove-book confirmation, “kept” is now bold in the primary text color too, so the whole “kept for 30 days” stands out in both Light and Dark mode.

## v1.16.4（2026-12-19）

**繁體中文** — 移除書本確認說明三行版

- 移除書本的確認說明改為三行：「這本書會被資源回收車移到回收站，」「單元與閱讀紀錄保留 30 天，」「期間可隨時復原；逾期才永久刪除。」其中「30 天」加粗並以主要文字色強調，淺色與深色模式都更醒目。

**English** — Three-line remove-book confirmation

- The remove-book confirmation is now three lines: “This book will be taken by the recycling truck to Recently Deleted,” “with its units and reading history kept for 30 days,” and “so you can restore it anytime; after that it's permanently deleted.” “30 days” is bold in the primary text color, standing out in both Light and Dark mode.

## v1.16.3（2026-12-19）

**繁體中文** — 移除書本確認說明調整

- 移除書本的確認說明改為兩行：「這本書會被資源回收車移到回收站，單元與閱讀紀錄保留 30 天，」換行「期間可隨時復原；逾期才永久刪除。」

**English** — Remove-book confirmation wording

- The remove-book confirmation became two lines: “This book will be taken by the recycling truck to Recently Deleted, with its units and reading history kept for 30 days,” then “so you can restore it anytime; after that it's permanently deleted.”

## v1.16.2（2026-12-19）

**繁體中文** — 字體目前使用列區隔

- 設定「字體」正在顯示的字體列加上淺主題色底與描邊、預覽行右側「目前使用」標籤與主題色箭頭，與展開後的字體選項列區隔；選項列維持一般列表，選中的字體打勾，收合與展開都一眼可辨。

**English** — Current-font row set apart

- The font row currently shown in Settings → Font now has a soft theme-color background and outline, a “Currently using” label on the right of the preview line, and a theme-color chevron, setting it apart from the expanded font options.

## v1.16.1（2026-12-19）

**繁體中文** — 指示點點按灰底移除

- 閱讀頁書本分頁與考試大卡的膠囊指示點，點按時不再出現灰色長方形底，只顯示指示點本身；點按跳頁與目前頁膠囊拉長動畫維持不變。

**English** — No gray background when tapping page dots

- Tapping the capsule page dots for book paging on the Reading tab and the exam card no longer shows a gray rectangular background — just the dots themselves.

## v1.16.0（2026-12-19）

**繁體中文** — 新增書本定位書架＋專注自訂原地輸入＋主題色＋字體收拉欄

- 新增書本完成後不再跳到記錄頁數的單本書畫面，改為進到書架：畫面先停在第一本書，再平順滑動到新增書本的那一列，抵達後該列加上白色框框閃爍兩次後消失，只在這次新增時顯示一次，之後不再出現。從書架點「新增」完成也是同樣行為。
- 專注頁「專注時長」按下「自訂」後，該按鈕直接原地變成輸入分鐘的框並自動聚焦，輸入完成按 Enter、鍵盤完成或離開欄位即套用，不再另外展開輸入列；自訂時長上限由 240 分鐘提高為 999 分鐘。
- 設定「外觀」新增「主題色」：預設為現在的綠色，另有藍、紫、橘、粉、青五色可選，點色票圓點即套用到整個 App（按鈕、導覽列選中、進度與指示點等）並保存；每種顏色在淺色與深色模式都自動調整深淺，文字與按鈕保持清晰可見。
- 設定「字體」改為收拉欄：預設只顯示目前字體一列與向下箭頭，點按平順展開全部字體選項，箭頭轉向上可收回；選了其他字體後收起，顯示該字體的名稱與介紹。

**English** — Add book lands on bookshelf + in-place custom focus length + theme color + collapsible font picker

- Adding a book no longer jumps to the single-book page-recording screen; it lands on the bookshelf instead: the view starts at the first book, smoothly scrolls to the new book's row, and a white frame flashes twice around that row on arrival, then disappears — shown only once for that addition.
- On the Focus tab, tapping Custom under Focus length now turns that segment itself into a minutes input in place and focuses it; press Enter, the keyboard's Done, or leave the field to apply, with no separate input row expanding.
- Settings → Appearance gained Theme color: the current green by default, plus blue, purple, orange, pink, and teal.
- Settings → Font is now a collapsible section: by default it shows just the current font row with a down chevron; tap to smoothly expand all font options, with the chevron flipping up to collapse.

## v1.15.0（2026-12-19）

**繁體中文** — 專注時長新增自訂

- 專注頁「專注時長」在 15／25／45／60 分之外新增「自訂」：點按展開輸入列，可輸入 1–240 分鐘的任意整數時長，套用後計時器即以自訂時長運作，「自訂」選項顯示為「自訂 · N 分」並呈選中狀態；選擇會保存，重新開啟或換裝置都維持自訂時長。

**English** — Custom focus length

- Focus length on the Focus tab gained a Custom option alongside 15/25/45/60 minutes: tap to expand an input row and enter any whole number from 1 to 240 minutes.

## v1.14.2（2026-12-19）

**繁體中文** — 工作日誌內容精簡＋指示點間距縮小

- 工作日誌內容精簡。
- 閱讀頁分頁指示點與上方標題、下方書本圖塊的間距再縮小一點，上下保持相同（各約 20px）。

**English** — Trimmed What's New + tighter page-dot spacing

- Trimmed the What's New entries.
- The page dots on the Reading tab sit a little closer to the heading above and the book tiles below, with equal spacing on both sides (about 20px each).

## v1.14.1（2026-12-19）

**繁體中文** — 閱讀頁分頁指示點上下等距

- 手機版閱讀頁書本分頁的膠囊指示點往上移：原本指示點離上方「今天讀哪一本？」標題較遠、離下方書本圖塊較近（截圖量測約 38px 對 20px），現在指示點置於標題與圖塊正中間，上下間距相同（各約 29px），書本圖塊位置不變。

**English** — Even spacing around Reading page dots

- The capsule page dots for book paging on the mobile Reading tab moved up: they used to sit farther from the “What to read today?” heading above than from the book tiles below (about 38px vs 20px measured from screenshots); now they're centered between heading and tiles with equal spacing (about 29px each), and the tiles didn't move.

## v1.14.0（2026-12-19）

**繁體中文** — 考試倒數大卡左右滑切換

- 考試頁「最近一場考試」大卡預設顯示最近一場；未來考試多於一場時可左右滑切換其他場（左滑看下一場、右滑回上一場，依日期順序，吸附整張卡不停在兩場中間），每場格式與最近一場完全相同（名稱／天數／日期／綁定書進度／配速提示），上方標籤依序顯示「最近一場考試」「第 2 場考試」…。

**English** — Swipe between exam countdown cards

- The big next-exam card on the Exams tab shows the nearest exam by default; with more than one upcoming exam you can swipe left and right through the others (left for the next, right to go back, in date order, snapping to whole cards rather than stopping between two).

## v1.13.0（2026-12-19）

**繁體中文** — 導覽列回根頁＋考試左滑刪除＋書本分頁

- 底部導覽列五個按鈕（閱讀／書架／專注／考試／設定）點按即回到該分頁的第一個頁面：在閱讀的單本書畫面點「閱讀」回選書首頁，在書架的單元設定子頁點「書架」回書架清單，設定開啟中的語言／工作日誌／隱私權政策／意見回饋／回饋收件匣／匯入預覽／回收站點「設定」即關閉回設定首頁，考試的新增／編輯表單、編輯模式與左滑展開列也一併收回。
- 考試頁「所有考試」每一列左滑浮現「編輯」＋紅色「刪除」兩顆按鈕；點刪除直接刪除並顯示復原提示（數秒內可復原，不跳確認）。
- 手機版閱讀頁書本超過 4 本起自動分頁（照分頁計畫書推薦值）：每頁 4 本 2×2，左右滑翻頁並吸附整頁、不停在兩頁中間；「今天讀哪一本？」與圖塊之間出現膠囊指示點，目前頁拉長亮起、點數等於總頁數、可點按跳頁，滑動時即時跟著變。
- 修正設定「字體」清單「霞鶩標題黑」介紹「標題黑 · LXGW Marker Gothic，個性鮮明」未選中時被刪節號截斷：名稱改 16px、名稱與介紹間距及勾選框收緊、介紹可縮至 8.5px 並微調字距，量測留安全邊界且字體載入後重量，七款介紹在手機寬度完整一行顯示，選中與未選中一致。

**English** — Tab bar pops to root + swipe-to-delete exams + book paging

- Tapping any of the five bottom tab bar buttons (Reading / Bookshelf / Focus / Exams / Settings) returns to that tab's first page: tapping Reading on a single-book screen goes back to the book picker, tapping Bookshelf in a unit-settings subpage goes back to the shelf list, tapping Settings closes any open Language / What's New / Privacy Policy / Feedback / Feedback Inbox / import preview / Recently Deleted sheet back to the Settings home, and exam add/edit forms, edit mode, and swiped-open rows close too.
- Each row under All Exams on the Exams tab swipes left to reveal Edit and a red Delete button; tapping Delete deletes immediately with a restore prompt (restorable for a few seconds, no confirmation).
- On mobile, the Reading tab pages automatically past four books (per the paging plan's recommended values): four books per page in a 2×2 grid, swipe to page with whole-page snapping that never stops between pages.
- Fixed the LXGW Marker Gothic description (“Display gothic · LXGW Marker Gothic, bold character”) being truncated with an ellipsis when unselected in Settings → Font: the name is now 16px, spacing between name and description and the checkmark tightened, the description can shrink to 8.5px with slightly adjusted letter-spacing, measurements keep a safety margin and re-measure after fonts load, and all seven descriptions fit on one line at phone width, selected or not.

## v1.12.2（2026-12-19）

**繁體中文** — 字體名稱與介紹同一行

- 設定「字體」清單每款字體的名稱與介紹改為同一行顯示，格式統一如「思源黑體　黑體 · Noto Sans TC，清晰俐落」：左邊字體名稱、緊接介紹文字，系統預設與六款字體全部一致。
- 介紹太長時自動縮小字級塞進一行，仍放不下才以刪節號收尾，不再換行；下方預覽句維持不變。

**English** — Font name and description on one line

- Each font in Settings → Font now shows its name and description on the same line, in a uniform format such as “Noto Sans TC　Sans · Noto Sans TC, clean and crisp”: font name on the left, description right after it, consistent across System Default and all six fonts.
- A long description shrinks to fit one line and only ends with an ellipsis if it still doesn't fit; it no longer wraps. The preview sentence below is unchanged.

## v1.12.1（2026-12-19）

**繁體中文** — 工作日誌說明精簡

- 工作日誌頂部的說明精簡為一句：「這款 App 的開發與更新紀錄，依版本由新到舊排列，目前版本 v1.12.1。」版本編號規則整段移除。
- 說明中的目前版本號由最新一版條目動態帶入，之後每次更新自動跟上，不需手改。

**English** — Trimmed What's New intro

- The intro at the top of What's New is now a single sentence: “Development and release notes for this app, newest version first, currently v1.12.1.” The version-numbering rules paragraph was removed entirely.
- The current version in the intro is filled in dynamically from the newest entry, so future updates keep it current with no manual edit.

## v1.12.0（2026-12-19）

**繁體中文** — 考試列左滑編輯

- 考試頁「所有考試」每一列可以左滑浮現「編輯」按鈕：跟隨手指移動，放開後吸附展開，點按開啟既有考試編輯表單；右滑或輕點列身收回，同時只展開一列。
- 滑動不誤觸點擊，上下捲動不受影響；右上角「編輯」模式保留，唯讀訪客不顯示編輯入口。
- 閱讀頁「本週閱讀」卡的「最近 7 天／最近 14 天」切換欄位改為與左邊標題＋連續天數區塊同高，上下邊緣對齊。

**English** — Swipe exam rows to edit

- Each row under All Exams on the Exams tab can swipe left to reveal an Edit button: it follows your finger, snaps open on release, and tapping it opens the existing exam edit form; swipe right or tap the row to close, with only one row open at a time.
- Swiping doesn't trigger taps by mistake and vertical scrolling is unaffected; the Edit mode in the top corner stays, and read-only visitors see no edit entry.
- The Last 7 days / Last 14 days switcher on the This Week card on the Reading tab is now the same height as the title-and-streak block on its left, with top and bottom edges aligned.

## v1.11.5（2026-12-19）

**繁體中文** — 拖曳中的書本顯示完整資料

- 長按拖曳書籍圖塊時，跟著手指浮起的圖塊改為顯示與平常圖塊相同的完整資料：書名、單元圓框與單元名稱、頁數與百分比進度條、今日已讀、右下角繼續閱讀狀態，不再只有書名與讀到第幾頁。
- 半透明（約 65%）、微微放大浮起、液體晃動與放開歸位行為維持不變。

**English** — Dragged book shows full details

- While long-press dragging a book tile, the tile floating with your finger now shows the same full details as a resting tile: title, unit pill and unit name, page count and percentage progress bar, pages read today, and the continue-reading state at bottom right — no longer just the title and current page.
- The translucency (about 65%), slight scale-up lift, liquid sloshing, and settle-on-release behavior are unchanged.

## v1.11.4（2026-12-19）

**繁體中文** — 程式拆檔（液體／封面）

- 液體物理填充、書架小封面、本週閱讀卡與進度條自 App.tsx 純搬移至獨立檔案，物理參數、傾斜手感與畫面完全不變。App.tsx 由約 4,900 行降至約 2,100 行（閱讀核心依規劃學測後再拆）。

**English** — Code split (liquid / covers)

- Liquid-physics fill, bookshelf mini covers, the This Week card, and progress bars moved verbatim out of App.tsx into their own files; physics parameters, tilt feel, and visuals are completely unchanged.

## v1.11.3（2026-12-19）

**繁體中文** — 程式拆檔（書架編輯）

- 書架編輯（單元設定、書本表單、刪書）自 App.tsx 純搬移至獨立檔案，行為與定版排版不變。

**English** — Code split (bookshelf editing)

- Bookshelf editing (unit settings, book form, delete book) moved verbatim out of App.tsx into its own file; behavior and finalized layout are unchanged.

## v1.11.2（2026-12-19）

**繁體中文** — 程式拆檔（考試）

- 考試倒數與配速提示自 App.tsx 純搬移至獨立檔案，行為與畫面不變。

**English** — Code split (exams)

- Exam countdowns and pace hints moved verbatim out of App.tsx into their own file; behavior and visuals are unchanged.

## v1.11.1（2026-12-19）

**繁體中文** — 程式拆檔（設定區）

- 設定區（語言、字體、外觀、傾斜感應、資料、意見回饋、回饋收件匣、工作日誌、隱私權政策）與共用 UI 元件自 App.tsx 純搬移至獨立檔案，行為與定版微排版不變；之後微調定位更快、誤傷面更小。

**English** — Code split (Settings)

- Settings (language, font, appearance, tilt sensing, data, feedback, feedback inbox, What's New, Privacy Policy) and shared UI components moved verbatim out of App.tsx into their own files; behavior and finalized micro-layout are unchanged, and future tweaks are quicker to locate with a smaller blast radius.

## v1.11.0（2026-12-19）

**繁體中文** — 自動化測試地基

- 新增 bun test 測試（零新依賴）：配速計算（緩衝 0／3／7、考試當天、已讀完）、單元定位與邊界、總頁數推導（含總頁數推導回歸案例）、日期運算、六語言文案齊全檢查；伺服器整合測試覆蓋匯出匯入往返、軟刪除復原與回收站到期、非擁有者寫入把關。

**English** — Automated test foundation

- Added bun test tests (zero new dependencies): pace calculation (0/3/7-day buffers, exam day, already finished), unit lookup and boundaries, total-page derivation (including a total-page derivation regression case), date math, and a six-language copy completeness check; server integration tests cover export/import round-trips, soft-delete restore and Recently Deleted expiry, and non-owner write gating.

## v1.10.1（2026-12-19）

**繁體中文** — 清理與番茄鐘設定同步

- 番茄鐘設定（專注分鐘、自動音樂、預設書本、音樂頻道與音量）同步到設定資料，換裝置自動跟隨；進行中的計時狀態維持在本機，不跨裝置接續。
- 專注統計改由伺服器彙總（今日／近 7 天／累計與每日長條），紀錄再多也不會被最近 60 筆列表上限低估；專注頁新增三格統計。
- 設定「資料」新增 CSV 匯出（書本進度＋每日頁數，給試算表檢視）。
- 移除未使用的 recharts 依賴、修剪舊截圖稽核檔案、退役 P1 遷移備份表（備份職責由 JSON 匯出接手）；畫面與資料不變。

**English** — Cleanup and Pomodoro settings sync

- Pomodoro preferences (focus minutes, auto music, default book, music channel, and volume) sync through settings data and follow you across devices; an in-progress timer stays on-device and doesn't continue across devices.
- Focus totals are now aggregated on the server (today / last 7 days / all time, plus daily bars), so no amount of history is underestimated by the old latest-60 list cap; the Focus tab gained a three-stat summary.
- Settings → Data gained CSV export (book progress plus daily pages, for viewing in a spreadsheet).
- Removed the unused recharts dependency, pruned old screenshot audit files, and retired the P1 migration backup table (JSON export takes over the backup role); visuals and data are unchanged.

## v1.10.0（2026-12-19）

**繁體中文** — 資料保險：匯出匯入與回收站（P2）

- 設定新增「資料」區（擁有者專屬）：JSON 完整備份匯出（書、單元、每日頁數、考試、專注紀錄與設定，檔名帶日期；意見回饋內容不匯出），匯入先預覽將新增的數量、確認後合併匯入——不覆蓋現有資料、重複匯入同一份備份不會重複建書，同書同日頁數取較大值。
- 刪書改為軟刪除：書移到回收站保留 30 天，單元、頁數紀錄與考試／專注連結原封不動；刪除當下通知附「復原」按鈕（10 秒），設定「回收站」可隨時復原或立即永久刪除，逾期自動真刪。
- 隱私權政策補上回收站保留期與匯出檔保管說明。

**English** — Data insurance: export/import and Recently Deleted (P2)

- Settings gained a Data section (owner only): full JSON backup export (books, units, daily pages, exams, focus sessions, and settings, with the date in the filename; feedback content is not exported), and import that previews how much will be added, then merge-imports on confirmation — never overwriting existing data, never duplicating books when the same backup is imported twice, and keeping the larger value for the same book and day.
- Deleting a book is now a soft delete: the book moves to Recently Deleted for 30 days with its units, page history, and exam/focus links untouched; the deletion notification carries a Restore button (10 seconds), Settings → Recently Deleted can restore or permanently delete anytime, and expired items are truly deleted automatically.
- The Privacy Policy now covers the Recently Deleted retention period and keeping exported files safe.

## v1.9.4（2026-12-19）

**繁體中文** — 拖曳排序放開不再重播彈出淡出動畫

- 修正長按拖曳書籍圖塊排序、放開落定後，圖塊又重新播放一次彈出淡入動畫的問題：進場動畫只在圖塊首次出現時播放，拖曳過的圖塊放開後直接穩定停在新位置，不再彈出或淡入淡出重播。
- 拖曳中的浮起、其他圖塊的讓位滑動，以及圖塊首次出現的進場動畫都維持不變。

**English** — Drag-reorder release no longer replays the pop/fade animation

- Fixed a book tile replaying its pop-and-fade entrance animation after long-press drag reordering settled: the entrance animation now plays only when a tile first appears, and a dragged tile rests steadily in its new spot on release with no pop or fade replay.
- The lift while dragging, other tiles sliding aside, and the entrance animation on first appearance are all unchanged.

## v1.9.3（2026-12-19）

**繁體中文** — 資安加強

- 意見回饋防濫用升級為分層限流：同一來源節流、全域上限、同內容去重分開計算，取代舊的全域 20 秒鎖，正常送出不受他人影響；來源只存雜湊、不存原始識別碼。
- 回饋內容檢查：連結數量、異常字元與重複內容把關，內文一律視為不可信輸入、只以文字呈現。
- 伺服器輸入驗證補強（編號型別與範圍、版本格式等），錯誤訊息不洩漏內部細節；擁有者寫入把關維持不變。

**English** — Security hardening

- Feedback anti-abuse upgraded to layered rate limiting: per-source throttling, a global cap, and same-content deduplication counted separately, replacing the old global 20-second lock so normal submissions aren't affected by other people; sources are stored only as hashes, never raw identifiers.
- Feedback content checks: link count, abnormal characters, and duplicate content are gated, and message text is always treated as untrusted input rendered as plain text only.
- Stronger server input validation (ID types and ranges, version format, and more), error messages that don't leak internal details, and owner write gating unchanged.

## v1.9.2（2026-12-19）

**繁體中文** — 對比與小字改善

- 淺色模式次要文字加深一階（日期行、說明文字、字體預覽句等），綠色文字改用加深的文字用綠、圖示保留原品牌綠；導覽未選灰加深，字級 10→11px，進度百分比 11→12px 並專用更深一階的次要色。不加任何色塊底，定版排版不變。
- 書架小書封百分比逐書自動補足對比：淺色依書色往黑加深、深色混白至少 35% 再自動補足，任何書色都達 WCAG AA（4.5:1）。
- 紅色文字（刪除、錯誤訊息、未讀標示）加深一階；實心按鈕與徽章底同步加深，白字更清楚。深色模式本來合格的次要文字與導覽顏色不動。
- 閱讀頁首日期行與「今天讀哪一本？」間距加一點，右邊考試倒數跟著維持垂直置中。

**English** — Contrast and small-text improvements

- Secondary text in Light mode deepened a step (date lines, notes, font preview sentences, and more), green text switched to a deeper text green while icons keep the brand green; unselected tab gray deepened and grew from 10 to 11px, and progress percentages grew from 11 to 12px in a dedicated deeper secondary color.
- Percentages on bookshelf mini covers now auto-correct contrast per book: darkened toward black by book color in Light mode, mixed with at least 35% white then auto-corrected in Dark mode, reaching WCAG AA (4.5:1) for any book color.
- Red text (delete, error messages, unread markers) deepened a step; solid buttons and badge backgrounds deepened in sync so white text reads more clearly. Secondary text and tab colors that already passed in Dark mode are untouched.
- A little more space between the Reading header date line and “What to read today?”, with the exam countdown on the right staying vertically centered.

## v1.9.1（2026-12-19）

**繁體中文** — 配速提示精簡

- 最近一場考試卡拿掉「綁定一本書即可顯示配速」提示：未綁定書本時不顯示配速行、也不留空白。
- 考試編輯的「複習緩衝」欄位改為有綁定書籍才顯示：選了書平順展開、取消綁定收合；已選的緩衝天數保留，重新綁定時還在。

**English** — Trimmed pace hints

- The next-exam card dropped the “Link a book to see your pace” prompt: with no book linked, there's no pace line and no blank space.
- The Review buffer field in exam editing now appears only when a book is linked: it expands smoothly when you pick a book and collapses when you unlink; the chosen buffer days are kept and still there when you relink.

## v1.9.0（2026-12-19）

**繁體中文** — 效能、閱讀趨勢與配速提示（P1）

- 翻頁、點選書本與修改設定不再每次全量重抓資料，改以伺服器回傳值即時更新畫面；其他裝置仍即時同步，操作失敗會回滾並重新對帳。
- 每日頁數紀錄改為「書＋日期」彙總：既有逐筆紀錄合併為每天一列（淨頁數、今日已讀與總進度不變），遷移前逐筆紀錄保留備份供回滾。
- 閱讀首頁圖塊下方新增「本週閱讀」：連續閱讀天數與近 7／14 天每日頁數長條，可切換天數。
- 考試配速提示：依剩餘頁數與考試天數算出「每天至少讀幾頁」，顯示在最近一場考試卡與單本書閱讀頁；考試編輯可選複習緩衝 0／3／7 天（預設 0），未綁定書本的考試會提示綁定後顯示配速，今日已讀達標也會標示。

**English** — Performance, reading trends, and pace hints (P1)

- Turning pages, selecting a book, and changing settings no longer refetch all data every time; the screen updates instantly from the server's return values.
- Daily page history is now aggregated by book + date: existing per-entry records merged into one row per day (net pages, pages read today, and total progress unchanged), with the pre-migration entries kept as a backup for rollback.
- A This Week card joined the Reading home below the tiles: reading streak plus daily page bars for the last 7 or 14 days, switchable.
- Exam pace hints: remaining pages and days until the exam become a “read at least N pages a day” figure on the next-exam card and the single-book Reading page; exam editing offers a 0/3/7-day review buffer (default 0), exams without a linked book prompt you to link one to see the pace, and hitting today's target is marked.

## v1.8.1（2026-12-19）

**繁體中文** — 傾斜感應說明改為四行

- 設定頁「傾斜感應」說明改為四行：狀態兩行，感應資料只在本機即時使用、桌面小工具無法感應傾斜的說明各獨立一行；開啟與關閉狀態同格式。

**English** — Tilt-sensing note in four lines

- The Tilt sensing note in Settings became four lines: status across two lines, then one line each for sensor data staying on-device in real time and home-screen widgets being unable to sense tilt; on and off states share the format.

## v1.8.0（2026-12-18）

**繁體中文** — 多語言在地化

- 設定頁新增「語言」選項，支援繁體中文、简体中文、English (US)、English (UK)、日本語、한국어，選擇會保存、重開保留；唯讀模式下只套用當次瀏覽。
- 全 App 介面在地化：五分頁、閱讀／書架／專注／考試／設定、表單、通知、空狀態、意見回饋與收件匣、唯讀提示與錯誤訊息；書名、單元名與考試名等你輸入的內容不翻譯。
- 翻譯採在地化用語（簡中大陸用語、美式／英式拼寫與日期格式、日文單元與韓文個人資料處理方針等慣用說法），日期、星期、天數與頁數依語言格式與複數規則呈現；中文頁數格式統一全形斜線（第 N／總頁數頁）。

**English** — Multilingual localization

- Settings gained a Language option — Traditional Chinese, Simplified Chinese, English (US), English (UK), Japanese, and Korean — saved across reopening; in read-only mode it applies to the current visit only.
- The whole app interface is localized: the five tabs, Reading / Bookshelf / Focus / Exams / Settings, forms, notifications, empty states, feedback and its inbox, read-only notices, and error messages; content you enter, such as book, unit, and exam names, is not translated.
- Translation uses localized wording (mainland terms for Simplified Chinese, US/UK spelling and date formats, Japanese 単元 and Korean 개인정보 처리방침 conventions), with dates, weekdays, day counts, and page counts following each language's formats and plural rules; Chinese page counts use the full-width slash throughout (current page / total pages).

## v1.7.4（2026-12-18）

**繁體中文** — 資料索引與刪除策略

- 資料表加上索引：單元（書＋編號唯一、書＋起始頁）、頁數紀錄（書＋日期）、考試（日期、書）、專注紀錄（日期、書）、意見回饋（時間、未讀）。
- 刪除策略固定：刪書時單元與頁數紀錄連帶刪除，考試與專注歷史保留、只取消書本連結；寫入前伺服器先驗證書本與目標存在，不再產生孤兒資料。

**English** — Data indexes and deletion policy

- Tables gained indexes: units (book + number unique, book + start page), page history (book + date), exams (date, book), focus sessions (date, book), and feedback (time, unread).
- Deletion policy fixed: deleting a book cascades to its units and page history, while exam and focus history are kept with only the book link cleared; the server validates that the book and target exist before writing, so no orphan data is created.

## v1.7.3（2026-12-18）

**繁體中文** — 總頁數以單元推導為準

- 總頁數改以單元最大結束頁推導為單一真相，書本欄位降為伺服器自動維護的快取；已有單元的書不能再直接改總頁數，要改請調整單元結束頁。沒有單元的書仍可手填總頁數。
- 既有資料遷移：總頁數快取修正為單元推導值，顯示頁數不變。

**English** — Total pages derived from units

- Total pages are now derived from the largest unit end page as the single source of truth, with the book field demoted to a server-maintained cache; a book with units can no longer have its total edited directly — adjust a unit's end page instead.
- Existing data migration: total-page cache corrected to the unit-derived value; books, units, page history, exams, and settings are fully preserved.

## v1.7.2（2026-12-18）

**繁體中文** — 伺服器驗證補齊

- 伺服器新增驗證：引用的書本與更新／刪除目標必須存在；同一本書單元編號不得重複、頁面區間不得重疊（允許間隙）；封面顏色須為合法色碼；日期須為真實日期。
- 驗證失敗時顯示明確中文訊息（指出哪個單元、重疊範圍與修正方向），表單輸入保留不清空，方便直接修正再送出。

**English** — Server validation completed

- New server validation: referenced books and update/delete targets must exist; unit numbers within a book must not repeat and page ranges must not overlap (gaps allowed); cover colors must be valid color codes; dates must be real dates.
- Validation failures show a clear message (which unit, the overlapping range, and how to fix it) and form input is kept, not cleared, so you can correct and resubmit directly.

## v1.7.1（2026-12-18）

**繁體中文** — 擁有者寫入把關（唯讀模式）

- Space 版定位為開發者自用：書本、單元、考試、設定、閱讀進度與專注紀錄只有開發者本人能修改，伺服器逐一檢查身分；訪客開啟時自動進入唯讀模式，編輯入口隱藏、顯示唯讀提示。
- 意見回饋送出不受影響，訪客仍可送出；回饋收件匣維持只有開發者本人能開啟。唯讀模式下字體、外觀與傾斜感應調整只套用在當次瀏覽。

**English** — Owner write gating (read-only mode)

- The Space version is for the developer's own use: only the developer can change books, units, exams, settings, reading progress, and focus sessions, with the server checking identity on each write; visitors opening it enter read-only mode automatically, with edit entries hidden and a read-only notice shown.
- Sending feedback is unaffected — visitors can still send it — and the feedback inbox remains developer-only. In read-only mode, font, appearance, and tilt changes apply to the current visit only.

## v1.7.0（2026-12-18）

**繁體中文** — 意見回饋上線

- 設定頁「關於」新增「意見回饋」：在 App 內選類別（功能建議／問題回報／其他）、寫下意見（最多 1000 字），聯絡 Email 選填；送出時自動附上 App 版本與送出時間，內容只提供給開發者、不會公開。
- 新增「回饋收件匣」（只有開發者本人能開啟）：在設定頁查看所有回饋（新到舊、未讀標記），點開標已讀，也可標回未讀或刪除單筆；關於區塊會顯示未讀數量。
- 隱私權政策補上意見回饋資料的收集、使用與刪除說明。

**English** — Feedback launched

- Settings → About gained Feedback: pick a category in the app (feature request / bug report / other) and write your message (up to 1,000 characters), with an optional contact email; the app version and send time are attached automatically, and the content goes only to the developer, never public.
- New Feedback Inbox (developer only): view all feedback in Settings (newest first, unread marked), open to mark read, mark back to unread, or delete individual items; the About section shows the unread count.
- The Privacy Policy now covers how feedback data is collected, used, and deleted.

## v1.6.2（2026-12-18）

**繁體中文** — 字體預覽示範句調整

- 設定頁字體選擇的預覽示範句改為「今天讀哪一本？第 2／5 頁」，所有字體選項同步更新。

**English** — Font preview sentence

- The font preview sentence in Settings changed to “What to read today? Page 2 of 5”, updated across all font options.

## v1.6.1（2026-12-18）

**繁體中文** — 傾斜感應說明與工作日誌排版

- 設定頁「傾斜感應」說明改為三行：狀態兩行，感應資料只在本機即時使用、桌面小工具無法感應傾斜的說明獨立一行；開啟與關閉狀態同格式。
- 工作日誌每版日期移到版本號正下方一行，主題與條列在其後。
- 閱讀頁頁首考試倒數加上最近一場考試名稱（例如「學測 35 天後」），名稱過長時截斷；日期後的分隔點移除。

**English** — Tilt note and What's New layout

- The Tilt sensing note in Settings became three lines: status across two lines, with the note that sensor data is used on-device in real time and widgets can't sense tilt on its own line; on and off states share the format.
- In What's New, each version's date moved to its own line directly under the version number, with the title and entries after it.
- The exam countdown in the Reading header now includes the nearest exam's name (for example, “GSAT in 35 days”), truncating long names; the separator dot after the date was removed.

## v1.6.0（2026-12-18）

**繁體中文** — 工作日誌加入版本號

- 工作日誌每批更新除了日期，再標版本號，區分內容上線的時間點；過去的更新依實際上線順序回溯編號（v1.0.0～v1.5.0）。

**English** — Version numbers in What's New

- Each What's New batch now carries a version number alongside its date, marking when the content shipped; past updates were numbered retroactively in actual release order (v1.0.0–v1.5.0).

## v1.5.0（2026-12-18）

**繁體中文** — 液體真實物理、工作日誌上線

- 傾斜感應液體改為真實物理：水面傾角與手機實際傾斜接近 1:1、不再放大，平放不會翻到上方，接近橫放／倒置才貼側邊／上方；水面滯後跟隨、波浪約 1 秒平穩。
- 設定頁「關於」新增工作日誌。

**English** — Realistic liquid physics; What's New launched

- Tilt-sensing liquid switched to realistic physics: the surface angle matches the phone's actual tilt about 1:1 with no amplification, lying flat doesn't flip it to the top, and only near-sideways or inverted does it hug a side wall or the top; the surface lags as it follows and waves settle in about a second.
- Settings → About gained What's New.

## v1.4.0（2026-12-18）

**繁體中文** — 液體在整個圖塊框框內流動

- 書中液體不再只待在底部：整個圖塊框框都是容器，水量守恆（水量就是閱讀 %），傾斜時整片水往低處湧、另一邊水位下降，晃動時波浪在框裡來回流動。

**English** — Liquid flows through the whole tile

- The liquid in a book no longer stays at the bottom: the whole tile frame is the container and volume is conserved (the water level is your reading percentage), so tilting sends the water surging to the low side while the other side drops, and shaking sends waves flowing back and forth inside the frame.

## v1.3.0（2026-12-18）

**繁體中文** — 傾斜感應

- 新增傾斜感應：傾斜手機時書中液體往低處流，閱讀頁圖塊與書架小封面同步；設定頁可開關，iOS 需授權動作感應。
- 專注頁短休息／長休息不再顯示輪次字樣。

**English** — Tilt sensing

- New tilt sensing: tilt your phone and the liquid in your books flows to the low side, in sync across Reading tiles and bookshelf mini covers; toggle it in Settings, with iOS motion permission required.
- Short and long breaks on the Focus tab no longer show round wording.

## v1.2.0（2026-12-18）

**繁體中文** — 隱私權政策與介面細節調整

- 隱私權政策加入設定頁「關於」，可在 App 內直接閱讀全文。
- 上一頁／下一頁圖塊顏色統一，記錄進度與單元清單配色／樣式互換對齊；底部通知離場改為往下滑出＋淡出。
- 專注頁文字調整為「紀錄讀書時間」。

**English** — Privacy Policy and interface details

- The Privacy Policy joined Settings → About, readable in full inside the app.
- Previous/Next tile colors unified, Log Progress and Units swapped colors/styles to align, and bottom notifications now exit by sliding down and fading out.
- Focus tab wording changed to “Record study time”.

## v1.1.0（2026-12-18）

**繁體中文** — iOS 風格重新設計

- iOS 風格重新設計：閱讀／書架／專注／考試／設定五分頁、明亮配色、淺色／深色外觀。
- 設定頁新增字體選擇（思源黑體、思源宋體、霞鶩文楷、粉圓、芫荽、霞鶩標題黑等開源繁體中文字體）。
- 書本圖塊液體填充：水量就是閱讀 %，長按拖曳排序、拖到垃圾桶移除，拖曳時液體跟著晃動。

**English** — iOS-style redesign

- iOS-style redesign: Reading / Bookshelf / Focus / Exams / Settings tabs, bright colors, and Light/Dark appearance.
- Settings gained font selection (open-source Traditional Chinese fonts including Noto Sans TC, Noto Serif TC, LXGW WenKai TC, Huninn, Iansui, and LXGW Marker Gothic).
- Liquid fill in book tiles: the water level is your reading percentage, long-press drag to reorder or drag to the trash to remove, with the liquid sloshing as you drag.

## v1.0.0（2026-12-17）

**繁體中文** — 初版建立

- 建立「讀書進度記錄」：書本與單元（編號、名稱、起始／結束頁數）管理，以頁數記錄閱讀進度與今日已讀頁數。
- 考試倒數、番茄鐘專注計時與讀書時間紀錄。
- 專注頁串流讀書音樂（YouTube 公開直播）。

**English** — First version

- Created Reading Progress: books and units (number, name, start/end pages) with page-based reading progress and pages read today.
- Exam countdowns, a Pomodoro focus timer, and study-time records.
- Streaming study music on the Focus tab (public YouTube livestreams).
