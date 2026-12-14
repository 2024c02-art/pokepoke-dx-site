const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const migration1 = fs.readFileSync(path.join(root, "migrations/0001_support.sql"), "utf8");
const migration2 = fs.readFileSync(path.join(root, "migrations/0002_support_auth.sql"), "utf8");

const python = "import sqlite3\nimport sys\n\nmigration_support = sys.argv[1]\nmigration_auth = sys.argv[2]\ndb = sqlite3.connect(':memory:')\ndb.execute('PRAGMA foreign_keys = ON')\ndb.executescript(migration_support)\ndb.executescript(migration_auth)\n\ntables = {row[0] for row in db.execute(\"SELECT name FROM sqlite_master WHERE type = 'table'\").fetchall()}\nexpected_tables = {'support_tickets', 'support_messages', 'support_rate_limits', 'support_auth_users', 'support_auth_sessions'}\nassert expected_tables.issubset(tables), (expected_tables - tables)\nindexes = {row[0] for row in db.execute(\"SELECT name FROM sqlite_master WHERE type = 'index'\").fetchall()}\nassert 'idx_support_auth_single_active_admin' in indexes\n\ndef add_user(user_id, username, role='user', disabled_at=None):\n    db.execute(\n        'INSERT INTO support_auth_users '\n        '(id, username, username_normalized, password_salt, password_hash, password_iterations, role, created_at, updated_at, disabled_at) '\n        'VALUES (?, ?, ?, \\'salt\\', \\'hash\\', 600000, ?, 1, 1, ?)',\n        (user_id, username, username, role, disabled_at)\n    )\n\nadd_user('user-1', 'support_user')\nadd_user('admin-1', 'support_admin_1', 'admin')\ntry:\n    add_user('admin-2', 'support_admin_2', 'admin')\n    raise AssertionError('a second active admin was accepted')\nexcept sqlite3.IntegrityError:\n    pass\ndb.execute(\"UPDATE support_auth_users SET disabled_at = 2 WHERE id = 'admin-1'\")\nadd_user('admin-2', 'support_admin_2', 'admin')\ntry:\n    add_user('user-duplicate', 'support_user')\n    raise AssertionError('duplicate normalized username was accepted')\nexcept sqlite3.IntegrityError:\n    pass\n\ndb.execute(\n    'INSERT INTO support_tickets (id, user_id, category, detail_category, subject, status, created_at, updated_at) '\n    \"VALUES ('ticket-1', 'user-1', '質問', 'その他', 'Migration check', 'awaiting_admin', 1, 1)\"\n)\ndb.execute(\n    'INSERT INTO support_messages (id, ticket_id, author_type, author_id, body, created_at) '\n    \"VALUES ('message-1', 'ticket-1', 'user', 'user-1', 'hello', 1)\"\n)\ntry:\n    db.execute(\n        'INSERT INTO support_messages (id, ticket_id, author_type, author_id, body, created_at) '\n        \"VALUES ('message-orphan', 'missing-ticket', 'user', 'user-1', 'hello', 1)\"\n    )\n    raise AssertionError('orphan support message was accepted')\nexcept sqlite3.IntegrityError:\n    pass\ntry:\n    db.execute(\n        'INSERT INTO support_tickets (id, user_id, category, detail_category, subject, status, created_at, updated_at) '\n        \"VALUES ('ticket-invalid', 'user-1', '質問', 'その他', 'Invalid', 'not-a-status', 1, 1)\"\n    )\n    raise AssertionError('invalid ticket status was accepted')\nexcept sqlite3.IntegrityError:\n    pass\n\ncolumns = {table: {row[1] for row in db.execute('PRAGMA table_info(' + table + ')')} for table in expected_tables}\nassert {'password_salt', 'password_hash', 'password_iterations', 'role', 'disabled_at'}.issubset(columns['support_auth_users'])\nassert {'token_hash', 'expires_at', 'revoked_at'}.issubset(columns['support_auth_sessions'])\nassert {'attachment_data_url', 'author_type'}.issubset(columns['support_messages'])\ndb.close()\nprint('support database migration regression: PASS')";
const result = spawnSync("python3", ["-c", python, migration1, migration2], {
  encoding: "utf8",
  maxBuffer: 1024 * 1024
});

if (result.error) throw result.error;
if (result.status !== 0) {
  process.stderr.write(result.stderr || result.stdout || "SQLite migration validation failed.\n");
  process.exit(result.status || 1);
}
process.stdout.write(result.stdout);
