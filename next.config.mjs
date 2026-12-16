/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  images: {
    // Hanya aset lokal di /images yang boleh dioptimasi (docs Next 16: localPatterns).
    localPatterns: [{ pathname: "/images/**", search: "" }],
    // 60 untuk poster dekoratif, 75 bawaan untuk foto konten.
    qualities: [60, 75],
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
