const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const support = require("../functions/_shared/support-api.mjs");

(async () => {
  const routePath = path.join(__dirname, "../functions/api/support/admin/tickets/[ticketId].js");
  const source = fs.readFileSync(routePath, "utf8")
    .replace(/^import .*;\\s*$/gm, "")
    .replace(/\\bexport\\s+(?=(?:async\\s+)?function\\b)/g, "")
    + "\\nreturn onRequestPatch;";
  const handler = new Function(
    "fail", "getDatabase", "isSameOrigin", "isValidTicketId", "json", "readJson", "requireSession",
    source
  )(
    support.fail,
    support.getDatabase,
    support.isSameOrigin,
    support.isValidTicketId,
    support.json,
    support.readJson,
    async (_request, _env, role) => role === "admin"
      ? { ok: true, userId: "admin-user-1" }
      : { ok: false, response: support.fail("forbidden", "管理者権限が必要です。", 403) }
  );

  const ticketId = "f2f4e0f1-1234-4567-89ab-0123456789ab";
  let savedStatus = "awaiting_admin";
  let savedAdmin = "";
  let writes = 0;
  const db = {
    prepare(sql) {
      const statement = { sql, args: [] };
      statement.bind = (...args) => { statement.args = args; return statement; };
      statement.first = async () => {
        if (sql.includes("SELECT id FROM support_tickets")) return { id: ticketId };
        if (sql.includes("SELECT status, updated_at")) return { status: savedStatus, updatedAt: 123456 };
        return null;
      };
      statement.run = async () => {
        writes++;
        savedStatus = statement.args[0];
        savedAdmin = statement.args[1];
        // Deliberately omit meta.changes: verify persistence from the database row, not driver metadata.
        return {};
      };
      return statement;
    }
  };

  const request = (status, origin = "https://site.example") => new Request(
    "https://site.example/api/support/admin/tickets/" + ticketId,
    {
      method: "PATCH",
      headers: { Origin: origin, "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    }
  );

  const updated = await handler({
    request: request("awaiting_ai"),
    env: { SUPPORT_DB: db },
    params: { ticketId }
  });
  assert.equal(updated.status, 200);
  assert.deepEqual(await updated.json(), { updated: true, status: "awaiting_ai", updatedAt: 123456 });
  assert.equal(savedStatus, "awaiting_ai");
  assert.equal(savedAdmin, "admin-user-1");
  assert.equal(writes, 1);

  const invalidStatus = await handler({
    request: request("not-a-status"),
    env: { SUPPORT_DB: db },
    params: { ticketId }
  });
  assert.equal(invalidStatus.status, 400);
  assert.equal(writes, 1);

  const rejectedOrigin = await handler({
    request: request("answered", "https://attacker.example"),
    env: { SUPPORT_DB: db },
    params: { ticketId }
  });
  assert.equal(rejectedOrigin.status, 403);
  assert.equal(writes, 1);

  const missingTicketDb = {
    prepare() {
      return { bind() { return this; }, first: async () => null };
    }
  };
  const missingTicket = await handler({
    request: request("resolved"),
    env: { SUPPORT_DB: missingTicketDb },
    params: { ticketId }
  });
  assert.equal(missingTicket.status, 404);

  const notPersistingDb = {
    prepare(sql) {
      const statement = { sql, args: [] };
      statement.bind = (...args) => { statement.args = args; return statement; };
      statement.first = async () => {
        if (sql.includes("SELECT id FROM support_tickets")) return { id: ticketId };
        if (sql.includes("SELECT status, updated_at")) return { status: "awaiting_admin", updatedAt: 123456 };
        return null;
      };
      statement.run = async () => ({});
      return statement;
    }
  };
  const originalError = console.error;
  console.error = () => {};
  let verificationFailure;
  try {
    verificationFailure = await handler({
      request: request("awaiting_ai"),
      env: { SUPPORT_DB: notPersistingDb },
      params: { ticketId }
    });
  } finally {
    console.error = originalError;
  }
  assert.equal(verificationFailure.status, 503);
  assert.equal((await verificationFailure.json()).error.code, "status_update_not_persisted");

  const adminPage = fs.readFileSync(path.join(__dirname, "../support/admin/index.html"), "utf8");
  assert.equal(adminPage.includes("更新中…"), true);
  assert.equal(adminPage.includes("対応状況を「'), true);
  assert.equal(adminPage.includes("$('filter').value='all';"), true);

  console.log("Support admin status update regression: PASS");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
