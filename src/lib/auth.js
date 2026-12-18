import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { jsonError } from "./http.js";
import { connectDB } from "./db.js";
import { User } from "./models/index.js";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  isSessionCurrent,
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

/**
 * Bentuk data akun yang aman dikirim ke klien (tanpa password_hash dan sesi_versi).
 */
export function toUserJson(user) {
  return {
    id: user._id.toString(),
    email: user.email,
    username: user.username,
    role: user.role,
    consent_f7_at: user.consent_f7_at,
    jenis_kelamin: user.jenis_kelamin || "",
    avatar_seed: user.avatar_seed || "",
    avatar_url: user.avatar_url || "",
    avatar_source: user.avatar_source || "inkfolk",
  };
}

export async function prepareSessionCookie(sessionData) {
  const token = signSessionToken(sessionData);
  const cookieStore = await cookies();
  return () => {
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return token;
  };
}

export async function setSessionCookie(sessionData) {
  const commitSession = await prepareSessionCookie(sessionData);
  return commitSession();
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  // Logout menaikkan sesi_versi di DB: semua token lama user ini mati di instance mana pun.
  const parsed = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (parsed?.uid) {
    try {
      await connectDB();
      await User.updateOne({ _id: parsed.uid }, { $inc: { sesi_versi: 1 } });
    } catch {
      // Cookie tetap dihapus; token lama terburuk berlaku sampai kedaluwarsa.
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(rawToken);
}

export async function requireSession() {
  const session = await getSession();
  const sesiDitolak = {
    session: null,
    errorResponse: jsonError(
      "Sesi kamu sudah berakhir atau belum masuk. Silakan login terlebih dahulu.",
      401
    ),
  };
  if (!session) {
    return sesiDitolak;
  }
  // Akun terhapus dan token pra-logout (sesi_versi lama) harus ikut mati, bukan hanya tanda tangan.
  try {
    await connectDB();
    const user = await User.findById(session.uid).select("-password_hash").lean();
    if (!isSessionCurrent(session, user)) {
      return sesiDitolak;
    }
    return { session, user, errorResponse: null };
  } catch (err) {
    if (err?.name !== "CastError") {
      return {
        session: null,
        errorResponse: jsonError("Layanan sedang bermasalah. Coba lagi sebentar.", 500),
      };
    }
    return sesiDitolak;
  }
}

export async function requireStudent() {
  const { session, user, errorResponse } = await requireSession();
  if (errorResponse) {
    return { session: null, user: null, errorResponse };
  }
  if (user.role !== "student") {
    return {
      session: null,
      user: null,
      errorResponse: jsonError(
        "Halaman atau data ini hanya dapat diakses oleh siswa.",
        403
      ),
    };
  }
  return { session, user, errorResponse: null };
}

export async function requireAdmin() {
  const { session, user, errorResponse } = await requireSession();
  if (errorResponse) {
    return { session: null, user: null, errorResponse };
  }
  if (user.role !== "admin") {
    return {
      session: null,
      user: null,
      errorResponse: jsonError(
        "Halaman atau data ini hanya dapat diakses oleh admin.",
        403
      ),
    };
  }
  return { session, user, errorResponse: null };
}
