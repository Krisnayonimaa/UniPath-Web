import { SITE_URL } from "@/lib/site-url";

// Rute siswa/admin dilindungi proxy; /ortu/ sengaja TIDAK di-disallow supaya crawler bisa membaca
// X-Robots-Tag noindex dari halaman orang tua (crawler yang diblokir tidak pernah melihat noindex).
const RUTE_PRIVAT = [
  "/api/",
  "/admin",
  "/dashboard",
  "/profil",
  "/profil-akun",
  "/hasil",
  "/portofolio",
  "/simulasi",
  "/halaman-orang-tua",
  "/pengaturan",
  "/bandingkan",
  "/check-in",
  "/konsul",
  "/persetujuan",
  "/pilih-prodi",
  "/rencana-b",
  "/roadmap",
];

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: RUTE_PRIVAT },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
