import { getDatabase, isSameOrigin } from "../../../_shared/support-api.mjs";
import {
  authFail, checkSupportAuthRateLimit, createSupportPasswordRecord, isSupportAuthConfigured, issueSupportSessionResponse,
  normalizeSupportUsername, readAuthJson, validateAdminBootstrapSecret, validateSupportPassword
} from "../../../_shared/support-auth.mjs";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return authFail("origin_rejected", "この送信元からは受け付けられません。", 403);
  if (!isSupportAuthConfigured(env)) return authFail("support_auth_not_configured", "認証の署名設定が完了していません。", 503);
  const db = getDatabase(env);
  if (!db) return authFail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);
  if (!env?.SUPPORT_ADMIN_BOOTSTRAP_SECRET) {
    return authFail("admin_bootstrap_disabled", "初回管理者登録は無効です。", 403);
  }

  let input;
  try { input = await readAuthJson(request); }
  catch (_) { return authFail("invalid_auth_payload", "入力内容を読み取れませんでした。"); }
  const username = normalizeSupportUsername(input.username);
  const password = input.password;
  try {
    const allowed = await checkSupportAuthRateLimit(db, request, "admin-bootstrap", "", 5, 60 * 60 * 1000);
    if (!allowed) return authFail("rate_limited", "初回管理者登録の試行回数が上限に達しました。", 429);
  } catch (error) {
    return authFail("support_auth_error", "初回管理者登録の制限を確認できませんでした。", 503);
  }
  if (!await validateAdminBootstrapSecret(input.bootstrapSecret, env)) {
    return authFail("invalid_bootstrap_secret", "初回管理者用のセットアップキーが正しくありません。", 403);
  }
  if (!username) return authFail("invalid_username", "ユーザー名は半角英数字とアンダースコアの3〜24文字で入力してください。");
  if (!validateSupportPassword(password)) return authFail("invalid_password", "パスワードは12〜128文字で設定してください。");

  let stage = "check_existing_admin";
  try {
    const existingAdmin = await db.prepare(
      "SELECT id FROM support_auth_users WHERE role = 'admin' AND disabled_at IS NULL LIMIT 1"
    ).first();
    if (existingAdmin) return authFail("admin_already_initialized", "管理者アカウントはすでに設定されています。", 409);

    stage = "check_existing_username";
    const existingName = await db.prepare(
      "SELECT id FROM support_auth_users WHERE username_normalized = ? LIMIT 1"
    ).bind(username).first();
    if (existingName) return authFail("username_unavailable", "このユーザー名は使用できません。", 409);

    stage = "hash_password";
    const passwordRecord = await createSupportPasswordRecord(password);
    const now = Date.now();
    const user = { id: crypto.randomUUID(), username, role: "admin" };

    stage = "insert_admin";
    await db.prepare(
      "INSERT INTO support_auth_users (id, username, username_normalized, password_salt, password_hash, password_iterations, role, created_at, updated_at) " +
      "VALUES (?, ?, ?, ?, ?, ?, 'admin', ?, ?)"
    ).bind(user.id, user.username, username, passwordRecord.salt, passwordRecord.hash,
      passwordRecord.iterations, now, now).run();

    stage = "create_session";
    return await issueSupportSessionResponse(db, env, user);
  } catch (error) {
    // Never log the submitted password, bootstrap key, username, SQL bindings, or raw request.
    console.error("[support-admin-bootstrap] operation failed", {
      stage,
      errorName: typeof error?.name === "string" ? error.name.slice(0, 80) : "Error",
      errorCode: typeof error?.code === "string" ? error.code.slice(0, 80) : undefined
    });
    if (/UNIQUE|constraint/i.test(String(error?.message || ""))) {
      return authFail("admin_already_initialized", "管理者アカウントはすでに設定されています。", 409);
    }
    return authFail("support_auth_error", "初回管理者アカウントを作成できませんでした。", 503);
  }
}
