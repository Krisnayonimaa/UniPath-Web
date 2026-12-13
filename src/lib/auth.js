import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { jsonError } from "./http.js";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "./session-token.js";

const BCRYPT_ROUNDS = 10;

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
}

export async function verifyPassword(plainPassword, passwordHash) {
  if (!plainPassword || !passwordHash) {
    return false;
  }
  return bcrypt.compare(plainPassword, passwordHash);
}

export async function setSessionCookie(sessionData) {
  const token = signSessionToken(sessionData);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return token;
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(rawToken);
}

export async function requireSession() {
  const session = await getSession();
  if (!session) {
    return {
      session: null,
      errorResponse: jsonError(
        "Sesi kamu sudah berakhir atau belum masuk. Silakan login terlebih dahulu.",
        401
      ),
    };
  }
  return { session, errorResponse: null };
}

export async function requireStudent() {
  const { session, errorResponse } = await requireSession();
  if (errorResponse) {
    return { session: null, errorResponse };
  }
  return { session, errorResponse: null };
}

export async function requireAdmin() {
  const { session, errorResponse } = await requireSession();
  if (errorResponse) {
    return { session: null, errorResponse };
  }
  if (session.role !== "admin") {
    return {
      session: null,
      errorResponse: jsonError(
        "Halaman atau data ini hanya dapat diakses oleh admin.",
        403
      ),
    };
  }
  return { session, errorResponse: null };
}
