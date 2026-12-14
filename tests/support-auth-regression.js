const assert = require("node:assert/strict");
const { webcrypto } = require("node:crypto");
globalThis.crypto = globalThis.crypto || webcrypto;
globalThis.atob = globalThis.atob || (value => Buffer.from(value, "base64").toString("binary"));
globalThis.btoa = globalThis.btoa || (value => Buffer.from(value, "binary").toString("base64"));

(async () => {
  const auth = await import("../functions/_shared/support-auth.mjs");
  const support = await import("../functions/_shared/support-api.mjs");
  const secret = "support-auth-test-secret-32-bytes-minimum";
  const env = { SUPPORT_SESSION_SECRET: secret };

  assert.equal(auth.isSupportAuthConfigured(env), true);
  assert.equal(auth.isSupportAuthConfigured({ SUPPORT_SESSION_SECRET: "short" }), false);
  assert.equal(auth.normalizeSupportUsername("  Test_User  "), "test_user");
  assert.equal(auth.normalizeSupportUsername("ab"), "");
  assert.equal(auth.normalizeSupportUsername("invalid name"), "");
  assert.equal(auth.validateSupportPassword("123456789012"), true);
  assert.equal(auth.validateSupportPassword("short"), false);
  assert.equal(auth.validateSupportPassword("x".repeat(129)), false);

  const password = "correct horse battery staple";
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordHash = await auth.hashSupportPassword(password, salt, 100000);
  const toBase64Url = bytes => Buffer.from(bytes).toString("base64url");
  const passwordRecord = {
    password_salt: toBase64Url(salt),
    password_hash: toBase64Url(passwordHash),
    password_iterations: 100000
  };
  assert.equal(await auth.verifySupportPassword(password, passwordRecord), true);
  assert.equal(await auth.verifySupportPassword("wrong password", passwordRecord), false);
  assert.equal(await auth.verifySupportPassword(password, {
    ...passwordRecord,
    password_salt: "not valid base64!"
  }), false);

  const generatedPasswordRecord = await auth.createSupportPasswordRecord(password);
  assert.equal(generatedPasswordRecord.iterations, 100000);
  assert.match(generatedPasswordRecord.salt, /^[A-Za-z0-9_-]+$/);
  assert.match(generatedPasswordRecord.hash, /^[A-Za-z0-9_-]+$/);

  const setupSecret = "temporary-bootstrap-secret-which-is-at-least-32-bytes";
  assert.equal(await auth.validateAdminBootstrapSecret(setupSecret, { SUPPORT_ADMIN_BOOTSTRAP_SECRET: setupSecret }), true);
  assert.equal(await auth.validateAdminBootstrapSecret("wrong", { SUPPORT_ADMIN_BOOTSTRAP_SECRET: setupSecret }), false);
  assert.equal(await auth.validateAdminBootstrapSecret(setupSecret, {}), false);

  const request = new Request("https://site.example/api/support/auth/session", {
    headers: { Cookie: "other=value; pdx_support_session=opaque-session-token; theme=dark" }
  });
  assert.equal(auth.readSessionCookie(request), "opaque-session-token");
  assert.equal(auth.readSessionCookie(new Request("https://site.example/")), "");

  const user = { id: "server-user-123", username: "trainer_dx", role: "user" };
  const statements = [];
  const db = {
    prepare(sql) {
      const statement = { sql, args: [] };
      statement.bind = (...args) => { statement.args = args; return statement; };
      statement.run = async () => { statements.push(statement); return { meta: { changes: 1 } }; };
      statement.first = async () => {
        if (sql.includes("SELECT u.id, u.username, u.role")) {
          return { ...user, session_id: "session-row-1" };
        }
        if (sql.includes("INSERT INTO support_rate_limits")) return { request_count: 1 };
        return null;
      };
      return statement;
    }
  };

  const response = await auth.issueSupportSessionResponse(db, env, user);
  assert.equal(response.status, 200);
  const cookie = response.headers.get("Set-Cookie");
  assert.match(cookie, /^pdx_support_session=[A-Za-z0-9_-]+;/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Max-Age=604800/);
  const payload = await response.json();
  assert.equal(payload.authenticated, true);
  assert.equal(payload.user.id, user.id);
  assert.equal(payload.user.role, "user");
  assert.ok(payload.expiresAt > Date.now());
  const verified = await support.verifySupportToken(payload.token, env, "user");
  assert.equal(verified.ok, true);
  assert.equal(verified.userId, user.id);
  assert.equal(verified.role, "user");
  assert.equal((payload.expiresAt - Date.now()) <= 15 * 60 * 1000, true);
  assert.equal(statements.some(row => row.sql.includes("INSERT INTO support_auth_sessions")), true);

  const found = await auth.findSupportCookieSession(db, request);
  assert.deepEqual(found, user);
  assert.equal(statements.some(row => row.sql.includes("UPDATE support_auth_sessions SET last_seen_at")), true);
  await auth.revokeSupportCookieSession(db, request);
  assert.equal(statements.some(row => row.sql.includes("SET revoked_at")), true);
  assert.match(auth.clearSupportSessionCookie(), /Max-Age=0/);

  let rateCount = 1;
  const limitDb = {
    prepare(sql) {
      const statement = { sql, args: [] };
      statement.bind = (...args) => { statement.args = args; return statement; };
      statement.first = async () => ({ request_count: rateCount });
      return statement;
    }
  };
  const loginRequest = new Request("https://site.example/api/support/auth/login", {
    method: "POST",
    headers: { "CF-Connecting-IP": "192.0.2.1", Origin: "https://site.example" }
  });
  assert.equal(await auth.checkSupportAuthRateLimit(limitDb, loginRequest, "login", "trainer_dx", 10, 900000), true);
  rateCount = 11;
  assert.equal(await auth.checkSupportAuthRateLimit(limitDb, loginRequest, "login", "trainer_dx", 10, 900000), false);

  assert.deepEqual(await auth.readAuthJson(new Request("https://site.example", {
    method: "POST", body: JSON.stringify({ username: "trainer_dx" })
  })), { username: "trainer_dx" });
  await assert.rejects(() => auth.readAuthJson(new Request("https://site.example", {
    method: "POST", body: "not json"
  })), /invalid_auth_payload/);

  const fs = require("node:fs");
  const path = require("node:path");
  const root = path.resolve(__dirname, "..");
  const functionFiles = [
    "functions/_shared/support-auth.mjs",
    "functions/api/support/auth/register.js",
    "functions/api/support/auth/login.js",
    "functions/api/support/auth/session.js",
    "functions/api/support/auth/logout.js",
    "functions/api/support/auth/bootstrap-admin.js"
  ];
  for (const relativePath of functionFiles) {
    const fullPath = path.join(root, relativePath);
    const source = fs.readFileSync(fullPath, "utf8");
    const imports = [...source.matchAll(/from\s+["']([^"']+)["']/g)];
    for (const match of imports) {
      if (match[1].startsWith(".")) {
        const resolved = path.resolve(path.dirname(fullPath), match[1]);
        assert.equal(fs.existsSync(resolved), true, relativePath + " import missing: " + match[1]);
      }
    }
    const parseable = source
      .replace(/^import[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "")
      .replace(/^export\s+\{[^}]+\};?\s*$/gm, "")
      .replace(/\bexport\s+(?=(?:async\s+)?(?:function|const|let|class)\b)/g, "");
    assert.doesNotThrow(() => new Function(parseable), relativePath + " syntax");
  }

  const authScript = fs.readFileSync(path.join(root, "assets/support-auth.js"), "utf8");
  assert.equal(authScript.includes("localStorage"), false);
  assert.equal(authScript.includes("credentials: 'same-origin'"), true);
  const migration = fs.readFileSync(path.join(root, "migrations/0002_support_auth.sql"), "utf8");
  for (const table of ["support_auth_users", "support_auth_sessions"]) {
    assert.equal(migration.includes("CREATE TABLE IF NOT EXISTS " + table), true);
  }
  assert.equal(migration.includes("idx_support_auth_single_active_admin"), true);

  const supportPage = fs.readFileSync(path.join(root, "support/index.html"), "utf8");
  const adminPage = fs.readFileSync(path.join(root, "support/admin/index.html"), "utf8");
  assert.equal(supportPage.includes('../assets/support-auth.js'), true);
  assert.equal(supportPage.includes('id="support-auth-panel"'), true);
  assert.equal(supportPage.includes('id="support-new-ticket"'), true);
  assert.equal(supportPage.includes("$('support-new-ticket').addEventListener"), true);\n  assert.match(supportPage, /\\.hidden\\s*\\{\\s*display:\\s*none\\s*!important/);\n  assert.match(supportPage, /\\.form-view\\.flex,\\.detail\\.flex\\s*\\{\\s*display:\\s*flex/);\n  assert.match(supportPage, /function newTicket\\(\\)\\s*\\{\\s*selectedId = '';\\s*\\$\\('support-new-ticket'\\)\\.style\\.display = 'flex'/);
  assert.equal(adminPage.includes('../../assets/support-auth.js'), true);
  assert.equal(adminPage.includes('id="admin-bootstrap-form"'), true);
  assert.equal(adminPage.includes("session.user?.role !== 'admin'"), true);

  const sessionSource = fs.readFileSync(path.join(root, "functions/api/support/auth/session.js"), "utf8")
    .replace(/^import .*;\s*$/gm, "")
    .replace("export async function onRequestGet", "async function onRequestGet") + "\nreturn onRequestGet;";
  const runSessionGet = new Function(
    "getDatabase", "authFail", "authJson", "clearSupportSessionCookie",
    "findSupportCookieSession", "issueSupportAccessToken", "readSessionCookie",
    sessionSource
  )(
    support.getDatabase, auth.authFail, auth.authJson, auth.clearSupportSessionCookie,
    auth.findSupportCookieSession, auth.issueSupportAccessToken, auth.readSessionCookie
  );
  const missingTableDb = {
    prepare() {
      return { first: async () => { throw new Error("no such table: support_auth_users"); } };
    }
  };
  const setupFailure = await runSessionGet({
    request: new Request("https://site.example/api/support/auth/session"),
    env: { SUPPORT_DB: missingTableDb }
  });
  assert.equal(setupFailure.status, 503);
  assert.equal((await setupFailure.json()).error.code, "support_auth_error");

  const emptyAuthDb = {
    prepare() {
      return { first: async () => null };
    }
  };
  const anonymousSession = await runSessionGet({
    request: new Request("https://site.example/api/support/auth/session"),
    env: { SUPPORT_DB: emptyAuthDb, SUPPORT_AUTH_REGISTRATION_ENABLED: "true" }
  });
  assert.equal(anonymousSession.status, 200);
  assert.deepEqual(await anonymousSession.json(), {
    authenticated: false,
    registrationEnabled: true,
    adminBootstrapAvailable: false
  });

  // Exercise registration and first-admin handlers with a D1-shaped test double.
  const registerSource = fs.readFileSync(path.join(root, "functions/api/support/auth/register.js"), "utf8")
    .replace(/^import[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "")
    .replace(/\bexport\s+(?=(?:async\s+)?function\b)/g, "") + "\nreturn onRequestPost;";
  const runRegister = new Function(
    "getDatabase", "isSameOrigin", "authFail", "checkSupportAuthRateLimit",
    "createSupportPasswordRecord", "isSupportAuthConfigured", "issueSupportSessionResponse",
    "normalizeSupportUsername", "readAuthJson", "validateSupportPassword",
    registerSource
  )(
    support.getDatabase, support.isSameOrigin, auth.authFail, auth.checkSupportAuthRateLimit,
    async () => ({ salt: "test-salt", hash: "test-hash", iterations: 600000 }),
    auth.isSupportAuthConfigured,
    async (_db, _env, user) => new Response(JSON.stringify({ authenticated: true, user }), { status: 201 }),
    auth.normalizeSupportUsername, auth.readAuthJson, auth.validateSupportPassword
  );

  let existingUsername = false;
  const registrationWrites = [];
  const registrationDb = {
    prepare(sql) {
      const statement = { sql, args: [] };
      statement.bind = (...args) => { statement.args = args; return statement; };
      statement.first = async () => {
        if (sql.includes("INSERT INTO support_rate_limits")) return { request_count: 1 };
        if (sql.includes("SELECT id FROM support_auth_users WHERE username_normalized")) {
          return existingUsername ? { id: "existing-user" } : null;
        }
        return null;
      };
      statement.run = async () => {
        registrationWrites.push({ sql, args: statement.args });
        return { meta: { changes: 1 } };
      };
      return statement;
    }
  };
  const registrationEnv = {
    SUPPORT_DB: registrationDb,
    SUPPORT_SESSION_SECRET: secret,
    SUPPORT_AUTH_REGISTRATION_ENABLED: "true"
  };
  const registerRequest = body => new Request("https://site.example/api/support/auth/register", {
    method: "POST",
    headers: { Origin: "https://site.example", "CF-Connecting-IP": "192.0.2.10" },
    body: JSON.stringify(body)
  });
  const closedRegistration = await runRegister({
    request: registerRequest({ username: "new_user", password }),
    env: { ...registrationEnv, SUPPORT_AUTH_REGISTRATION_ENABLED: "false" }
  });
  assert.equal(closedRegistration.status, 403);
  const registered = await runRegister({
    request: registerRequest({ username: "new_user", password, role: "admin" }),
    env: registrationEnv
  });
  assert.equal(registered.status, 201);
  const registrationInsert = registrationWrites.find(write => write.sql.includes("INSERT INTO support_auth_users"));
  assert.ok(registrationInsert);
  assert.match(registrationInsert.sql, /VALUES \(\?, \?, \?, \?, \?, \?, 'user', \?, \?\)/);
  assert.equal(registrationInsert.args[1], "new_user");
  existingUsername = true;
  const duplicateRegistration = await runRegister({
    request: registerRequest({ username: "new_user", password }),
    env: registrationEnv
  });
  assert.equal(duplicateRegistration.status, 409);

  const bootstrapSource = fs.readFileSync(path.join(root, "functions/api/support/auth/bootstrap-admin.js"), "utf8")
    .replace(/^import[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "")
    .replace(/\bexport\s+(?=(?:async\s+)?function\b)/g, "") + "\nreturn onRequestPost;";
  const runBootstrapAdmin = new Function(
    "getDatabase", "isSameOrigin", "authFail", "checkSupportAuthRateLimit",
    "createSupportPasswordRecord", "isSupportAuthConfigured", "issueSupportSessionResponse",
    "normalizeSupportUsername", "readAuthJson", "validateAdminBootstrapSecret",
    "validateSupportPassword",
    bootstrapSource
  )(
    support.getDatabase, support.isSameOrigin, auth.authFail, auth.checkSupportAuthRateLimit,
    async () => ({ salt: "admin-test-salt", hash: "admin-test-hash", iterations: 600000 }),
    auth.isSupportAuthConfigured,
    async (_db, _env, user) => new Response(JSON.stringify({ authenticated: true, user }), { status: 201 }),
    auth.normalizeSupportUsername, auth.readAuthJson, auth.validateAdminBootstrapSecret,
    auth.validateSupportPassword
  );

  let activeAdmin = false;
  const adminWrites = [];
  const adminDb = {
    prepare(sql) {
      const statement = { sql, args: [] };
      statement.bind = (...args) => { statement.args = args; return statement; };
      statement.first = async () => {
        if (sql.includes("INSERT INTO support_rate_limits")) return { request_count: 1 };
        if (sql.includes("WHERE role = 'admin' AND disabled_at IS NULL")) {
          return activeAdmin ? { id: "existing-admin" } : null;
        }
        if (sql.includes("WHERE username_normalized = ?")) return null;
        return null;
      };
      statement.run = async () => {
        adminWrites.push({ sql, args: statement.args });
        if (sql.includes("INSERT INTO support_auth_users")) activeAdmin = true;
        return { meta: { changes: 1 } };
      };
      return statement;
    }
  };
  const bootstrapSecret = "temporary-bootstrap-secret-which-is-at-least-32-bytes";
  const adminEnv = {
    SUPPORT_DB: adminDb,
    SUPPORT_SESSION_SECRET: secret,
    SUPPORT_ADMIN_BOOTSTRAP_SECRET: bootstrapSecret
  };
  const bootstrapRequest = body => new Request("https://site.example/api/support/auth/bootstrap-admin", {
    method: "POST",
    headers: { Origin: "https://site.example", "CF-Connecting-IP": "192.0.2.11" },
    body: JSON.stringify(body)
  });
  const rejectedBootstrap = await runBootstrapAdmin({
    request: bootstrapRequest({ username: "first_admin", password, bootstrapSecret: "wrong" }),
    env: adminEnv
  });
  assert.equal(rejectedBootstrap.status, 403);
  assert.equal(activeAdmin, false);
  const bootstrapped = await runBootstrapAdmin({
    request: bootstrapRequest({ username: "first_admin", password, bootstrapSecret, role: "user" }),
    env: adminEnv
  });
  assert.equal(bootstrapped.status, 201);
  const adminInsert = adminWrites.find(write => write.sql.includes("INSERT INTO support_auth_users"));
  assert.ok(adminInsert);
  assert.match(adminInsert.sql, /VALUES \(\?, \?, \?, \?, \?, \?, 'admin', \?, \?\)/);
  const secondBootstrap = await runBootstrapAdmin({
    request: bootstrapRequest({ username: "second_admin", password, bootstrapSecret }),
    env: adminEnv
  });
  assert.equal(secondBootstrap.status, 409);


  // A failed first-admin database write must record only the failing stage, never credentials.
  const failingAdminDb = {
    prepare(sql) {
      const statement = { sql, args: [] };
      statement.bind = (...args) => { statement.args = args; return statement; };
      statement.first = async () => {
        if (sql.includes("INSERT INTO support_rate_limits")) return { request_count: 1 };
        return null;
      };
      statement.run = async () => {
        if (sql.includes("INSERT INTO support_auth_users")) throw new Error("simulated D1 write failure");
        return { meta: { changes: 1 } };
      };
      return statement;
    }
  };
  const diagnosticLogs = [];
  const originalConsoleError = console.error;
  console.error = (...args) => diagnosticLogs.push(args);
  let failedBootstrap;
  try {
    failedBootstrap = await runBootstrapAdmin({
      request: bootstrapRequest({ username: "diagnostic_admin", password, bootstrapSecret }),
      env: { ...adminEnv, SUPPORT_DB: failingAdminDb }
    });
  } finally {
    console.error = originalConsoleError;
  }
  assert.equal(failedBootstrap.status, 503);
  assert.equal(diagnosticLogs.length, 1);
  assert.equal(diagnosticLogs[0][0], "[support-admin-bootstrap] operation failed");
  assert.equal(diagnosticLogs[0][1].stage, "insert_admin");
  assert.equal(JSON.stringify(diagnosticLogs).includes(password), false);
  assert.equal(JSON.stringify(diagnosticLogs).includes(bootstrapSecret), false);
  assert.equal(JSON.stringify(diagnosticLogs).includes("diagnostic_admin"), false);

  console.log("support auth regression: PASS");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
