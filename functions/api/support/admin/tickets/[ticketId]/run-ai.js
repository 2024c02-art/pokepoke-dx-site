import {
  consumeRateLimit, fail, getDatabase, isSameOrigin, isValidTicketId, json, requireSession
} from "../../../../../_shared/support-api.mjs";
import { isSupportAIEnabled, processSupportReply } from "../../../../../_shared/support-ai.mjs";

export async function onRequestPost({ request, env, params }) {
  if (!isSameOrigin(request)) return fail("origin_rejected", "この送信元からは受け付けられません。", 403);
  const session = await requireSession(request, env, "admin");
  if (!session.ok) return session.response;
  const db = getDatabase(env);
  if (!db) return fail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);

  const ticketId = params?.ticketId;
  if (!isValidTicketId(ticketId)) return fail("not_found", "お問い合わせが見つかりません。", 404);
  if (!isSupportAIEnabled(env)) {
    return fail("support_ai_not_ready", "AIの無料枠限定設定またはWorkers AI接続が未完了です。管理画面のAI利用状況を確認してください。", 503);
  }

  try {
    const ticket = await db.prepare(
      "SELECT id, user_id AS userId, status FROM support_tickets WHERE id = ?"
    ).bind(ticketId).first();
    if (!ticket) return fail("not_found", "お問い合わせが見つかりません。", 404);
    if (ticket.status !== "awaiting_ai") {
      return fail("ticket_not_awaiting_ai", "対応状況を「AI処理待ち」に保存してから実行してください。", 409);
    }

    // A short per-ticket lock prevents double-clicks or concurrent browser retries.
    if (!await consumeRateLimit(db, "support-ai-manual:" + ticketId, 1, 60 * 1000)) {
      return fail("support_ai_duplicate", "この問い合わせでは直前にAIを実行しています。少し待ってから再試行してください。", 429);
    }

    const result = await processSupportReply({
      db,
      env,
      ticketId,
      userId: ticket.userId
    });
    return json({ processed: true, ...result });
  } catch (error) {
    console.error("[support-admin-ai] processing failed", {
      errorName: String(error?.name || "Error").slice(0, 80)
    });
    return fail("support_ai_processing_failed", "AI処理を完了できませんでした。問い合わせ内容は保持されています。", 503);
  }
}
