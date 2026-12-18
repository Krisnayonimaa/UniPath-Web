import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "./lib/session-token.js";
import { hasMaintenanceBypass, isMaintenanceAsset, maintenanceResponse } from "./lib/maintenance.js";

const RUTE_SESI = new Set([
  "/admin",
  "/dashboard",
  "/profil",
  "/hasil",
  "/portofolio",
  "/simulasi",
  "/halaman-orang-tua",
  "/pengaturan",
  "/profil-akun",
  "/bandingkan",
  "/check-in",
  "/konsul",
  "/persetujuan",
  "/pilih-prodi",
  "/rencana-b",
  "/roadmap",
]);

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const maintenance = process.env.MAINTENANCE_MODE === "true" && !isMaintenanceAsset(pathname);
  if (maintenance && !hasMaintenanceBypass(request)) {
    return maintenanceResponse(pathname);
  }

  // Cookie hanya untuk pengalihan optimistik. Handler tetap memverifikasi sesi dan peran.
  const segmenAwal = pathname.split("/", 3)[1];
  if (RUTE_SESI.has(`/${segmenAwal}`) && !request.cookies.has(SESSION_COOKIE_NAME)) {
    const loginUrl = new URL("/masuk", request.url);
    loginUrl.searchParams.set("next", pathname);
    const response = NextResponse.redirect(loginUrl);
    if (maintenance) response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  return maintenance
    ? NextResponse.next({ headers: { "Cache-Control": "private, no-store" } })
    : NextResponse.next();
}

export const config = { matcher: ["/:path*"] };
