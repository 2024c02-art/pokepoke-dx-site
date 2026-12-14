import {
  fail, getDatabase, isSameOrigin, json, requireSession, isValidTicketId
} from "../../../_shared/support-api.mjs";

export async function onRequestGet({ request, env, params }) {
  const session = await requireSession(request, env, "user");
  if (!session.ok) return session.response;
  const db = getDatabase(env);
  if (!db) return fail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);
  const id = params?.ticketId;
  if (!isValidTicketId(id)) return fail("not_found", "お問い合わせが見つかりません。", 404);
  try {
    const ticket = await db.prepare(
      "SELECT id, category, detail_category AS detailCategory, subject, status, created_at AS createdAt, updated_at AS updatedAt " +
      "FROM support_tickets WHERE id = ? AND user_id = ?"
    ).bind(id, session.userId).first();
    if (!ticket) return fail("not_found", "お問い合わせが見つかりません。", 404);
    await db.prepare("UPDATE support_tickets SET user_unread = 0 WHERE id = ? AND user_id = ?").bind(id, session.userId).run();
    const result = await db.prepare(
      "SELECT id, author_type AS authorType, body, attachment_data_url AS attachment, created_at AS createdAt " +
      "FROM support_messages WHERE ticket_id = ? ORDER BY created_at ASC LIMIT 200"
    ).bind(id).all();
    return json({ ticket, messages: result.results || [] });
  } catch (error) {
    return fail("support_storage_error", "お問い合わせを読み込めませんでした。", 503);
  }
}

export async function onRequestDelete({ request }) {
  if (!isSameOrigin(request)) return fail("origin_rejected", "この送信元からは受け付けられません。", 403);
  return fail("immutable_ticket", "送信済みのお問い合わせは削除・編集できません。追加メッセージを送信してください。", 405);
}

export async function onRequestPatch({ request }) {
  if (!isSameOrigin(request)) return fail("origin_rejected", "この送信元からは受け付けられません。", 403);
  return fail("immutable_ticket", "送信済みのお問い合わせ本文は編集できません。追加メッセージを送信してください。", 405);
}
