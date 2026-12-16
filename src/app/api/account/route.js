import { connectDB } from "@/lib/db";
import { clearSessionCookie, requireSession, toUserJson, verifyPassword } from "@/lib/auth";
import { buildInkfolkAvatarUrl, pickRandomAvatar } from "@/lib/avatar";
import { destroyImageKitAsset } from "@/lib/imagekit";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import {
  Checkin,
  Portfolio,
  Profile,
  ShareLink,
  User,
} from "@/lib/models";
import { checkRateLimit } from "@/lib/rate-limit";
import { accountUpdateSchema } from "@/lib/validasi/auth";

export async function PATCH(request) {
  try {
    const { session, errorResponse } = await requireSession();
    if (errorResponse) return errorResponse;

    const rate = await checkRateLimit(`account-patch:${session.uid}`, { limit: 30, windowMs: 60 * 60 * 1000 });
    if (!rate.allowed) {
      return jsonError("Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.", 429);
    }

    const body = await request.json().catch(() => null);
    const parsed = accountUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    await connectDB();

    const user = await User.findById(session.uid);
    if (!user) {
      return jsonError("Akun tidak ditemukan.", 404);
    }

    const { username, jenis_kelamin, acak_avatar } = parsed.data;
    if (username !== undefined) {
      user.username = username;
    }

    const nextGender =
      jenis_kelamin !== undefined ? jenis_kelamin : user.jenis_kelamin || "";
    const genderChanged =
      jenis_kelamin !== undefined && jenis_kelamin !== (user.jenis_kelamin || "");
    user.jenis_kelamin = nextGender;

    const oldPublicId = user.avatar_public_id || "";
    let switchedToInkfolk = false;

    if (acak_avatar || !user.avatar_url) {
      const nextAvatar = pickRandomAvatar(nextGender, user.username);
      user.avatar_seed = nextAvatar.avatar_seed;
      user.avatar_url = nextAvatar.avatar_url;
      user.avatar_public_id = "";
      user.avatar_source = "inkfolk";
      switchedToInkfolk = true;
    } else if (genderChanged) {
      user.avatar_url = buildInkfolkAvatarUrl(
        user.avatar_seed || user.username,
        nextGender
      );
      user.avatar_public_id = "";
      user.avatar_source = "inkfolk";
      switchedToInkfolk = true;
    }

    await user.save();

    if (switchedToInkfolk && oldPublicId) {
      await destroyImageKitAsset(oldPublicId);
    }

    return jsonOk({
      user: toUserJson(user),
    });
  } catch (err) {
    console.error("[API /account PATCH]", err);
    return jsonError("Gagal memperbarui profil akun. Silakan coba lagi.", 500);
  }
}

export async function DELETE(request) {
  try {
    const { session, errorResponse } = await requireSession();
    if (errorResponse) return errorResponse;

    // Sesi yang dicuri saja tidak cukup untuk menghapus akun: wajib kata sandi.
    const rate = await checkRateLimit(`account-delete:${session.uid}`, {
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return jsonError("Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.", 429);
    }
    const body = await request.json().catch(() => null);
    const password = typeof body?.password === "string" ? body.password : "";

    await connectDB();
    const pemilik = await User.findById(session.uid).select("+password_hash").lean();
    if (!pemilik || !(await verifyPassword(password, pemilik.password_hash))) {
      return jsonError("Kata sandi belum cocok.", 403);
    }

    const userId = session.uid;
    const existingUser = await User.findById(userId)
      .select("avatar_public_id")
      .lean();
    if (existingUser?.avatar_public_id) {
      await destroyImageKitAsset(existingUser.avatar_public_id);
    }

    // User dihapus terakhir: bila satu penghapusan gagal, siswa masih bisa login dan mengulang.
    await Promise.all([
      Profile.deleteMany({ user_id: userId }),
      Portfolio.deleteMany({ user_id: userId }),
      Checkin.deleteMany({ user_id: userId }),
      ShareLink.deleteMany({ user_id: userId }),
    ]);
    await User.deleteOne({ _id: userId });

    await clearSessionCookie();

    return jsonOk({
      message: "Akun dan seluruh data pribadimu telah dihapus permanen.",
    });
  } catch (err) {
    console.error("[API /account DELETE]", err);
    return jsonError("Gagal menghapus akun. Silakan coba lagi.", 500);
  }
}
