import { getDatabase } from "../../../_shared/support-api.mjs";
import { authFail, authJson, clearSupportSessionCookie, findSupportCookieSession, issueSupportAccessToken, readSessionCookie } from "../../../_shared/support-auth.mjs";

export async function onRequestGet({ request, env }) {
  const db = getDatabase(env);
  if (!db) return authFail("support_storage_not_configured", "お問い合わせ保存先の設定が完了していません。", 503);
  if (!readSessionCookie(request)) return authJson({ authenticated: false });
  try {
    const user = await findSupportCookieSession(db, request);
    if (!user) {
      return authJson({ authenticated: false }, 200, { "Set-Cookie": clearSupportSessionCookie() });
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
