-- 讀咩 ReadMei 網頁版回饋表（Neon Postgres，方案 A v1.27.0）
-- API 首次請求會自動執行相同 idempotent SQL 建表；若想先手動建立
-- （例如資料庫角色不允許 DDL），在 Neon Console → SQL Editor 貼上執行即可。
-- 內容與 lib/feedback-core.js 的 SCHEMA_STATEMENTS 保持一致。

CREATE TABLE IF NOT EXISTS web_feedback (
  id BIGSERIAL PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('feature', 'bug', 'other')),
  content TEXT NOT NULL,
  contact TEXT NOT NULL DEFAULT '',
  app_version TEXT NOT NULL DEFAULT '',
  device JSONB NOT NULL DEFAULT '{}'::jsonb,
  source_hash TEXT NOT NULL DEFAULT '',
  content_hash TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'normal' CHECK (status IN ('normal', 'quarantined')),
  quarantine_reason TEXT NOT NULL DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_web_feedback_created
  ON web_feedback (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_web_feedback_status_created
  ON web_feedback (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_web_feedback_source_created
  ON web_feedback (source_hash, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_web_feedback_content_created
  ON web_feedback (content_hash, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_web_feedback_unread
  ON web_feedback (created_at DESC)
  WHERE status = 'normal' AND is_read = FALSE;
