import { SITE_URL } from "@/lib/site-url";

// Hanya halaman publik yang memang ingin diindeks; halaman siswa butuh login.
const HALAMAN_PUBLIK = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/prodi", changeFrequency: "weekly", priority: 0.9 },
  { path: "/daftar", changeFrequency: "monthly", priority: 0.6 },
  { path: "/masuk", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privasi", changeFrequency: "yearly", priority: 0.3 },
];

export default function sitemap() {
  return HALAMAN_PUBLIK.map(({ path, ...rest }) => ({ url: `${SITE_URL}${path}`, ...rest }));
}
