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
