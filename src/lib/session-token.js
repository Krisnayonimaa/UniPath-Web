import crypto from "node:crypto";

export const SESSION_COOKIE_NAME = "unipath_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari

const DEV_FALLBACK_SECRET = "unipath-dev-only-session-secret-min-32-chars";
let warnedDevSecret = false;

// shortcut: daftar sid tercabut in-memory per proses (1 proses VPS); pindah ke DB bila scale-out.
const revokedSids = new Map();

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET wajib diatur di produksi dengan panjang minimal 32 karakter."
    );
  }
  if (!warnedDevSecret) {
    warnedDevSecret = true;
    console.warn(
      "[UniPath] Peringatan: memakai SESSION_SECRET default untuk pengembangan lokal."
    );
  }
  return DEV_FALLBACK_SECRET;
}

function toBase64Url(input) {
  return Buffer.from(input, "utf8").toString("base64url");
}

function fromBase64Url(input) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function signData(encodedPayload, secret) {
  return crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

/**
 * Membuat token sesi bertanda tangan HMAC-SHA256.
 */
export function signSessionToken({ uid, role, sid }) {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    uid: String(uid),
    role: role === "admin" ? "admin" : "student",
    sid: sid || crypto.randomBytes(12).toString("hex"),
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  const signature = signData(encoded, getSessionSecret());
  return `${encoded}.${signature}`;
}

/**
 * Memverifikasi tanda tangan HMAC-SHA256 dan masa berlaku token sesi.
 */
export function verifySessionToken(token) {
  if (!token || typeof token !== "string") {
    return null;
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) {
    return null;
  }

  const expectedSig = signData(encoded, getSessionSecret());
  const bufProvided = Buffer.from(providedSig, "utf8");
  const bufExpected = Buffer.from(expectedSig, "utf8");
  if (
    bufProvided.length !== bufExpected.length ||
    !crypto.timingSafeEqual(bufProvided, bufExpected)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(fromBase64Url(encoded));
    const nowSec = Math.floor(Date.now() / 1000);
    if (!parsed?.uid || !parsed?.exp || parsed.exp < nowSec) {
      return null;
    }
    const revokedExp = parsed.sid ? revokedSids.get(parsed.sid) : null;
    if (revokedExp) {
      if (revokedExp > nowSec) return null;
      revokedSids.delete(parsed.sid);
    }
    return parsed;
  } catch {
    return null;
  }
}

/** Mencabut satu sesi (logout): sid-nya ditolak verifySessionToken sampai token kedaluwarsa. */
export function revokeSessionToken(token) {
  const parsed = verifySessionToken(token);
  if (!parsed?.sid) return false;
  if (revokedSids.size > 1000) {
    const nowSec = Math.floor(Date.now() / 1000);
    for (const [sid, exp] of revokedSids) {
      if (exp <= nowSec) revokedSids.delete(sid);
    }
  }
  revokedSids.set(parsed.sid, parsed.exp);
  return true;
}
