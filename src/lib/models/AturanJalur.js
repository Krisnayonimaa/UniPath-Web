import mongoose from "mongoose";

const aturanJalurSchema = new mongoose.Schema(
  {
    kode: {
      type: String,
      required: true,
      unique: true,
      default: "default_2027",
    },
    tahun_referensi: { type: Number, default: 2026 },
    pita_rapor: {
      kuat_min: { type: Number, default: 90 },
      sedang_min: { type: Number, default: 85 },
    },
    pita_utbk: {
      kuat_min: { type: Number, default: 650 },
      sedang_min: { type: Number, default: 550 },
    },
    keketatan: {
      ketat_max: { type: Number, default: 5 },
      longgar_min: { type: Number, default: 30 },
    },
    matriks_zona: {
      type: mongoose.Schema.Types.Mixed,
      default: {
        Longgar: { Kuat: "Aman", Sedang: "Aman", Kurang: "Realistis" },
        Moderat: { Kuat: "Aman", Sedang: "Realistis", Kurang: "Menantang" },
        Ketat: { Kuat: "Realistis", Sedang: "Menantang", Kurang: "Menantang" },
      },
    },
    batas_pilihan: {
      snbp_maks: { type: Number, default: 2 },
      snbp_wajib_seprovinsi_jika_dua: { type: Boolean, default: true },
      snbt_maks: { type: Number, default: 4 },
    },
    syarat_tahun_lulus_snbt: {
      type: [Number],
      default: [2025, 2026, 2027],
    },
    tahun_peserta_snbp: { type: Number, default: 2027 },
    riwayat_snbp_tutup_snbt: { type: [Number], default: [2025, 2026, 2027] },
    aturan_vokasi_snbt: {
      type: mongoose.Schema.Types.Mixed,
      default: {
        tiga_prodi_wajib_min_satu_vokasi: false,
        tiga_vokasi_wajib_min_satu_d3: true,
      },
    },
    prodi_wajib_cbt_undiksha: {
      type: [String],
      default: ["Kedokteran", "Keperawatan", "Kebidanan"],
    },
    sumber: { type: String, default: "SNPMB 2027 (Permendiktisaintek No. 3 Tahun 2026)", trim: true },
  },
  {
    collection: "aturan_jalur",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const AturanJalur =
  mongoose.models.AturanJalur ||
  mongoose.model("AturanJalur", aturanJalurSchema);
