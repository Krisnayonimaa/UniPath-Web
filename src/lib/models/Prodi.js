import mongoose from "mongoose";

const riwayatSchema = new mongoose.Schema(
  {
    tahun: { type: Number, required: true },
    jalur: { type: String, enum: ["SNBP", "SNBT"], required: true },
    daya_tampung: { type: Number, default: null },
    peminat: { type: Number, default: null },
  },
  { _id: false }
);

const skemaMandiriSchema = new mongoose.Schema(
  {
    nama: { type: String, required: true, trim: true },
    dasar_seleksi: { type: String, default: "", trim: true },
    wajib_tes: { type: Boolean, default: false },
    tautan_resmi: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const prodiSchema = new mongoose.Schema(
  {
    kode_prodi: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    ptn: {
      type: String,
      enum: ["UNUD", "Undiksha", "PNB"],
      required: true,
      index: true,
    },
    nama_prodi: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    jenjang: {
      type: String,
      enum: ["S1", "D4", "D3"],
      required: true,
    },
    rumpun: { type: String, default: "Umum", trim: true },
    fakultas: { type: String, default: null, trim: true },
    akreditasi: { type: String, default: null, trim: true },
    provinsi_kode: { type: String, default: "501", trim: true },
    daya_tampung_snbp_2026: { type: Number, default: null },
    peminat_snbp_2025: { type: Number, default: null },
    daya_tampung_snbt_2026: { type: Number, default: null },
    peminat_snbt_2025: { type: Number, default: null },
    daya_tampung_mandiri_2026: { type: Number, default: null },
    ukt_rentang: { type: String, default: null, trim: true },
    butuh_portofolio: { type: Boolean, default: false },
    wajib_smbjm_cbt: { type: Boolean, default: false },
    riwayat: { type: [riwayatSchema], default: [] },
    skema_mandiri: { type: [skemaMandiriSchema], default: [] },
    tautan_resmi: { type: String, default: "", trim: true },
    sumber: { type: String, default: "API Resmi SNPMB 2026", trim: true },
    tahun_data: { type: Number, default: 2026 },
    keterangan_tahun_data: { type: String, default: "", trim: true },
    status_data: { type: String, default: "", trim: true },
  },
  {
    collection: "prodi",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

prodiSchema.index({ ptn: 1, nama_prodi: 1 });

export const Prodi =
  mongoose.models.Prodi || mongoose.model("Prodi", prodiSchema);
