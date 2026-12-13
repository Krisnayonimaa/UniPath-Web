import { connectDB } from "@/lib/db";
import { clearSessionCookie, requireSession } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import {
  Checkin,
  Portfolio,
  Profile,
  ShareLink,
  User,
} from "@/lib/models";

export async function DELETE() {
  try {
    const { session, errorResponse } = await requireSession();
    if (errorResponse) return errorResponse;

    await connectDB();

    const userId = session.uid;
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
