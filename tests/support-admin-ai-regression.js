const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const support = require("../functions/_shared/support-api.mjs");

(async () => {
  const ticketId = "f2f4e0f1-1234-4567-89ab-0123456789ab";
  const enabledEnv = {
    SUPPORT_AI_ENABLED: "true",
    SUPPORT_AI_FREE_TIER_ONLY: "true",
    AI: { run: async () => ({}) }
  };

  const supportAi = await import("../functions/_shared/support-ai.mjs");
  assert.equal(supportAi.isSupportAIEnabled(enabledEnv), true);
  assert.equal(supportAi.isSupportAIEnabled({ ...enabledEnv, SUPPORT_AI_FREE_TIER_ONLY: "false" }), false);

  const retryableFaq = supportAi.getSupportAIManualRunAvailability({
    ticket: { category: "質問", status: "awaiting_admin" },
    messages: [{ authorType: "user", body: "デッキは何枚ですか？", attachment: null }],
    env: enabledEnv
  });
  assert.equal(retryableFaq.allowed, true);
  assert.equal(retryableFaq.reason, "retry_available");

  const handoffImprovement = supportAi.getSupportAIManualRunAvailability({
    ticket: { category: "改善要望", status: "awaiting_admin" },
    messages: [{ authorType: "user", body: "機能を改善してほしいです。", attachment: null }],
    env: enabledEnv
  });
  assert.equal(handoffImprovement.allowed, false);
  assert.equal(handoffImprovement.reason, "human_review");

  const alreadyAnsweredFaq = supportAi.getSupportAIManualRunAvailability({
    ticket: { category: "質問", status: "answered" },
    messages: [{ authorType: "user", body: "デッキは何枚ですか？", attachment: null }],
    env: enabledEnv
  });
  assert.equal(alreadyAnsweredFaq.allowed, false);
  assert.equal(alreadyAnsweredFaq.reason, "already_answered");

  let modelCalls = 0;
  const aiDb = {
    prepare(sql) {
      const statement = { sql, args: [] };
      statement.bind = (...args) => { statement.args = args; return statement; };
      statement.first = async () => {
        if (sql.includes("SELECT id, category")) return {
          id: ticketId, category: "質問", detailCategory: "その他", subject: "デッキは何枚ですか"
        };
        if (sql.includes("INSERT INTO support_rate_limits")) return { request_count: 1 };
        return null;
      };
      statement.all = async () => ({
        results: [{ authorType: "user", body: "デッキは何枚ですか", attachment: null, createdAt: 1 }]
      });
      return statement;
    },
    batch: async statements => ({ statements: statements.length })
  };
  const actualAiResult = await supportAi.processSupportReply({
    db: aiDb,
    env: { ...enabledEnv, AI: { run: async () => {
      modelCalls++;
      return { response: { canAnswer: true, reply: "デッキは20枚です。", detailCategory: "その他" } };
    } } },
    ticketId,
    userId: "user-1"
  });
  assert.equal(modelCalls, 1);
  assert.equal(actualAiResult.answeredByAI, true);
  assert.equal(actualAiResult.reason, "answered");

  let handoffModelCalls = 0;
  const handoffDb = {
    ...aiDb,
    prepare(sql) {
      const statement = { sql, args: [] };
      statement.bind = (...args) => { statement.args = args; return statement; };
      statement.first = async () => sql.includes("SELECT id, category")
        ? { id: ticketId, category: "不具合報告", detailCategory: "対戦", subject: "対戦が止まる" }
        : null;
      statement.all = async () => ({
        results: [{ authorType: "user", body: "対戦中に不具合が起きました", attachment: null, createdAt: 1 }]
      });
      return statement;
    }
  };
  const handoffResult = await supportAi.processSupportReply({
    db: handoffDb,
    env: { ...enabledEnv, AI: { run: async () => { handoffModelCalls++; return {}; } } },
    ticketId,
    userId: "user-1"
  });
  assert.equal(handoffModelCalls, 0);
  assert.equal(handoffResult.answeredByAI, false);
  assert.equal(handoffResult.reason, "human_review");

  const statusPath = path.join(__dirname, "../functions/api/support/admin/ai-status.js");
  const statusSource = fs.readFileSync(statusPath, "utf8")
    .replace(/^import[\s\S]*?from .+;\s*/gm, "")
    .replace(/\bexport\s+(?=(?:async\s+)?function\b)/g, "")
    + "\nreturn onRequestGet;";
  const statusHandler = new Function(
    "fail", "getDatabase", "json", "requireSession", "isSupportAIEnabled", "SUPPORT_AI_DAILY_LIMIT",
    statusSource
  )(
    support.fail, support.getDatabase, support.json,
    async () => ({ ok: true, userId: "admin-1" }),
    env => env?.SUPPORT_AI_ENABLED === "true" && env?.SUPPORT_AI_FREE_TIER_ONLY === "true" && !!env?.AI?.run,
    5
  );

  const statusDb = {
    prepare(sql) {
      return {
        bind() { return this; },
        first: async () => sql.includes("support_rate_limits") ? { requestCount: 2 } : null
      };
    }
  };
  const statusResponse = await statusHandler({ request: new Request("https://site.example/api/support/admin/ai-status"), env: { ...enabledEnv, SUPPORT_DB: statusDb } });
  assert.equal(statusResponse.status, 200);
  const statusPayload = await statusResponse.json();
  assert.equal(statusPayload.ready, true);
  assert.equal(statusPayload.usedToday, 2);
  assert.equal(statusPayload.remainingToday, 3);

  const disabledStatus = await statusHandler({ request: new Request("https://site.example/api/support/admin/ai-status"), env: { ...enabledEnv, SUPPORT_AI_FREE_TIER_ONLY: "false", SUPPORT_DB: statusDb } });
  assert.equal((await disabledStatus.json()).ready, false);

  const runPath = path.join(__dirname, "../functions/api/support/admin/tickets/[ticketId]/run-ai.js");
  const runSource = fs.readFileSync(runPath, "utf8")
    .replace(/^import[\s\S]*?from .+;\s*/gm, "")
    .replace(/\bexport\s+(?=(?:async\s+)?function\b)/g, "")
    + "\nreturn onRequestPost;";
  let calledWith = null;
  let allowTicketRun = true;
  let ticketStatus = "awaiting_ai";
  let ticketCategory = "質問";
  let ticketExists = true;
  const runHandler = new Function(
    "consumeRateLimit", "fail", "getDatabase", "isSameOrigin", "isValidTicketId", "json", "requireSession",
    "getSupportAIManualRunAvailability", "processSupportReply", runSource
  )(
    async () => allowTicketRun,
    support.fail, support.getDatabase,
    request => request.headers.get("Origin") === new URL(request.url).origin,
    support.isValidTicketId, support.json,
    async () => ({ ok: true, userId: "admin-1" }),
    supportAi.getSupportAIManualRunAvailability,
    async options => {
      calledWith = options;
      return { status: "answered", answeredByAI: true, reason: "answered" };
    }
  );
  const runDb = {
    prepare(sql) {
      return {
        bind() { return this; },
        first: async () => sql.includes("support_tickets")
          ? (ticketExists ? {
              id: ticketId, userId: "user-1", category: ticketCategory,
              detailCategory: "その他", subject: "デッキは何枚ですか", status: ticketStatus
            } : null)
          : null,
        all: async () => ({
          results: [{ authorType: "user", body: "デッキは何枚ですか？", attachment: null, createdAt: 1 }]
        })
      };
    }
  };
  const runRequest = origin => new Request("https://site.example/api/support/admin/tickets/" + ticketId + "/run-ai", {
    method: "POST",
    headers: { Origin: origin }
  });
  const success = await runHandler({ request: runRequest("https://site.example"), env: { ...enabledEnv, SUPPORT_DB: runDb }, params: { ticketId } });
  assert.equal(success.status, 200);
  assert.equal((await success.json()).answeredByAI, true);
  assert.equal(calledWith.userId, "user-1");
  assert.equal(calledWith.ticketId, ticketId);

  ticketStatus = "awaiting_admin";
  const retryAfterAutomaticHandoff = await runHandler({
    request: runRequest("https://site.example"),
    env: { ...enabledEnv, SUPPORT_DB: runDb },
    params: { ticketId }
  });
  assert.equal(retryAfterAutomaticHandoff.status, 200);
  assert.equal((await retryAfterAutomaticHandoff.json()).answeredByAI, true);

  ticketCategory = "改善要望";
  const improvementHandoff = await runHandler({
    request: runRequest("https://site.example"),
    env: { ...enabledEnv, SUPPORT_DB: runDb },
    params: { ticketId }
  });
  assert.equal(improvementHandoff.status, 409);
  assert.equal((await improvementHandoff.json()).error.code, "human_review");
  ticketCategory = "質問";

  ticketStatus = "answered";
  const alreadyAnswered = await runHandler({
    request: runRequest("https://site.example"),
    env: { ...enabledEnv, SUPPORT_DB: runDb },
    params: { ticketId }
  });
  assert.equal(alreadyAnswered.status, 409);
  ticketStatus = "awaiting_ai";

  const disabledRun = await runHandler({ request: runRequest("https://site.example"), env: { ...enabledEnv, SUPPORT_AI_ENABLED: "false", SUPPORT_DB: runDb }, params: { ticketId } });
  assert.equal(disabledRun.status, 503);

  const rejectedOrigin = await runHandler({ request: runRequest("https://attacker.example"), env: { ...enabledEnv, SUPPORT_DB: runDb }, params: { ticketId } });
  assert.equal(rejectedOrigin.status, 403);

  ticketExists = false;
  const missingTicket = await runHandler({ request: runRequest("https://site.example"), env: { ...enabledEnv, SUPPORT_DB: runDb }, params: { ticketId } });
  assert.equal(missingTicket.status, 404);
  ticketExists = true;

  allowTicketRun = false;
  const duplicate = await runHandler({ request: runRequest("https://site.example"), env: { ...enabledEnv, SUPPORT_DB: runDb }, params: { ticketId } });
  assert.equal(duplicate.status, 429);

  const adminPage = fs.readFileSync(path.join(__dirname, "../support/admin/index.html"), "utf8");
  assert.equal(adminPage.includes('id="run-ai"'), true);
  assert.equal(adminPage.includes("/api/support/admin/ai-status"), true);
  assert.equal(adminPage.includes("/run-ai"), true);
  assert.equal(adminPage.includes("本日 " + "' + status.usedToday"), true);

  console.log("Support admin AI execution regression: PASS");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
