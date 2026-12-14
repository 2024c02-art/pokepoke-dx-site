import {
  cleanText, fail, getDatabase, isSameOrigin, isValidTicketId, json,
  mapInputError, readJson, requireSession, validateAttachment
} from "../../../../../_shared/support-api.mjs";

export async function onRequestPost({ request, env, params }) {
  if (!isSameOrigin(request)) return fail("origin_rejected", "この送信元からは受け付けられません。", 403);
  const session = await requireSession(request, env, "admin");
  if (!session.ok) return session.response;
  const db = getDatabase(env);
  if (!db) return fail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);
  const ticketId = params?.ticketId;
  if (!isValidTicketId(ticketId)) return fail("not_found", "お問い合わせが見つかりません。", 404);

  let input;
  try { input = await readJson(request); } catch (error) { return mapInputError(error); }
  const body = cleanText(input.body, 2000);
  if (!body && !input.attachment) return fail("empty_message", "返信本文または画像を入力してください。");
  let attachment;
  try { attachment = validateAttachment(input.attachment); } catch (error) { return mapInputError(error); }

  try {
    const exists = await db.prepare("SELECT id FROM support_tickets WHERE id = ?").bind(ticketId).first();
    if (!exists) return fail("not_found", "お問い合わせが見つかりません。", 404);
    const now = Date.now();
    await db.batch([
      db.prepare(
        "INSERT INTO support_messages (id, ticket_id, author_type, author_id, body, attachment_data_url, created_at) " +
        "VALUES (?, ?, 'admin', ?, ?, ?, ?)"
      ).bind(crypto.randomUUID(), ticketId, session.userId, body, attachment, now),
      db.prepare(
        "UPDATE support_tickets SET status = 'answered', user_unread = 1, admin_unread = 0, updated_at = ? WHERE id = ?"
      ).bind(now, ticketId)
    ]);
    return json({ sent: true, status: "answered" }, 201);
  } catch (error) {
    return fail("support_storage_error", "返信を保存できませんでした。", 503);
  }
}
