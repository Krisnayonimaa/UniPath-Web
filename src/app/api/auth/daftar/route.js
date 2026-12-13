import { connectDB } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { jsonError, jsonOk, jsonZodError } from "@/lib/http";
import { User } from "@/lib/models";
import { daftarSchema } from "@/lib/validasi/auth";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = daftarSchema.safeParse(body);
    if (!parsed.success) {
      return jsonZodError(parsed.error);
    }

    await connectDB();

    const email = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return jsonError(
        "Email ini sudah terdaftar. Silakan masuk dengan akun tersebut.",
        409
      );
    }

    const password_hash = await hashPassword(parsed.data.password);
    const created = await User.create({
      email,
      username: parsed.data.username,
      password_hash,
      role: "student",
      consent_f7_at: parsed.data.setuju_f7 ? new Date() : null,
    });

    await setSessionCookie({ uid: created._id.toString(), role: created.role });

    return jsonOk(
      {
        user: {
          id: created._id.toString(),
          email: created.email,
          username: created.username,
          role: created.role,
          consent_f7_at: created.consent_f7_at,
        },
      },
      201
    );
  } catch (err) {
    console.error("[API /auth/daftar]", err);
    return jsonError("Terjadi kendala saat mendaftarkan akun. Coba lagi.", 500);
  }
}
