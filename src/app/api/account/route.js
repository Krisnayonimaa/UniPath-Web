import { connectDB } from "@/lib/db";
import { clearSessionCookie, requireSession } from "@/lib/auth";
import { buildInkfolkAvatarUrl, pickRandomAvatar } from "@/lib/avatar";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import {
  Checkin,
  Portfolio,
  Profile,
  ShareLink,
  User,
} from "@/lib/models";
import { accountUpdateSchema } from "@/lib/validasi/auth";

export async function PATCH(request) {
  try {
    const { session, errorResponse } = await requireSession();
    if (errorResponse) return errorResponse;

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
      await destroyCloudinaryAsset(oldPublicId);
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
    });
  } catch (err) {
    console.error("[API /account PATCH]", err);
    return jsonError("Gagal memperbarui profil akun. Silakan coba lagi.", 500);
  }
}

export async function DELETE() {
  try {
    const { session, errorResponse } = await requireSession();
    if (errorResponse) return errorResponse;

    await connectDB();

    const userId = session.uid;
    const existingUser = await User.findById(userId)
      .select("avatar_public_id")
      .lean();
    if (existingUser?.avatar_public_id) {
      await destroyCloudinaryAsset(existingUser.avatar_public_id);
    }

    await Promise.all([
      Profile.deleteMany({ user_id: userId }),
      Portfolio.deleteMany({ user_id: userId }),
      Checkin.deleteMany({ user_id: userId }),
      ShareLink.deleteMany({ user_id: userId }),
      User.deleteOne({ _id: userId }),
    ]);

    await clearSessionCookie();

    return jsonOk({
      message: "Akun dan seluruh data pribadimu telah dihapus permanen.",
    });
  } catch (err) {
    console.error("[API /account DELETE]", err);
    return jsonError("Gagal menghapus akun. Silakan coba lagi.", 500);
  }
}
