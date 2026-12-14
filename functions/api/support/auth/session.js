import { getDatabase } from "../../../_shared/support-api.mjs";
import { authFail, authJson, clearSupportSessionCookie, findSupportCookieSession, issueSupportAccessToken, readSessionCookie } from "../../../_shared/support-auth.mjs";

export async function onRequestGet({ request, env }) {
  const db = getDatabase(env);
  if (!db) return authFail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);

  try {
    if (!readSessionCookie(request)) {
      const admin = await db.prepare("SELECT id FROM support_auth_users WHERE role = 'admin' AND disabled_at IS NULL LIMIT 1").first();
      return authJson({
        authenticated: false,
        registrationEnabled: env?.SUPPORT_AUTH_REGISTRATION_ENABLED === "true",
        adminBootstrapAvailable: !!env?.SUPPORT_ADMIN_BOOTSTRAP_SECRET && !admin
      });
    }

    const user = await findSupportCookieSession(db, request);
    if (!user) {
      const admin = await db.prepare("SELECT id FROM support_auth_users WHERE role = 'admin' AND disabled_at IS NULL LIMIT 1").first();
      return authJson({
        authenticated: false,
        registrationEnabled: env?.SUPPORT_AUTH_REGISTRATION_ENABLED === "true",
        adminBootstrapAvailable: !!env?.SUPPORT_ADMIN_BOOTSTRAP_SECRET && !admin
      }, 200, { "Set-Cookie": clearSupportSessionCookie() });
    }

    const access = await issueSupportAccessToken(env, user);
    return authJson({
      authenticated: true,
      token: access.token,
      expiresAt: access.expiresAt,
      user: { id: user.id, username: user.username, role: user.role }
    });
  } catch (error) {
    return authFail("support_auth_error", "ログイン状態を確認できませんでした。", 503);
  }
}
