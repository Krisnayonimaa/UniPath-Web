export const ALLOWED_AVATAR_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

export function isImageKitConfigured(env = process.env) {
  return Boolean(String(env.IMAGEKIT_PRIVATE_KEY || "").trim());
}

export function validateAvatarFile({ type = "", size = 0 } = {}) {
  const mime = String(type || "").toLowerCase();
  if (!ALLOWED_AVATAR_MIME.has(mime)) {
    return {
      ok: false,
      error: "Format foto harus JPG, PNG, atau WebP.",
    };
  }
  if (!Number.isFinite(size) || size <= 0) {
    return { ok: false, error: "File foto kosong." };
  }
  if (size > MAX_AVATAR_BYTES) {
    return {
      ok: false,
      error: "Ukuran foto maksimal 2 MB agar halaman tetap cepat.",
    };
  }
  return { ok: true };
}

export function buildImageKitAuthHeader(privateKey) {
  const encoded = Buffer.from(`${String(privateKey || "").trim()}:`).toString("base64");
  return `Basic ${encoded}`;
}

/**
 * Tambahkan transformasi ImageKit CDN agar avatar 256x256 terpotong fokus wajah & ringan (q-auto,f-auto).
 */
export function buildOptimizedAvatarUrl(rawUrl) {
  const url = String(rawUrl || "").trim();
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (!parsed.searchParams.has("tr")) {
      parsed.searchParams.set("tr", "w-256,h-256,fo-face,q-auto,f-auto");
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

export async function uploadAvatarToImageKit(
  buffer,
  mimeType,
  {
    fileName = "avatar-siswa",
    folder = "/unipath/avatars",
    env = process.env,
    fetchImpl = fetch,
  } = {}
) {
  const privateKey = String(env.IMAGEKIT_PRIVATE_KEY || "").trim();
  if (!privateKey) {
    throw new Error("IMAGEKIT_NOT_CONFIGURED");
  }

  const ext =
    mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
  const dataUri = `data:${mimeType};base64,${Buffer.from(buffer).toString("base64")}`;

  const form = new FormData();
  form.append("file", dataUri);
  form.append("fileName", `${fileName}.${ext}`);
  form.append("folder", folder);
  form.append("useUniqueFileName", "true");

  const res = await fetchImpl("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: {
      Authorization: buildImageKitAuthHeader(privateKey),
    },
    body: form,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.url) {
    throw new Error(json?.message || "Gagal mengunggah foto ke ImageKit.");
  }

  return {
    file_id: json.fileId || "",
    avatar_url: buildOptimizedAvatarUrl(json.url),
  };
}

export async function destroyImageKitAsset(
  fileId,
  { env = process.env, fetchImpl = fetch } = {}
) {
  const cleanId = String(fileId || "").trim();
  const privateKey = String(env.IMAGEKIT_PRIVATE_KEY || "").trim();
  if (!cleanId || !privateKey) return false;

  try {
    const res = await fetchImpl(
      `https://api.imagekit.io/v1/files/${encodeURIComponent(cleanId)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: buildImageKitAuthHeader(privateKey),
        },
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}
