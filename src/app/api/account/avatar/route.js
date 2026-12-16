import { connectDB } from "@/lib/db";
import { requireSession, toUserJson } from "@/lib/auth";
import {
  destroyImageKitAsset,
  isImageKitConfigured,
  MAX_AVATAR_BYTES,
  uploadAvatarToImageKit,
  validateAvatarFile,
} from "@/lib/imagekit";
import { jsonError, jsonOk } from "@/lib/http";
import { User } from "@/lib/models";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_BODY_BYTES = MAX_AVATAR_BYTES + 64 * 1024; // file + overhead multipart

function isGambarValid(buf) {
  const h = buf.subarray(0, 12);
  return (
    (h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff) || // JPEG
    h.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) || // PNG
    (h.subarray(0, 4).toString("latin1") === "RIFF" && h.subarray(8, 12).toString("latin1") === "WEBP")
  );
}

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

    const rate = await checkRateLimit(`avatar:${session.uid}`, {
      limit: 5,
      windowMs: 60 * 60 * 1000,
    });
    if (!rate.allowed) {
      return jsonError("Terlalu sering mengganti foto. Coba lagi nanti.", 429);
    }

    // Tolak sebelum formData() membaca seluruh body ke memori.
    const panjang = Number(request.headers.get("content-length"));
    if (!Number.isFinite(panjang) || panjang <= 0 || panjang > MAX_BODY_BYTES) {
      return jsonError("Ukuran foto maksimal 2 MB agar halaman tetap cepat.", 413);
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
    if (!isGambarValid(buffer)) {
      return jsonError("Format foto harus JPG, PNG, atau WebP.", 400);
    }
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
      user: toUserJson(user),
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
