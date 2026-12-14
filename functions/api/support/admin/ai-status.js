import { fail, getDatabase, json, requireSession } from "../../../_shared/support-api.mjs";
import { isSupportAIEnabled, SUPPORT_AI_DAILY_LIMIT } from "../../../_shared/support-ai.mjs";

export async function onRequestGet({ request, env }) {
  const session = await requireSession(request, env, "admin");
  if (!session.ok) return session.response;
  const db = getDatabase(env);
  if (!db) return fail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);

  const enabled = env?.SUPPORT_AI_ENABLED === "true";
  const freeTierOnly = env?.SUPPORT_AI_FREE_TIER_ONLY === "true";
  const bindingAvailable = !!env?.AI && typeof env.AI.run === "function";
  const ready = isSupportAIEnabled(env);
  let usedToday = 0;
  try {
    const utcDay = new Date().toISOString().slice(0, 10);
    const row = await db.prepare(
      "SELECT request_count AS requestCount FROM support_rate_limits WHERE scope_key = ?"
    ).bind("support-ai-free-tier:" + utcDay).first();
    usedToday = Math.max(0, Number(row?.requestCount || 0));
  } catch (error) {
    return fail("support_ai_status_unavailable", "AIの利用状況を確認できませんでした。", 503);
  }

  let message = "AIを利用できます。";
  if (!freeTierOnly) message = "無料枠限定の安全設定が未完了です。SUPPORT_AI_FREE_TIER_ONLY=true が必要です。";
  else if (!bindingAvailable) message = "Workers AIの接続がありません。PagesのSettings > BindingsでWorkers AIを追加し、変数名をAIにして再デプロイしてください。";
  else if (!enabled) message = "AI機能は停止中です。SUPPORT_AI_ENABLED=true にすると利用できます。";

  return json({
    ready,
    enabled,
    freeTierOnly,
    bindingAvailable,
    dailyLimit: SUPPORT_AI_DAILY_LIMIT,
    usedToday,
    remainingToday: Math.max(0, SUPPORT_AI_DAILY_LIMIT - usedToday),
    message
  });
}
