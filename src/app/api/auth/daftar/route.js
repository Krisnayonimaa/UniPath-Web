import { connectDB } from "@/lib/db";
import { hashPassword, setSessionCookie, toUserJson } from "@/lib/auth";
import { pickRandomAvatar } from "@/lib/avatar";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { User } from "@/lib/models";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { daftarSchema } from "@/lib/validasi/auth";

const DAFTAR_LIMIT = 5;
const DAFTAR_WINDOW_MS = 15 * 60 * 1000;
const DAFTAR_IP_LIMIT = 10;
const DAFTAR_IP_WINDOW_MS = 60 * 60 * 1000;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = daftarSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    // Batas per email saja bisa diakali dengan email acak: batasi juga per IP.
    const rateIp = await checkRateLimit(`daftar-ip:${getClientIp(request, "global")}`, {
      limit: DAFTAR_IP_LIMIT,
      windowMs: DAFTAR_IP_WINDOW_MS,
    });
    if (!rateIp.allowed) {
      return jsonError(
        "Terlalu banyak pendaftaran dari jaringan ini. Coba lagi dalam satu jam.",
        429
      );
    }

    const email = parsed.data.email.toLowerCase();
    const rate = await checkRateLimit(`daftar:${email}`, {
      limit: DAFTAR_LIMIT,
      windowMs: DAFTAR_WINDOW_MS,
    });
    if (!rate.allowed) {
      return jsonError(
        "Terlalu banyak percobaan daftar. Tunggu beberapa menit lalu coba lagi.",
        429
      );
    }

    await connectDB();
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return jsonError(
        "Email ini sudah terdaftar. Silakan masuk dengan akun tersebut.",
        409
      );
    }

    const jenis_kelamin = parsed.data.jenis_kelamin || "";
    const { avatar_seed, avatar_url } = pickRandomAvatar(
      jenis_kelamin,
      parsed.data.username
    );

    const password_hash = await hashPassword(parsed.data.password);
    const created = await User.create({
      email,
      username: parsed.data.username,
      password_hash,
      role: "student",
      consent_f7_at: parsed.data.setuju_f7 ? new Date() : null,
      jenis_kelamin,
      avatar_seed,
      avatar_url,
      avatar_source: "inkfolk",
    });

    await setSessionCookie({ uid: created._id.toString(), role: created.role, sv: created.sesi_versi ?? 0 });

    return jsonOk(
      {
        user: toUserJson(created),
      },
      201
    );
  } catch (err) {
    // Dua klik daftar bersamaan: keduanya lolos findOne, yang kedua kena unique index email.
    if (err?.code === 11000) {
      return jsonError(
        "Email ini sudah terdaftar. Silakan masuk dengan akun tersebut.",
        409
      );
    }
    console.error("[API /auth/daftar]", err);
    return jsonError("Terjadi kendala saat mendaftarkan akun. Coba lagi.", 500);
  }
}
