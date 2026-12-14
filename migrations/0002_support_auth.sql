-- Server-side support identities and revocable sessions.
-- Existing localStorage game profiles are deliberately not imported as trusted identities.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS support_auth_users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  username_normalized TEXT NOT NULL UNIQUE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_iterations INTEGER NOT NULL CHECK (password_iterations BETWEEN 100000 AND 1000000),
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  last_login_at INTEGER,
  disabled_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_support_auth_users_role
  ON support_auth_users(role, disabled_at);

CREATE TABLE IF NOT EXISTS support_auth_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES support_auth_users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  revoked_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_support_auth_sessions_user
  ON support_auth_sessions(user_id, expires_at DESC);

CREATE INDEX IF NOT EXISTS idx_support_auth_sessions_expiry
  ON support_auth_sessions(expires_at, revoked_at);

CREATE UNIQUE INDEX IF NOT EXISTS idx_support_auth_single_active_admin
  ON support_auth_users(role) WHERE role = 'admin' AND disabled_at IS NULL;
