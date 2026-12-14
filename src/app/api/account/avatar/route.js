import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import {
  destroyImageKitAsset,
  isImageKitConfigured,
  uploadAvatarToImageKit,
  validateAvatarFile,
} from "@/lib/imagekit";
import { jsonError, jsonOk } from "@/lib/http";
import { User } from "@/lib/models";

export async function POST(request) {
  try {
    const { session, errorResponse } = await requireSession();
    if (errorResponse) return errorResponse;

    if (!isImageKitConfigured()) {
      return jsonError(
        "Penyimpanan foto ImageKit belum aktif di server. Tambahkan IMAGEKIT_PRIVATE_KEY.",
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
    const uploaded = await uploadAvatarToImageKit(buffer, file.type, {
      fileName: `avatar-${user._id.toString()}`,
    });

    const oldFileId = user.avatar_public_id || "";
    user.avatar_url = uploaded.avatar_url;
    user.avatar_public_id = uploaded.file_id;
    user.avatar_source = "imagekit";
    await user.save();

    if (oldFileId && oldFileId !== uploaded.file_id) {
      await destroyImageKitAsset(oldFileId);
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
        avatar_source: user.avatar_source || "imagekit",
      },
    });
  } catch (err) {
    console.error("[API /account/avatar POST]", err);
    return jsonError(
      err?.message === "IMAGEKIT_NOT_CONFIGURED"
        ? "Penyimpanan foto ImageKit belum dikonfigurasi."
        : "Gagal mengunggah foto profil. Coba lagi beberapa saat.",
      500
    );
  }
}
