-- Support inbox storage for Cloudflare D1.
-- Apply this migration to the D1 database bound as SUPPORT_DB.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS support_tickets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('不具合報告', '改善要望', '質問', 'その他')),
  detail_category TEXT NOT NULL DEFAULT 'その他',
  subject TEXT NOT NULL CHECK (length(subject) BETWEEN 1 AND 80),
  status TEXT NOT NULL DEFAULT 'awaiting_ai'
    CHECK (status IN ('awaiting_ai', 'awaiting_admin', 'answered', 'resolved')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  user_unread INTEGER NOT NULL DEFAULT 0 CHECK (user_unread IN (0, 1)),
  admin_unread INTEGER NOT NULL DEFAULT 1 CHECK (admin_unread IN (0, 1)),
  assigned_admin_id TEXT
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_user_updated
  ON support_tickets(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status_updated
  ON support_tickets(status, updated_at DESC);

CREATE TABLE IF NOT EXISTS support_messages (
  id TEXT PRIMARY KEY,
  ticket_id TEXT NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  author_type TEXT NOT NULL CHECK (author_type IN ('user', 'assistant', 'admin')),
  author_id TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '' CHECK (length(body) <= 2000),
  attachment_data_url TEXT,
  created_at INTEGER NOT NULL,
  CHECK (length(body) > 0 OR attachment_data_url IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_support_messages_ticket_created
  ON support_messages(ticket_id, created_at ASC);

CREATE TABLE IF NOT EXISTS support_rate_limits (
  scope_key TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  request_count INTEGER NOT NULL CHECK (request_count >= 0)
);
