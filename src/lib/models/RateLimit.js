import mongoose from "mongoose";

const rateLimitSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    // TTL index: MongoDB menghapus jendela yang sudah lewat secara otomatis
    resetAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { collection: "rate_limits", versionKey: false }
);

export const RateLimit =
  mongoose.models.RateLimit || mongoose.model("RateLimit", rateLimitSchema);
