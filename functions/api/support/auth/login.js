import { getDatabase, isSameOrigin } from "../../../_shared/support-api.mjs";
import {
  authFail, checkSupportAuthRateLimit, isSupportAuthConfigured, issueSupportSessionResponse, normalizeSupportUsername,
  readAuthJson, verifySupportPassword
} from "../../../_shared/support-auth.mjs";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return authFail("origin_rejected", "この送信元からは受け付けられません。", 403);
  if (!isSupportAuthConfigured(env)) return authFail("support_auth_not_configured", "認証の署名設定が完了していません。", 503);
  const db = getDatabase(env);
  if (!db) return authFail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);

  let input;
  try { input = await readAuthJson(request); }
  catch (_) { return authFail("invalid_auth_payload", "入力内容を読み取れませんでした。"); }
  const username = normalizeSupportUsername(input.username);
  const password = typeof input.password === "string" && input.password.length <= 128 ? input.password : "";
  if (!username || !password) return authFail("invalid_credentials", "ユーザー名またはパスワードが正しくありません。", 401);

  try {
    const allowed = await checkSupportAuthRateLimit(db, request, "login", username, 10, 15 * 60 * 1000);
    if (!allowed) return authFail("rate_limited", "ログイン試行回数が上限に達しました。15分後に再度お試しください。", 429);
    const user = await db.prepare(
      "SELECT id, username, username_normalized, password_salt, password_hash, password_iterations, role " +
      "FROM support_auth_users WHERE username_normalized = ? AND disabled_at IS NULL LIMIT 1"
    ).bind(username).first();
    const verified = await verifySupportPassword(password, user);
    if (!verified) return authFail("invalid_credentials", "ユーザー名またはパスワードが正しくありません。", 401);
    await db.prepare("UPDATE support_auth_users SET last_login_at = ?, updated_at = ? WHERE id = ?")
      .bind(Date.now(), Date.now(), user.id).run();
    return await issueSupportSessionResponse(db, env, { id: user.id, username: user.username, role: user.role });
  } catch (error) {
    return authFail("support_auth_error", "ログイン処理を完了できませんでした。", 503);
  }
}
