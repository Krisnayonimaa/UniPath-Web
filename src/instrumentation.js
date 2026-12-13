// Menghangatkan koneksi MongoDB saat server dinyalakan agar permintaan pertama pengguna tidak menunggu handshake Atlas.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { connectDB } = await import("./lib/db.js");
    connectDB().catch((err) => console.error("[UniPath] Pemanasan koneksi DB gagal:", err?.message));
  }
}
