import mongoose from "mongoose";

const roadmapLangkahSchema = new mongoose.Schema(
  {
    kode_langkah: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    jalur: { type: String, required: true, trim: true, index: true },
    ptn: { type: String, default: "UMUM", trim: true, index: true },
    skema: { type: String, default: "", trim: true },
    urutan: { type: Number, required: true },
    judul: { type: String, required: true, trim: true },
    deskripsi: { type: String, default: "", trim: true },
    pelaku: { type: String, default: "", trim: true },
    berkas: { type: [String], default: [] },
    jadwal_referensi_2026: { type: String, default: "", trim: true },
    tautan_resmi: { type: String, default: "", trim: true },
    sumber: { type: String, default: "Juknis Resmi 2026", trim: true },
    tahun: { type: Number, default: 2026 },
    status_data: { type: String, default: "", trim: true },
  },
  {
    collection: "roadmap_langkah",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

roadmapLangkahSchema.index({ jalur: 1, ptn: 1, skema: 1, urutan: 1 });

export const RoadmapLangkah =
  mongoose.models.RoadmapLangkah ||
  mongoose.model("RoadmapLangkah", roadmapLangkahSchema);
