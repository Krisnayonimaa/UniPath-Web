/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  images: {
    // Hanya aset lokal di /images yang boleh dioptimasi (docs Next 16: localPatterns).
    localPatterns: [{ pathname: "/images/**", search: "" }],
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
