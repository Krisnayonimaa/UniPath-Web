// Next menyisipkan skrip inline untuk hidrasi; tanpa nonce, 'unsafe-inline' wajib. Dev butuh 'unsafe-eval'.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  // Avatar Inkfolk dan ImageKit (endpoint kustom bisa beda host), jadi semua gambar https diizinkan.
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const HEADER_KEAMANAN = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Jangan biarkan `next dev` menulis berkas aturan agent (AGENTS.md/CLAUDE.md) ke root repo.
  agentRules: false,
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Hanya aset lokal di /images yang boleh dioptimasi (docs Next 16: localPatterns).
    localPatterns: [{ pathname: "/images/**", search: "" }],
    // 60 untuk poster dekoratif, 75 bawaan untuk foto konten.
    qualities: [60, 75],
  },
  // Nama berkas di /images tidak berversi: ganti nama berkas bila isinya berubah.
  async headers() {
    return [
      { source: "/:path*", headers: HEADER_KEAMANAN },
      // Ringkasan orang tua bersifat privat: jangan diindeks dan jangan bocorkan token lewat Referer.
      {
        source: "/ortu/:token*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        source: "/api/share-parent/:token*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
