import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import {
  destroyCloudinaryAsset,
  isCloudinaryConfigured,
  uploadAvatarToCloudinary,
  validateAvatarFile,
} from "@/lib/cloudinary";
import { jsonError, jsonOk } from "@/lib/http";
import { User } from "@/lib/models";

export async function POST(request) {
  try {
    const { session, errorResponse } = await requireSession();
    if (errorResponse) return errorResponse;

    if (!isCloudinaryConfigured()) {
      return jsonError(
        "Penyimpanan foto Cloudinary belum aktif di server. Tambahkan CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET.",
        503
      );
    }

    const formData = await request.formData().catch(() => null);
    const file = formData ? formData.get("file") : null;
    if (!file || typeof file.arrayBuffer !== "function") {
      return jsonError("Pilih file foto dari perangkatmu terlebih dahulu.", 400);
    }

    const validation = validateAvatarFile({
      type: file.type,
      size: file.size,
    });
    if (!validation.ok) {
      return jsonError(validation.error, 400);
    }

    await connectDB();

    const user = await User.findById(session.uid);
    if (!user) {
      return jsonError("Akun tidak ditemukan.", 404);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadAvatarToCloudinary(buffer, file.type);

    const oldPublicId = user.avatar_public_id || "";
    user.avatar_url = uploaded.avatar_url;
    user.avatar_public_id = uploaded.public_id;
    user.avatar_source = "cloudinary";
    await user.save();

    if (oldPublicId && oldPublicId !== uploaded.public_id) {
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
        avatar_source: user.avatar_source || "cloudinary",
      },
    });
  } catch (err) {
    console.error("[API /account/avatar POST]", err);
    return jsonError(
      err?.message === "CLOUDINARY_NOT_CONFIGURED"
        ? "Penyimpanan foto Cloudinary belum dikonfigurasi."
        : "Gagal mengunggah foto profil. Coba lagi beberapa saat.",
      500
    );
  }
}
