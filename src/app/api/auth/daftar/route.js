import { connectDB } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { pickRandomAvatar } from "@/lib/avatar";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { User } from "@/lib/models";
import { checkRateLimit } from "@/lib/rate-limit";
import { daftarSchema } from "@/lib/validasi/auth";

const DAFTAR_LIMIT = 5;
const DAFTAR_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = daftarSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    const email = parsed.data.email.toLowerCase();
    const rate = checkRateLimit(`daftar:${email}`, {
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
        user: {
          id: created._id.toString(),
          email: created.email,
          username: created.username,
          role: created.role,
          consent_f7_at: created.consent_f7_at,
          jenis_kelamin: created.jenis_kelamin || "",
          avatar_seed: created.avatar_seed || "",
          avatar_url: created.avatar_url || "",
          avatar_source: created.avatar_source || "inkfolk",
        },
      },
      201
    );
  } catch (err) {
    console.error("[API /auth/daftar]", err);
    return jsonError("Terjadi kendala saat mendaftarkan akun. Coba lagi.", 500);
  }
}
