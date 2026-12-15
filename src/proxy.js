import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "./lib/session-token.js";

/**
 * Proxy Next.js 16 untuk pengalihan optimistik halaman siswa dan admin.
 * Verifikasi sesi dan peran tetap dijalankan penuh di setiap Route Handler.
 */
export function proxy(request) {
  const hasSessionCookie = request.cookies.has(SESSION_COOKIE_NAME);
  if (!hasSessionCookie) {
    const loginUrl = new URL("/masuk", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/profil/:path*",
    "/hasil/:path*",
    "/portofolio/:path*",
    "/simulasi/:path*",
    "/halaman-orang-tua/:path*",
    "/pengaturan/:path*",
    "/profil-akun/:path*",
    "/persetujuan/:path*",
    "/check-in/:path*",
    "/pilih-prodi/:path*",
    "/roadmap/:path*",
    "/bandingkan/:path*",
    "/rencana-b/:path*",
    "/konsul/:path*",
  ],
};
