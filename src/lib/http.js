import { unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";

/**
 * Mengembalikan respons JSON sukses terstandar.
 */
export function jsonOk(data, status = 200) {
  return NextResponse.json(data, { status });
}

/**
 * Mengembalikan respons galat terstandar { error: "pesan untuk manusia" }.
 */
export function jsonError(message, status = 400, extra = undefined) {
  const payload = extra ? { error: message, ...extra } : { error: message };
  return NextResponse.json(payload, { status });
}

/**
 * Menangani galat tak terduga di Route Handler sambil meneruskan sinyal internal Next.js.
 */
export function handleRouteError(label, err, userMessage) {
  unstable_rethrow(err);
  console.error(label, err);
  return jsonError(userMessage, 500);
}

/**
 * Mengubah hasil validasi Zod menjadi respons galat 400 yang ramah pengguna.
 */
export function jsonZodError(zodError) {
  const fieldErrors = {};
  for (const issue of zodError.issues || []) {
    const key = issue.path?.length ? issue.path.join(".") : "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  const firstMessage =
    zodError.issues?.[0]?.message ||
    "Beberapa isian belum sesuai. Mohon periksa kembali.";
  return jsonError(firstMessage, 400, { fields: fieldErrors });
}
