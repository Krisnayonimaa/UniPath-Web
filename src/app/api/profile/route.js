import { connectDB } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { normalizeInkfolkAvatarUrl } from "@/lib/avatar";
import { handleRouteError, jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { Portfolio, Profile, User } from "@/lib/models";
import { profileSchema } from "@/lib/validasi/profile";

export async function GET() {
  try {
    const { session, errorResponse } = await requireStudent();
    if (errorResponse) return errorResponse;

    await connectDB();

    const [user, profile, portfolio] = await Promise.all([
      User.findById(session.uid).select("-password_hash").lean(),
      Profile.findOne({ user_id: session.uid }).lean(),
      Portfolio.findOne({ user_id: session.uid }).lean(),
    ]);

    if (!user) {
      return jsonError("Akun tidak ditemukan.", 404);
    }

    const avatarSource = user.avatar_source || "inkfolk";
    const avatarUrl =
      avatarSource === "inkfolk"
        ? normalizeInkfolkAvatarUrl(
            user.avatar_url,
            user.avatar_seed || user.username,
            user.jenis_kelamin || ""
          )
        : user.avatar_url || "";

    return jsonOk({
      user: {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        role: user.role,
        consent_f7_at: user.consent_f7_at,
        jenis_kelamin: user.jenis_kelamin || "",
        avatar_seed: user.avatar_seed || "",
        avatar_url: avatarUrl,
        avatar_source: avatarSource,
      },
      profile: profile || null,
      portfolio: portfolio || null,
    });
  } catch (err) {
    return handleRouteError(
      "[API /profile GET]",
      err,
      "Gagal mengambil profil. Silakan coba lagi."
    );
  }
}

export async function PUT(request) {
  try {
    const { session, errorResponse } = await requireStudent();
    if (errorResponse) return errorResponse;

    const body = await request.json().catch(() => null);
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    await connectDB();

    const user = await User.findById(session.uid);
    if (!user) {
      return jsonError("Akun tidak ditemukan.", 404);
    }

    if (parsed.data.consent_f7 === true && !user.consent_f7_at) {
      user.consent_f7_at = new Date();
      await user.save();
    } else if (parsed.data.consent_f7 === false) {
      return jsonError(
        "Persetujuan penyimpanan data diperlukan sebelum menyimpan profil. Kamu tetap bisa membuka halaman publik dan data 133 prodi.",
        400
      );
    }

    const updateDoc = {
      user_id: session.uid,
      updated_at: new Date(),
    };
    if (parsed.data.sekolah) updateDoc.sekolah = parsed.data.sekolah;
    if (parsed.data.rapor_snbp) updateDoc.rapor_snbp = parsed.data.rapor_snbp;
    if (parsed.data.tka_kemendikdasmen) {
      updateDoc.tka_kemendikdasmen = parsed.data.tka_kemendikdasmen;
    }
    if (parsed.data.utbk_snbt) updateDoc.utbk_snbt = parsed.data.utbk_snbt;
    if (parsed.data.minat) updateDoc.minat = parsed.data.minat;

    const profile = await Profile.findOneAndUpdate(
      { user_id: session.uid },
      { $set: updateDoc },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    return jsonOk({
      message: "Profil berhasil disimpan.",
      profile,
    });
  } catch (err) {
    console.error("[API /profile PUT]", err);
    return jsonError("Gagal menyimpan profil. Silakan coba lagi.", 500);
  }
}
