import { consumeRateLimit, fail, json, readJson } from "./support-api.mjs";

const encoder = new TextEncoder();
// Cloudflare Workers rejects PBKDF2 requests above 100,000 iterations.
// Keep this at the platform ceiling so auth works on the Free runtime.
const PASSWORD_ITERATIONS = 100000;
const SESSION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const ACCESS_TOKEN_LIFETIME_SECONDS = 15 * 60;
const COOKIE_NAME = "pdx_support_session";

function bytesToBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function base64UrlToBytes(value) {
  const normalized = String(value || "").replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function toHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

async function sha256(value) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", value));
}

async function sha256Hex(value) {
  return toHex(await sha256(encoder.encode(value)));
}

function constantTimeEqual(left, right) {
  if (!(left instanceof Uint8Array) || !(right instanceof Uint8Array) || left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++) difference |= left[index] ^ right[index];
  return difference === 0;
}

export function isSupportAuthConfigured(env) {
  return typeof env?.SUPPORT_SESSION_SECRET === "string" && encoder.encode(env.SUPPORT_SESSION_SECRET).length >= 32;
}

function cookieHeader(token, maxAge) {
  return COOKIE_NAME + "=" + token + "; Path=/; Max-Age=" + maxAge + "; HttpOnly; Secure; SameSite=Lax";
}

export function readSessionCookie(request) {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === COOKIE_NAME) return part.slice(separator + 1).trim();
  }
  return "";
}

export function normalizeSupportUsername(value) {
  if (typeof value !== "string") return "";
  const normalized = value.trim().toLowerCase();
  return /^[a-z0-9_]{3,24}$/.test(normalized) ? normalized : "";
}

export function validateSupportPassword(value) {
  return typeof value === "string" && value.length >= 12 && value.length <= 128;
}

export async function checkSupportAuthRateLimit(db, request, action, identity, limit, windowMs) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const ipHash = await sha256Hex("ip:" + ip);
  const identityHash = identity ? await sha256Hex("identity:" + identity) : "";
  const ipAllowed = await consumeRateLimit(db, "support-auth:" + action + ":ip:" + ipHash, limit, windowMs);
  if (!ipAllowed) return false;
  if (!identityHash) return true;
  return consumeRateLimit(db, "support-auth:" + action + ":identity:" + identityHash, limit, windowMs);
}

export async function hashSupportPassword(password, saltBytes, iterations = PASSWORD_ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const result = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations, hash: "SHA-256" },
    key,
    256
  );
  return new Uint8Array(result);
}

export async function createSupportPasswordRecord(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await hashSupportPassword(password, salt, PASSWORD_ITERATIONS);
  return {
    salt: bytesToBase64Url(salt),
    hash: bytesToBase64Url(hash),
    iterations: PASSWORD_ITERATIONS
  };
}

export async function verifySupportPassword(password, user) {
  const iterations = Number(user?.password_iterations);
  const usableIterations = Number.isInteger(iterations) && iterations >= 100000 && iterations <= PASSWORD_ITERATIONS
    ? iterations
    : PASSWORD_ITERATIONS;
  let salt;
  let expected;
  try {
    salt = user ? base64UrlToBytes(user.password_salt) : crypto.getRandomValues(new Uint8Array(16));
    expected = user ? base64UrlToBytes(user.password_hash) : crypto.getRandomValues(new Uint8Array(32));
    if (salt.length !== 16 || expected.length !== 32) throw new Error("invalid_password_record");
  } catch (error) {
    salt = crypto.getRandomValues(new Uint8Array(16));
    expected = crypto.getRandomValues(new Uint8Array(32));
  }
  const actual = await hashSupportPassword(password, salt, usableIterations);
  const matches = constantTimeEqual(actual, expected);
  return !!user && matches;
}

export async function issueSupportAccessToken(env, user) {
  if (!isSupportAuthConfigured(env)) throw new Error("support_auth_not_configured");
  const issuedAt = Math.floor(Date.now() / 1000);
  const claims = {
    iss: "pokepoke-dx-site",
    aud: "pokepoke-dx-support",
    sub: user.id,
    role: user.role,
    iat: issuedAt,
    exp: issuedAt + ACCESS_TOKEN_LIFETIME_SECONDS
  };
  const header = bytesToBase64Url(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const payload = bytesToBase64Url(encoder.encode(JSON.stringify(claims)));
  const unsigned = header + "." + payload;
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(env.SUPPORT_SESSION_SECRET),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(unsigned)));
  return {
    token: unsigned + "." + bytesToBase64Url(signature),
    expiresAt: (issuedAt + ACCESS_TOKEN_LIFETIME_SECONDS) * 1000
  };
}

export async function issueSupportSessionResponse(db, env, user) {
  if (!isSupportAuthConfigured(env)) {
    return fail("support_auth_not_configured", "お問い合わせ認証の署名設定が完了していません。", 503);
  }
  const rawSession = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256Hex("session:" + rawSession);
  const now = Date.now();
  const expiresAt = now + SESSION_LIFETIME_MS;
  const sessionId = crypto.randomUUID();
  await db.prepare(
    "INSERT INTO support_auth_sessions (id, user_id, token_hash, created_at, expires_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(sessionId, user.id, tokenHash, now, expiresAt, now).run();

  const access = await issueSupportAccessToken(env, user);
  return json({
    authenticated: true,
    token: access.token,
    expiresAt: access.expiresAt,
    user: { id: user.id, username: user.username, role: user.role }
  }, 200, { "Set-Cookie": cookieHeader(rawSession, Math.floor(SESSION_LIFETIME_MS / 1000)) });
}

export async function findSupportCookieSession(db, request) {
  const rawSession = readSessionCookie(request);
  if (!rawSession || rawSession.length > 128) return null;
  const tokenHash = await sha256Hex("session:" + rawSession);
  const now = Date.now();
  const user = await db.prepare(
    "SELECT u.id, u.username, u.role, s.id AS session_id FROM support_auth_sessions s " +
    "JOIN support_auth_users u ON u.id = s.user_id " +
    "WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > ? AND u.disabled_at IS NULL"
  ).bind(tokenHash, now).first();
  if (!user) return null;
  await db.prepare("UPDATE support_auth_sessions SET last_seen_at = ? WHERE id = ?")
    .bind(now, user.session_id).run();
  return { id: user.id, username: user.username, role: user.role };
}

export async function revokeSupportCookieSession(db, request) {
  const rawSession = readSessionCookie(request);
  if (rawSession && rawSession.length <= 128) {
    const tokenHash = await sha256Hex("session:" + rawSession);
    await db.prepare("UPDATE support_auth_sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL")
      .bind(Date.now(), tokenHash).run();
  }
}

export function clearSupportSessionCookie() {
  return cookieHeader("", 0);
}

export async function validateAdminBootstrapSecret(candidate, env) {
  const expected = env?.SUPPORT_ADMIN_BOOTSTRAP_SECRET;
  if (typeof expected !== "string" || encoder.encode(expected).length < 32 ||
      typeof candidate !== "string" || !candidate || candidate.length > 512) return false;
  const [expectedHash, candidateHash] = await Promise.all([
    sha256(encoder.encode(expected)),
    sha256(encoder.encode(candidate))
  ]);
  return constantTimeEqual(expectedHash, candidateHash);
}

export async function readAuthJson(request) {
  try {
    const value = await readJson(request);
    if (JSON.stringify(value).length > 12000) throw new Error("payload_too_large");
    return value;
  } catch (error) {
    throw new Error("invalid_auth_payload");
  }
}

export function authFail(code, message, status = 400) {
  return fail(code, message, status);
}

export { json as authJson };
