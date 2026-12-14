import {
  cleanText, consumeRateLimit, fail, getDatabase, isSameOrigin, json,
  mapInputError, readJson, requireSession, validateAttachment, isValidTicketId
} from "../../../../_shared/support-api.mjs";
import { processSupportReply } from "../../../../_shared/support-ai.mjs";

export async function onRequestPost({ request, env, params }) {
  if (!isSameOrigin(request)) return fail("origin_rejected", "この送信元からは受け付けられません。", 403);
  const session = await requireSession(request, env, "user");
  if (!session.ok) return session.response;
  const db = getDatabase(env);
  if (!db) return fail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);
  const ticketId = params?.ticketId;
  if (!isValidTicketId(ticketId)) return fail("not_found", "お問い合わせが見つかりません。", 404);

  let input;
  try { input = await readJson(request); } catch (error) { return mapInputError(error); }
  const body = cleanText(input.body, 2000);
  if (!body && !input.attachment) return fail("empty_message", "追加メッセージまたは画像を入力してください。");
  let attachment;
  try { attachment = validateAttachment(input.attachment); } catch (error) { return mapInputError(error); }

  try {
    const ticket = await db.prepare(
      "SELECT id, status FROM support_tickets WHERE id = ? AND user_id = ?"
    ).bind(ticketId, session.userId).first();
    if (!ticket) return fail("not_found", "お問い合わせが見つかりません。", 404);
    if (ticket.status === "resolved") return fail("ticket_resolved", "対応済みのお問い合わせには追加できません。新しいお問い合わせを作成してください。", 409);
    if (!await consumeRateLimit(db, "message:" + session.userId, 30, 60 * 60 * 1000)) {
      return fail("rate_limited", "メッセージの送信回数が上限に達しました。時間をおいて再度お試しください。", 429);
    }
    const now = Date.now();
    await db.batch([
      db.prepare(
        "INSERT INTO support_messages (id, ticket_id, author_type, author_id, body, attachment_data_url, created_at) " +
        "VALUES (?, ?, 'user', ?, ?, ?, ?)"
      ).bind(crypto.randomUUID(), ticketId, session.userId, body, attachment, now),
      db.prepare(
        "UPDATE support_tickets SET status = ?, admin_unread = 1, updated_at = ? WHERE id = ? AND user_id = ?"
      ).bind(ticket.status === "awaiting_admin" ? "awaiting_admin" : "awaiting_ai", now, ticketId, session.userId)
    ]);

    // Once a ticket has been escalated, keep all follow-up messages in the
    // admin queue instead of restarting automated responses.
    if (ticket.status === "awaiting_admin") {
      return json({ accepted: true, status: "awaiting_admin", handedOff: true }, 201);
    }

    const triage = await processSupportReply({ db, env, ticketId, userId: session.userId });
    return json({ accepted: true, status: triage.status, answeredByAI: triage.answeredByAI }, 201);
  } catch (error) {
    return fail("support_storage_error", "追加メッセージを保存できませんでした。", 503);
  }
}
