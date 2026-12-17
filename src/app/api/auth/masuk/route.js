import { connectDB } from "@/lib/db";
import { setSessionCookie, toUserJson, verifyPassword } from "@/lib/auth";
import { normalizeInkfolkAvatarUrl, pickRandomAvatar } from "@/lib/avatar";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { Portfolio, Profile, User } from "@/lib/models";
import { checkRateLimit, getClientIp, isRateLimited } from "@/lib/rate-limit";
import { masukSchema } from "@/lib/validasi/auth";

const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
// Hanya percobaan GAGAL yang dihitung: satu Wi-Fi berisi banyak siswa satu sekolah yang login benar tidak ikut terkunci.
const GAGAL_PER_EMAIL = 10; // tebakan terdistribusi dari banyak IP ke satu akun
const GAGAL_PER_IP = 30; // password spraying satu IP ke banyak email

async function catatGagal(ipKey, email) {
  await Promise.all([
    checkRateLimit(`login-gagal-email:${email}`, { limit: GAGAL_PER_EMAIL, windowMs: LOGIN_WINDOW_MS }),
    checkRateLimit(`login-gagal-ip:${ipKey}`, { limit: GAGAL_PER_IP, windowMs: LOGIN_WINDOW_MS }),
  ]);
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = masukSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    const email = parsed.data.email.toLowerCase();
    const ipKey = getClientIp(request, "global");
    const rate = await checkRateLimit(`login:${ipKey}:${email}`, {
      limit: LOGIN_LIMIT,
      windowMs: LOGIN_WINDOW_MS,
    });

    if (!rate.allowed) {
      return jsonError(
        "Terlalu banyak percobaan masuk. Tunggu beberapa menit lalu coba lagi.",
        429
      );
    }

    const [emailTerkunci, ipTerkunci] = await Promise.all([
      isRateLimited(`login-gagal-email:${email}`, GAGAL_PER_EMAIL),
      isRateLimited(`login-gagal-ip:${ipKey}`, GAGAL_PER_IP),
    ]);
    if (emailTerkunci || ipTerkunci) {
      return jsonError(
        "Terlalu banyak percobaan masuk yang belum cocok. Tunggu 15 menit lalu coba lagi.",
        429
      );
    }

    await connectDB();

    const user = await User.findOne({ email }).select("+password_hash");
    if (!user) {
      await catatGagal(ipKey, email);
      return jsonError("Email atau kata sandi belum cocok.", 401);
    }

    const valid = await verifyPassword(parsed.data.password, user.password_hash);
    if (!valid) {
      await catatGagal(ipKey, email);
      return jsonError("Email atau kata sandi belum cocok.", 401);
    }

    if (!user.avatar_url) {
      const assigned = pickRandomAvatar(user.jenis_kelamin || "");
      user.avatar_seed = assigned.avatar_seed;
      user.avatar_url = assigned.avatar_url;
      user.avatar_source = "inkfolk";
      await user.save();
    } else if ((user.avatar_source || "inkfolk") === "inkfolk") {
      const normalized = normalizeInkfolkAvatarUrl(
        user.avatar_url,
        user.avatar_seed,
        user.jenis_kelamin || ""
      );
      if (normalized !== user.avatar_url) {
        user.avatar_url = normalized;
        await user.save();
      }
    }

    await setSessionCookie({ uid: user._id.toString(), role: user.role, sv: user.sesi_versi ?? 0 });

    let next_step = "/admin";
    let onboarding_complete = true;
    if (user.role !== "admin") {
      const [hasProfile, hasPortfolio] = await Promise.all([
        Profile.exists({ user_id: user._id }),
        Portfolio.exists({ user_id: user._id }),
      ]);
      onboarding_complete = Boolean(hasProfile && hasPortfolio);
      next_step = !hasProfile
        ? "/persetujuan"
        : !hasPortfolio
          ? "/pilih-prodi"
          : "/dashboard";
    }

    return jsonOk({
      user: toUserJson(user),
      onboarding_complete,
      next_step,
    });
  } catch (err) {
    console.error("[API /auth/masuk]", err);
    return jsonError("Terjadi kendala saat masuk. Silakan coba lagi.", 500);
  }
}
