import { connectDB } from "@/lib/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { normalizeInkfolkAvatarUrl, pickRandomAvatar } from "@/lib/avatar";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { Portfolio, Profile, User } from "@/lib/models";
import { checkRateLimit } from "@/lib/rate-limit";
import { masukSchema } from "@/lib/validasi/auth";

const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = masukSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    const email = parsed.data.email.toLowerCase();
    // IP hanya dari header yang dipasang platform (Vercel), bukan XFF pertama dari klien.
    const ipKey =
      request.headers.get("x-real-ip") ||
      request.headers.get("x-vercel-forwarded-for")?.split(",").pop()?.trim() ||
      "global";
    const rate = checkRateLimit(`login:${ipKey}:${email}`, {
      limit: LOGIN_LIMIT,
      windowMs: LOGIN_WINDOW_MS,
    });

    if (!rate.allowed) {
      return jsonError(
        "Terlalu banyak percobaan masuk. Tunggu beberapa menit lalu coba lagi.",
        429
      );
    }

    await connectDB();

    const user = await User.findOne({ email }).select("+password_hash");
    if (!user) {
      return jsonError("Email atau kata sandi belum cocok.", 401);
    }

    const valid = await verifyPassword(parsed.data.password, user.password_hash);
    if (!valid) {
      return jsonError("Email atau kata sandi belum cocok.", 401);
    }

    if (!user.avatar_url) {
      const assigned = pickRandomAvatar(user.jenis_kelamin || "", user.username);
      user.avatar_seed = assigned.avatar_seed;
      user.avatar_url = assigned.avatar_url;
      user.avatar_source = "inkfolk";
      await user.save();
    } else if ((user.avatar_source || "inkfolk") === "inkfolk") {
      const normalized = normalizeInkfolkAvatarUrl(
        user.avatar_url,
        user.avatar_seed || user.username,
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
      user: {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        role: user.role,
        consent_f7_at: user.consent_f7_at,
        jenis_kelamin: user.jenis_kelamin || "",
        avatar_seed: user.avatar_seed || "",
        avatar_url: user.avatar_url || "",
        avatar_source: user.avatar_source || "inkfolk",
      },
      onboarding_complete,
      next_step,
    });
  } catch (err) {
    console.error("[API /auth/masuk]", err);
    return jsonError("Terjadi kendala saat masuk. Silakan coba lagi.", 500);
  }
}
