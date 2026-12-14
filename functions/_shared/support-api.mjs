const encoder = new TextEncoder();
const ALLOWED_CATEGORIES = new Set(["不具合報告", "改善要望", "質問", "その他"]);
const ALLOWED_DETAILS = new Set(["アカウント", "対戦", "カード", "パック", "交換", "レイド", "その他"]);
const MAX_JSON_BYTES = 850 * 1024;
const MAX_ATTACHMENT_BYTES = 450 * 1024;

export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "same-origin",
      ...extraHeaders
    }
  });
}

export function fail(code, message, status = 400) {
  return json({ error: { code, message } }, status);
}

export function getDatabase(env) {
  const db = env?.SUPPORT_DB;
  return db && typeof db.prepare === "function" ? db : null;
}

function decodeBase64Url(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("invalid_base64url");
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function decodeJsonPart(value) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}

export async function verifySupportToken(token, env, requiredRole = "user", nowSeconds = Math.floor(Date.now() / 1000)) {
  const secret = env?.SUPPORT_SESSION_SECRET;
  if (typeof secret !== "string" || encoder.encode(secret).length < 32) {
    return { ok: false, unavailable: true, response: fail("support_auth_not_configured", "お問い合わせ認証の設定が完了していません。", 503) };
  }
  if (typeof token !== "string" || token.length > 8192) {
    return { ok: false, response: fail("unauthorized", "ログイン状態を確認できません。", 401) };
  }
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, response: fail("unauthorized", "ログイン状態を確認できません。", 401) };

  try {
    const header = decodeJsonPart(parts[0]);
    const claims = decodeJsonPart(parts[1]);
    if (!header || header.alg !== "HS256" || (header.typ && header.typ !== "JWT")) throw new Error("algorithm");
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const signature = decodeBase64Url(parts[2]);
    const valid = await crypto.subtle.verify("HMAC", key, signature, encoder.encode(parts[0] + "." + parts[1]));
    if (!valid) throw new Error("signature");

    if (claims.iss !== "pokepoke-dx-site" || claims.aud !== "pokepoke-dx-support") throw new Error("issuer");
    if (typeof claims.sub !== "string" || !claims.sub.trim() || claims.sub.length > 128) throw new Error("subject");
    if (!Number.isInteger(claims.exp) || claims.exp <= nowSeconds || claims.exp > nowSeconds + 86400) throw new Error("expiry");
    if (claims.iat !== undefined && (!Number.isInteger(claims.iat) || claims.iat > nowSeconds + 60)) throw new Error("issued_at");
    if (requiredRole === "admin" && claims.role !== "admin") {
      return { ok: false, response: fail("forbidden", "管理者権限が必要です。", 403) };
    }
    if (requiredRole === "user" && !["user", "admin"].includes(claims.role)) throw new Error("role");
    return { ok: true, userId: claims.sub, role: claims.role, claims };
  } catch (error) {
    return { ok: false, response: fail("unauthorized", "ログイン状態を確認できません。", 401) };
  }
}

export async function requireSession(request, env, role = "user") {
  const authorization = request.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return verifySupportToken(match ? match[1] : "", env, role);
}

export function isSameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch (error) {
    return false;
  }
}

export async function readJson(request) {
  const raw = await request.text();
  if (encoder.encode(raw).length > MAX_JSON_BYTES) throw new Error("payload_too_large");
  let value;
  try { value = JSON.parse(raw); } catch (error) { throw new Error("invalid_json"); }
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid_payload");
  return value;
}

export function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, maxLength);
}

export function validateCategory(value) {
  return ALLOWED_CATEGORIES.has(value) ? value : null;
}

export function detectDetailCategory(text) {
  const value = String(text || "");
  const rules = [
    ["アカウント", /アカウント|ログイン|ログアウト|PIN|データ|復元|消えた|消失|引き継ぎ/i],
    ["対戦", /対戦|バトル|CPU|先行|後攻|コイントス|マッチング/i],
    ["カード", /カード|ワザ|技|特性|効果|ダメージ|エネルギー/i],
    ["パック", /パック|開封|砂時計|排出|ポイント/i],
    ["交換", /交換|トレード/i],
    ["レイド", /レイド|協力戦|ボス|松本|宮川/i]
  ];
  return rules.find(([, pattern]) => pattern.test(value))?.[0] || "その他";
}

export function validateAttachment(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || value.length > Math.ceil(MAX_ATTACHMENT_BYTES * 4 / 3) + 128) {
    throw new Error("attachment_too_large");
  }
  const match = value.match(/^data:(image\\/(?:jpeg|png|webp));base64,((?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?)$/);
  if (!match || !match[2]) throw new Error("invalid_attachment");
  const mime = match[1];
  const encoded = match[2];
  const estimatedBytes = Math.floor(encoded.length * 3 / 4) - (encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0);
  if (estimatedBytes > MAX_ATTACHMENT_BYTES) throw new Error("attachment_too_large");
  let bytes;
  try {
    const binary = atob(encoded);
    bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  } catch (error) {
    throw new Error("invalid_attachment");
  }
  const isJpeg = mime === "image/jpeg" && bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = mime === "image/png" && bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  const isWebp = mime === "image/webp" && bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (!isJpeg && !isPng && !isWebp) throw new Error("invalid_attachment");
  return value;
}

export async function consumeRateLimit(db, key, limit, windowMs, now = Date.now()) {
  const cutoff = now - windowMs;
  const row = await db.prepare(
    "INSERT INTO support_rate_limits (scope_key, window_started_at, request_count) VALUES (?, ?, 1) " +
    "ON CONFLICT(scope_key) DO UPDATE SET " +
    "request_count = CASE WHEN support_rate_limits.window_started_at <= ? THEN 1 ELSE support_rate_limits.request_count + 1 END, " +
    "window_started_at = CASE WHEN support_rate_limits.window_started_at <= ? THEN ? ELSE support_rate_limits.window_started_at END " +
    "RETURNING request_count"
  ).bind(key, now, cutoff, cutoff, now).first();
  return Number(row?.request_count || 0) <= limit;
}

export function isValidTicketId(value) {
  return typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);
}

export function mapInputError(error) {
  const code = String(error?.message || "");
  if (code === "payload_too_large" || code === "attachment_too_large") return fail(code, "送信データまたは画像の容量が上限を超えています。", 413);
  if (code === "invalid_attachment") return fail(code, "添付できる画像はJPEG・PNG・WebP形式です。", 400);
  if (code === "invalid_json" || code === "invalid_payload") return fail(code, "送信内容を読み取れませんでした。", 400);
  return fail("invalid_request", "入力内容を確認してください。", 400);
}
