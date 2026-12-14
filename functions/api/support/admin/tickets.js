import { fail, getDatabase, json, requireSession } from "../../../_shared/support-api.mjs";

export async function onRequestGet({ request, env }) {
  const session = await requireSession(request, env, "admin");
  if (!session.ok) return session.response;
  const db = getDatabase(env);
  if (!db) return fail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);
  try {
    const result = await db.prepare(
      "SELECT t.id, t.user_id AS userId, t.category, t.detail_category AS detailCategory, t.subject, t.status, " +
      "t.created_at AS createdAt, t.updated_at AS updatedAt, t.admin_unread AS unread, t.assigned_admin_id AS assignedAdminId, " +
      "(SELECT COUNT(*) FROM support_messages m WHERE m.ticket_id = t.id) AS messageCount " +
      "FROM support_tickets t ORDER BY CASE t.status WHEN 'awaiting_admin' THEN 0 WHEN 'awaiting_ai' THEN 1 WHEN 'answered' THEN 2 ELSE 3 END, t.updated_at DESC LIMIT 300"
    ).all();
    return json({ tickets: result.results || [] });
  } catch (error) {
    return fail("support_storage_error", "お問い合わせ一覧を読み込めませんでした。", 503);
  }
}
