# 雲端備份 Cloud Backup（v2.3.0）

## 繁體中文

雲端備份是選用功能（預設關閉），不用註冊帳號。開啟後系統自動
產生同步碼並立即備份；也可另設備份密碼（進階，10 分鐘內完成
設定），同步碼或密碼任一都能還原。

### 加密方式（白話）

備份像文件放進保險箱：資料在裝置上以 AES-256-GCM 加密後才
上傳，伺服器只保管鎖好的保險箱（密文），沒有鑰匙、打不開。
同步碼與密碼是兩把鑰匙，各自經 PBKDF2-HMAC-SHA256
（600,000 次，OWASP 指引）＋ HKDF 衍生包裹金鑰，包裹隨機主
金鑰；伺服器只存密文、IV、包裹後主金鑰與同步碼／密碼衍生的
雜湊（lookup／auth），不存同步碼原文、密碼或金鑰。同步碼
16 個易讀字元（約 79 位元熵）。同步碼遺失且忘記密碼時備份
無法還原，開發者也救不回來。

### 行為

- 改動自動上傳：停頓 4 秒合併；離線待上傳、連網補傳；狀態
  小字顯示已備份／待上傳／離線中／失敗重試。
- 每日上傳上限 50 次（防濫用安全閥，台北日期切日）。
- 衝突：雲端版本較新時跳提示選擇，不自動覆蓋；還原覆蓋前
  先下載救援匯出。
- 保留：最新一份＋最近 3 份歷史；1 年未更新自動刪除；
  設定關閉即立即刪除雲端備份。
- 單份密文上限 2 MiB。

### 伺服器

- `api/backup.js`：Vercel Function 入口（body 上限 3 MiB）。
- `lib/backup-core.js`：核心邏輯（限流、驗證、Neon 查詢），
  表 `cloud_backups`／`cloud_backup_versions`／
  `cloud_backup_attempts` 首次請求自動建表。
- 額度提醒：上傳後與 Vercel Cron 每日檢查 Neon 用量，達
  70%／90% 寫入回饋收件匣 `system:quota` 提醒（7 天去重）；
  設定 `QUOTA_ALERT_WEBHOOK_URL` 可另送 webhook。目前沒有
  現成寄信管道（無 SMTP），寄信提醒待接 webhook／郵件服務。

### 環境變數（Vercel 後台）

| 變數 | 用途 |
|---|---|
| `DATABASE_URL` | Neon 連線字串（與回饋 API 共用） |
| `FEEDBACK_HASH_SECRET` | IP HMAC 鹽，≥32 字元（共用） |
| `BACKUP_REQUIRE_TURNSTILE` | 選用，`1` 時開啟備份需 Turnstile |
| `TURNSTILE_SECRET_KEY` | 上項開啟時必填 |
| `BACKUP_QUOTA_BYTES` | 選用，額度上限，預設 512 MiB |
| `QUOTA_ALERT_WEBHOOK_URL` | 選用，額度提醒 webhook |
| `CRON_SECRET` | 選用，Cron 呼叫 quota-check 的密鑰 |

### 測試

- `share-src/tests/cloudBackup.test.ts`：加密往返、雙鑰匙、
  輸錯、竄改。
- `tests/backup-api.test.ts`：開啟／上傳／下載、衝突、每日
  上限、密碼模式、刪除、額度提醒（mock DB）。

---

## English

Cloud backup is optional (off by default) and needs no account.
Turning it on generates a sync code and uploads the first backup
right away; an optional backup password (advanced, set within
10 minutes) works as a second key — either can restore.

Backups are encrypted on-device with AES-256-GCM before upload;
the server stores ciphertext, IVs, the wrapped master key, and
hashes derived from the sync code/password (PBKDF2-HMAC-SHA256,
600,000 iterations, plus HKDF) — never the code, password, or
keys. Losing both the sync code and the password makes the
backup unrestorable.

Changes upload automatically (4-second debounce; queued offline,
sent on reconnect). Daily upload cap: 50 (abuse safety valve).
Conflicts prompt instead of overwriting. The cloud keeps the
latest backup plus 3 versions, deletes backups idle for 1 year,
and deletes immediately when turned off. Quota alerts at
70%/90% go to the feedback inbox (`system:quota`), with an
optional webhook; there is no email pipeline yet. See the
Chinese section for files, env vars, and tests.
