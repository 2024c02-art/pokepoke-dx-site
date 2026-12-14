import {
  cleanText, consumeRateLimit, detectDetailCategory, fail, getDatabase, isSameOrigin,
  json, mapInputError, readJson, requireSession, validateAttachment, validateCategory
} from "../../_shared/support-api.mjs";
import { processSupportReply } from "../../_shared/support-ai.mjs";

export async function onRequestGet({ request, env }) {
  const session = await requireSession(request, env, "user");
  if (!session.ok) return session.response;
  const db = getDatabase(env);
  if (!db) return fail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);
  try {
    const result = await db.prepare(
      "SELECT t.id, t.category, t.detail_category AS detailCategory, t.subject, t.status, " +
      "t.created_at AS createdAt, t.updated_at AS updatedAt, t.user_unread AS unread, " +
      "(SELECT COUNT(*) FROM support_messages m WHERE m.ticket_id = t.id) AS messageCount " +
      "FROM support_tickets t WHERE t.user_id = ? ORDER BY t.updated_at DESC LIMIT 100"
    ).bind(session.userId).all();
    return json({ tickets: result.results || [] });
  } catch (error) {
    return fail("support_storage_error", "お問い合わせ履歴を読み込めませんでした。", 503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return fail("origin_rejected", "この送信元からは受け付けられません。", 403);
  const session = await requireSession(request, env, "user");
  if (!session.ok) return session.response;
  const db = getDatabase(env);
  if (!db) return fail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);

  let input;
  try { input = await readJson(request); } catch (error) { return mapInputError(error); }
  const category = validateCategory(input.category);
  const subject = cleanText(input.subject, 80);
  const body = cleanText(input.body, 2000);
  if (!category || !subject || (!body && !input.attachment)) return fail("invalid_fields", "種類・件名・本文を入力してください。");
  let attachment;
  try { attachment = validateAttachment(input.attachment); } catch (error) { return mapInputError(error); }

  try {
    if (!await consumeRateLimit(db, "ticket:" + session.userId, 10, 60 * 60 * 1000)) {
      return fail("rate_limited", "お問い合わせの作成回数が上限に達しました。時間をおいて再度お試しください。", 429);
    }
    const now = Date.now();
    const ticketId = crypto.randomUUID();
    const messageId = crypto.randomUUID();
    const detailCategory = detectDetailCategory(subject + " " + body);
    await db.batch([
      db.prepare(
        "INSERT INTO support_tickets (id, user_id, category, detail_category, subject, status, created_at, updated_at) " +
        "VALUES (?, ?, ?, ?, ?, 'awaiting_ai', ?, ?)"
      ).bind(ticketId, session.userId, category, detailCategory, subject, now, now),
      db.prepare(
        "INSERT INTO support_messages (id, ticket_id, author_type, author_id, body, attachment_data_url, created_at) " +
        "VALUES (?, ?, 'user', ?, ?, ?, ?)"
      ).bind(messageId, ticketId, session.userId, body, attachment, now)
    ]);

    // Save the ticket first, then generate a guarded reply or explicit admin handoff.
    const triage = await processSupportReply({ db, env, ticketId, userId: session.userId });
    const saved = await db.prepare(
      "SELECT detail_category AS detailCategory, status, updated_at AS updatedAt FROM support_tickets WHERE id = ? AND user_id = ?"
    ).bind(ticketId, session.userId).first();

    return json({
      ticket: {
        id: ticketId,
        category,
        detailCategory: saved?.detailCategory || detailCategory,
        subject,
        status: triage.status,
        answeredByAI: triage.answeredByAI,
        createdAt: now,
        updatedAt: saved?.updatedAt || now
      }
    }, 201);
  } catch (error) {
    return fail("support_storage_error", "お問い合わせを保存できませんでした。", 503);
  }
}
