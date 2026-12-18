import { randomUUID } from "node:crypto";
import { unstable_rethrow } from "next/navigation";
import { connectDB } from "@/lib/db";
import { hashPassword, prepareSessionCookie, toUserJson } from "@/lib/auth";
import { pickRandomAvatar } from "@/lib/avatar";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { User } from "@/lib/models";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { daftarSchema } from "@/lib/validasi/auth";

const DAFTAR_LIMIT = 5;
const DAFTAR_WINDOW_MS = 15 * 60 * 1000;
const DAFTAR_IP_LIMIT = 10;
const DAFTAR_IP_WINDOW_MS = 60 * 60 * 1000;
const EMAIL_TERDAFTAR = "Email ini sudah terdaftar. Silakan masuk dengan akun tersebut.";

export async function POST(request) {
  let tahap = "validasi";
  try {
    const body = await request.json().catch((error) => {
      if (!(error instanceof SyntaxError)) throw error;
      return null;
    });
    if (body === null) {
      return jsonError("Data pendaftaran tidak valid. Isi kembali formulir daftar.", 400);
    }
    const parsed = daftarSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    // Batas per email saja bisa diakali dengan email acak: batasi juga per IP.
    tahap = "rate_limit_ip";
    const rateIp = await checkRateLimit(`daftar-ip:${getClientIp(request, "global")}`, {
      limit: DAFTAR_IP_LIMIT,
      windowMs: DAFTAR_IP_WINDOW_MS,
    });
    if (!rateIp.allowed) {
      return jsonError(
        "Terlalu banyak pendaftaran dari jaringan ini. Coba lagi dalam satu jam.",
        429
      );
    }

    const email = parsed.data.email.toLowerCase();
    tahap = "rate_limit_email";
    const rate = await checkRateLimit(`daftar:${email}`, {
      limit: DAFTAR_LIMIT,
      windowMs: DAFTAR_WINDOW_MS,
    });
    if (!rate.allowed) {
      return jsonError(
        "Terlalu banyak percobaan daftar. Tunggu beberapa menit lalu coba lagi.",
        429
      );
    }

    tahap = "koneksi_mongodb";
    await connectDB();
    tahap = "cek_email";
    const existing = await User.exists({ email });
    if (existing) {
      return jsonError(EMAIL_TERDAFTAR, 409, { fields: { email: EMAIL_TERDAFTAR } });
    }

    const jenis_kelamin = parsed.data.jenis_kelamin || "";
    tahap = "siapkan_akun";
    const { avatar_seed, avatar_url } = pickRandomAvatar(jenis_kelamin);

    const password_hash = await hashPassword(parsed.data.password);
    const user = new User({
      email,
      username: parsed.data.username,
      password_hash,
      role: "student",
      consent_f7_at: new Date(),
      jenis_kelamin,
      avatar_seed,
      avatar_url,
      avatar_source: "inkfolk",
    });

    // Siapkan cookie sebelum penulisan agar kegagalan konfigurasi sesi tidak menyisakan akun.
    tahap = "siapkan_sesi";
    const commitSession = await prepareSessionCookie({
      uid: user._id.toString(), role: user.role, sv: user.sesi_versi ?? 0,
    });
    tahap = "simpan_akun";
    await user.save();
    tahap = "terbitkan_sesi";
    commitSession();

    return jsonOk(
      {
        user: toUserJson(user),
      },
      201
    );
  } catch (err) {
    unstable_rethrow(err);
    // Dua klik daftar bersamaan: keduanya lolos findOne, yang kedua kena unique index email.
    if (tahap === "simpan_akun" && err?.code === 11000 && err?.keyPattern?.email === 1) {
      return jsonError(EMAIL_TERDAFTAR, 409, { fields: { email: EMAIL_TERDAFTAR } });
    }
    const request_id = randomUUID();
    // Pesan mentah driver dapat memuat nilai field atau informasi koneksi.
    console.error("[API /auth/daftar] Pendaftaran gagal", {
      request_id,
      tahap,
      jenis: err?.name,
      kode: err?.code,
      stack: err?.stack?.split("\n").filter((baris) => /^\s+at /.test(baris)).slice(0, 5),
    });
    return jsonError(`Pendaftaran sedang mengalami kendala. Coba lagi. Referensi: ${request_id}.`, 500, { request_id });
  }
}
