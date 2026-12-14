import { getDatabase, isSameOrigin } from "../../../_shared/support-api.mjs";
import {
  authFail, checkSupportAuthRateLimit, createSupportPasswordRecord, isSupportAuthConfigured, issueSupportSessionResponse,
  normalizeSupportUsername, readAuthJson, validateSupportPassword
} from "../../../_shared/support-auth.mjs";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return authFail("origin_rejected", "この送信元からは受け付けられません。", 403);
  if (!isSupportAuthConfigured(env)) return authFail("support_auth_not_configured", "認証の署名設定が完了していません。", 503);
  if (env?.SUPPORT_AUTH_REGISTRATION_ENABLED !== "true") {
    return authFail("registration_closed", "現在、新しいサポートアカウントの登録を停止しています。", 403);
  }
  const db = getDatabase(env);
  if (!db) return authFail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);

  let input;
  try { input = await readAuthJson(request); }
  catch (_) { return authFail("invalid_auth_payload", "入力内容を読み取れませんでした。"); }
  const username = normalizeSupportUsername(input.username);
  const password = input.password;
  if (!username) return authFail("invalid_username", "ユーザー名は半角英数字とアンダースコアの3〜24文字で入力してください。");
  if (!validateSupportPassword(password)) return authFail("invalid_password", "パスワードは12〜128文字で設定してください。");

  try {
    const allowed = await checkSupportAuthRateLimit(db, request, "register", username, 5, 24 * 60 * 60 * 1000);
    if (!allowed) return authFail("rate_limited", "登録回数が上限に達しました。時間をおいて再度お試しください。", 429);
    const existing = await db.prepare(
      "SELECT id FROM support_auth_users WHERE username_normalized = ? LIMIT 1"
    ).bind(username).first();
    if (existing) return authFail("username_unavailable", "このユーザー名は使用できません。", 409);

    const passwordRecord = await createSupportPasswordRecord(password);
    const now = Date.now();
    const user = { id: crypto.randomUUID(), username, role: "user" };
    await db.prepare(
      "INSERT INTO support_auth_users (id, username, username_normalized, password_salt, password_hash, password_iterations, role, created_at, updated_at) " +
      "VALUES (?, ?, ?, ?, ?, ?, 'user', ?, ?)"
    ).bind(user.id, user.username, username, passwordRecord.salt, passwordRecord.hash,
      passwordRecord.iterations, now, now).run();
    return await issueSupportSessionResponse(db, env, user);
  } catch (error) {
    if (/UNIQUE|constraint/i.test(String(error?.message || ""))) {
      return authFail("username_unavailable", "このユーザー名は使用できません。", 409);
    }
    return authFail("support_auth_error", "アカウントを作成できませんでした。", 503);
  }
}
