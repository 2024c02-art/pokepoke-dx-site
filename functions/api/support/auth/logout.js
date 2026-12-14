import { getDatabase, isSameOrigin } from "../../../_shared/support-api.mjs";
import { authFail, authJson, clearSupportSessionCookie, revokeSupportCookieSession } from "../../../_shared/support-auth.mjs";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return authFail("origin_rejected", "この送信元からは受け付けられません。", 403);
  const db = getDatabase(env);
  if (!db) return authJson({ loggedOut: true }, 200, { "Set-Cookie": clearSupportSessionCookie() });
  try {
    await revokeSupportCookieSession(db, request);
    return authJson({ loggedOut: true }, 200, { "Set-Cookie": clearSupportSessionCookie() });
  } catch (error) {
    return authFail("support_auth_error", "ログアウトを完了できませんでした。", 503);
  }
}
