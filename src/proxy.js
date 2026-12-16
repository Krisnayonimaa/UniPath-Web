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
    "/bandingkan/:path*",
    "/check-in/:path*",
    "/konsul/:path*",
    "/persetujuan/:path*",
    "/pilih-prodi/:path*",
    "/rencana-b/:path*",
    "/roadmap/:path*",
  ],
};
