import { fail, getDatabase, isSameOrigin, isValidTicketId, json, readJson, requireSession } from "../../../../_shared/support-api.mjs";
import { getSupportAIManualRunAvailability } from "../../../../_shared/support-ai.mjs";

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
    const messageList = messages.results || [];
    const aiExecution = getSupportAIManualRunAvailability({ ticket, messages: messageList, env });
    return json({ ticket, messages: messageList, aiExecution });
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
  let stage = "find_ticket";
  try {
    const existing = await db.prepare(
      "SELECT id FROM support_tickets WHERE id = ?"
    ).bind(id).first();
    if (!existing) return fail("not_found", "お問い合わせが見つかりません。", 404);

    stage = "update_status";
    await db.prepare(
      "UPDATE support_tickets SET status = ?, assigned_admin_id = ?, updated_at = ? WHERE id = ?"
    ).bind(input.status, session.userId, Date.now(), id).run();

    stage = "verify_status";
    const updated = await db.prepare(
      "SELECT status, updated_at AS updatedAt FROM support_tickets WHERE id = ?"
    ).bind(id).first();
    if (!updated || updated.status !== input.status) {
      console.error("[support-admin-status] update failed", {
        stage,
        errorName: "StatusVerificationError",
        errorCode: "status_not_persisted"
      });
      return fail("status_update_not_persisted", "対応状況を保存できませんでした。再読み込みして、もう一度お試しください。", 503);
    }

    return json({ updated: true, status: updated.status, updatedAt: updated.updatedAt });
  } catch (error) {
    console.error("[support-admin-status] update failed", {
      stage,
      errorName: String(error?.name || "Error").slice(0, 80),
      errorCode: "status_update_failed"
    });
    return fail("support_storage_error", "対応状況を更新できませんでした。再読み込みして、もう一度お試しください。", 503);
  }
}
