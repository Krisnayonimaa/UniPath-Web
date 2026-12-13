import mongoose from "mongoose";

const checkinSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tahap: {
      type: String,
      enum: ["SEBELUM", "SESUDAH"],
      required: true,
    },
    kejelasan_arah: { type: Number, required: true, min: 1, max: 5 },
    tekanan_lingkungan: { type: Number, required: true, min: 1, max: 5 },
    kesiapan_memutuskan: { type: Number, required: true, min: 1, max: 5 },
  },
  {
    collection: "checkins",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

checkinSchema.index({ user_id: 1, tahap: 1, created_at: -1 });

export const Checkin =
  mongoose.models.Checkin || mongoose.model("Checkin", checkinSchema);
