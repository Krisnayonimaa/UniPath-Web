import mongoose from "mongoose";

const cache = globalThis._unipathMongoose || { conn: null, promise: null };
globalThis._unipathMongoose = cache;

/**
 * Membuka atau menggunakan ulang koneksi singleton Mongoose ke MongoDB Atlas.
 */
export async function connectDB() {
  if (cache.conn) {
    return cache.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI belum diatur di environment server (.env.local atau .env)."
    );
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        // Index dibuat lewat seed; membangunnya saat request pertama menambah jeda beberapa detik
        autoIndex: process.env.NODE_ENV !== "production",
        // Gagal cepat saat Atlas tidak terjangkau (bawaan driver menunggu 30 detik)
        serverSelectionTimeoutMS: 8000,
        connectTimeoutMS: 8000,
        socketTimeoutMS: 30000,
        // Hindari jeda resolusi IPv6 pada jaringan yang tidak mendukungnya
        family: 4,
        maxPoolSize: 10,
      })
      .then((m) => m)
      .catch((err) => {
        cache.promise = null;
        throw err;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}
