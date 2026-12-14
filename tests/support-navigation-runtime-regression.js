const assert = require("node:assert/strict");
const fs = require("node:fs");

(async () => {
  const { patchSupportNavigation } = await import("../functions/support-navigation.mjs");
  const original = fs.readFileSync("index.html", "utf8");
  const patched = patchSupportNavigation(original);
  assert.ok(patched.includes('id="support-nav-link"'), "header must include a Support link");
  assert.ok(patched.includes('href="/support/"'), "Support links must target the support page");
  assert.ok(patched.includes("data-support-home-link"), "home actions must include a Support link");
  assert.ok(patched.includes('id="support-nav-unread"'), "header must include an unread badge");
  assert.ok(patched.includes("support-notification-counter"), "notification counter script must be included");
  assert.equal(patchSupportNavigation(patched), patched, "support navigation patch must be idempotent");

  const registry = fs.readFileSync("scripts/pages-runtime-patches.mjs", "utf8");
  assert.ok(registry.includes("import { patchSupportNavigation } from '../functions/support-navigation.mjs';"));
  assert.ok(registry.includes("['support navigation and unread reply badge', patchSupportNavigation]"));

  console.log("support navigation runtime regression: PASS");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
