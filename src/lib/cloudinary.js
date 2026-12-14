import crypto from "crypto";

export const ALLOWED_AVATAR_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

export function isCloudinaryConfigured(env = process.env) {
  return Boolean(
    String(env.CLOUDINARY_CLOUD_NAME || "").trim() &&
      String(env.CLOUDINARY_API_KEY || "").trim() &&
      String(env.CLOUDINARY_API_SECRET || "").trim()
  );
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

/**
 * Sisipkan transformasi CDN Cloudinary agar avatar 256x256 terpotong rapi & ringan (q_auto,f_auto).
 */
export function buildOptimizedAvatarUrl(secureUrl) {
  const url = String(secureUrl || "").trim();
  const marker = "/image/upload/";
  const idx = url.indexOf(marker);
  if (idx === -1) return url;
  const after = url.slice(idx + marker.length);
  if (after.startsWith("c_fill,")) return url;
  return `${url.slice(0, idx + marker.length)}c_fill,g_face,w_256,h_256,q_auto,f_auto/${after}`;
}

export function signCloudinaryParams(params, apiSecret) {
  const payload = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto
    .createHash("sha1")
    .update(`${payload}${apiSecret}`)
    .digest("hex");
}

export async function uploadAvatarToCloudinary(
  buffer,
  mimeType,
  { folder = "unipath/avatars", env = process.env, fetchImpl = fetch } = {}
) {
  const cloudName = String(env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = String(env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = String(env.CLOUDINARY_API_SECRET || "").trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("CLOUDINARY_NOT_CONFIGURED");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signCloudinaryParams({ folder, timestamp }, apiSecret);
  const dataUri = `data:${mimeType};base64,${Buffer.from(buffer).toString("base64")}`;

  const form = new FormData();
  form.append("file", dataUri);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);

  const res = await fetchImpl(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: "POST", body: form }
  );

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.secure_url) {
    throw new Error(json?.error?.message || "Gagal mengunggah foto ke Cloudinary.");
  }

  return {
    public_id: json.public_id || "",
    avatar_url: buildOptimizedAvatarUrl(json.secure_url),
  };
}

export async function destroyCloudinaryAsset(
  publicId,
  { env = process.env, fetchImpl = fetch } = {}
) {
  const cleanId = String(publicId || "").trim();
  const cloudName = String(env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = String(env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = String(env.CLOUDINARY_API_SECRET || "").trim();

  if (!cleanId || !cloudName || !apiKey || !apiSecret) return false;

  try {
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signCloudinaryParams(
      { public_id: cleanId, timestamp },
      apiSecret
    );

    const form = new FormData();
    form.append("public_id", cleanId);
    form.append("api_key", apiKey);
    form.append("timestamp", String(timestamp));
    form.append("signature", signature);

    const res = await fetchImpl(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`,
      { method: "POST", body: form }
    );
    return res.ok;
  } catch {
    return false;
  }
}
