/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  compress: true,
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
