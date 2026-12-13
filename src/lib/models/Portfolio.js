import mongoose from "mongoose";

const pilihanProdiItemSchema = new mongoose.Schema(
  {
    kode_prodi: { type: String, trim: true },
    ptn: { type: String, required: true, trim: true },
    nama_prodi: { type: String, required: true, trim: true },
    jenjang: { type: String, enum: ["S1", "D4", "D3"], default: "S1" },
    provinsi_kode: { type: String, default: "501" },
  },
  { _id: false }
);

const portfolioSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    pilihan_snbp: { type: [pilihanProdiItemSchema], default: [] },
    pilihan_snbt: { type: [pilihanProdiItemSchema], default: [] },
    pilihan_mandiri: { type: [pilihanProdiItemSchema], default: [] },
    hasil_zona: { type: mongoose.Schema.Types.Mixed, default: null },
    hasil_validasi: { type: mongoose.Schema.Types.Mixed, default: null },
    skenario_f3: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  {
    collection: "portfolios",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const Portfolio =
  mongoose.models.Portfolio || mongoose.model("Portfolio", portfolioSchema);
