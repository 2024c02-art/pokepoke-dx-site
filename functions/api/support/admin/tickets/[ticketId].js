import { fail, getDatabase, isSameOrigin, isValidTicketId, json, readJson, requireSession } from "../../../../_shared/support-api.mjs";

export async function onRequestGet({ request, env, params }) {
  const session = await requireSession(request, env, "admin");
  if (!session.ok) return session.response;
  const db = getDatabase(env);
  if (!db) return fail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);
  const id = params?.ticketId;
  if (!isValidTicketId(id)) return fail("not_found", "お問い合わせが見つかりません。", 404);
  try {
    const ticket = await db.prepare(
      "SELECT id, user_id AS userId, category, detail_category AS detailCategory, subject, status, created_at AS createdAt, updated_at AS updatedAt, assigned_admin_id AS assignedAdminId " +
      "FROM support_tickets WHERE id = ?"
    ).bind(id).first();
    if (!ticket) return fail("not_found", "お問い合わせが見つかりません。", 404);
    await db.prepare("UPDATE support_tickets SET admin_unread = 0 WHERE id = ?").bind(id).run();
    const messages = await db.prepare(
      "SELECT id, author_type AS authorType, author_id AS authorId, body, attachment_data_url AS attachment, created_at AS createdAt " +
      "FROM support_messages WHERE ticket_id = ? ORDER BY created_at ASC LIMIT 200"
    ).bind(id).all();
    return json({ ticket, messages: messages.results || [] });
  } catch (error) {
    return fail("support_storage_error", "お問い合わせを読み込めませんでした。", 503);
  }
}

export async function onRequestPatch({ request, env, params }) {
  if (!isSameOrigin(request)) return fail("origin_rejected", "この送信元からは受け付けられません。", 403);
  const session = await requireSession(request, env, "admin");
  if (!session.ok) return session.response;
  const db = getDatabase(env);
  if (!db) return fail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);
  const id = params?.ticketId;
  if (!isValidTicketId(id)) return fail("not_found", "お問い合わせが見つかりません。", 404);
  let input;
  try { input = await readJson(request); } catch (error) {
    return fail("invalid_json", "送信内容を読み取れませんでした。");
  }
  const allowed = new Set(["awaiting_ai", "awaiting_admin", "answered", "resolved"]);
  if (!allowed.has(input.status)) return fail("invalid_status", "対応状況が正しくありません。");
  try {
    const result = await db.prepare(
      "UPDATE support_tickets SET status = ?, assigned_admin_id = ?, updated_at = ? WHERE id = ?"
    ).bind(input.status, session.userId, Date.now(), id).run();
    if (!result.meta?.changes) return fail("not_found", "お問い合わせが見つかりません。", 404);
    return json({ updated: true, status: input.status });
  } catch (error) {
    return fail("support_storage_error", "対応状況を更新できませんでした。", 503);
  }
}
