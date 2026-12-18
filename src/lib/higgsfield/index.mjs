import { createHiggsfieldClient } from "@higgsfield/client/v2";

export function isHiggsfieldConfigured(env = process.env) {
  return /^[^:\s]+:[^:\s]+$/.test(String(env.HF_CREDENTIALS || "").trim());
}

/** Hanya untuk Node.js/server. SDK menolak pemakaian di browser. */
export function getHiggsfieldClient(env = process.env, sdkOptions = {}) {
  if (!isHiggsfieldConfigured(env)) {
    throw new Error(
      "Isi HF_CREDENTIALS di .env.local dengan format key-id:key-secret sebelum memakai Higgsfield.",
    );
  }

  return createHiggsfieldClient({
    timeout: 120_000,
    maxPollTime: 600_000,
    // Pengiriman berbayar tidak diulang otomatis saat respons jaringan hilang.
    maxRetries: 0,
    ...sdkOptions,
    credentials: env.HF_CREDENTIALS.trim(),
  });
}

/** Endpoint dan input mengikuti dokumentasi model; tidak ada daftar model tetap. */
export async function generateHiggsfield(
  { model, input, withPolling = true },
  { env = process.env, sdkOptions = {} } = {},
) {
  if (
    typeof model !== "string" ||
    !/^\/?[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9._-]+)*$/.test(model) ||
    model.split("/").some((part) => part === "." || part === "..")
  ) {
    throw new Error("Model harus berupa path endpoint Higgsfield, bukan URL lengkap.");
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Input model harus berupa objek JSON.");
  }
  if (typeof withPolling !== "boolean") {
    throw new Error("withPolling harus berupa boolean.");
  }

  const client = getHiggsfieldClient(env, sdkOptions);
  return client.subscribe(model, { input, withPolling });
}
