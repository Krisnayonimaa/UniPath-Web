import mongoose from "mongoose";

const mapelPendukungSchema = new mongoose.Schema(
  {
    nama_mapel: { type: String, required: true, trim: true },
    nilai_rata: { type: Number, required: true, min: 0, max: 100 },
  },
  { _id: false }
);

const prestasiSchema = new mongoose.Schema(
  {
    judul: { type: String, required: true, trim: true },
    tingkat: {
      type: String,
      enum: ["KABUPATEN", "PROVINSI", "NASIONAL", "INTERNASIONAL"],
      default: "PROVINSI",
    },
  },
  { _id: false }
);

const mapelPilihanTkaSchema = new mongoose.Schema(
  {
    nama_mapel: { type: String, required: true, trim: true },
    skor: { type: Number, required: true, min: 200, max: 800 },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    sekolah: {
      provinsi_kode: { type: String, default: "501", trim: true },
      jenis: {
        type: String,
        enum: ["SMA", "SMK_3_TAHUN", "SMK_4_TAHUN", "MA"],
        default: "SMA",
      },
      akreditasi: {
        type: String,
        enum: ["A", "B", "C"],
        default: "A",
      },
      pakai_erapor: { type: Boolean, default: true },
      status_eligible: {
        type: String,
        enum: ["ELIGIBLE", "TIDAK_ELIGIBLE", "BELUM_TAHU"],
        default: "BELUM_TAHU",
      },
      tahun_lulus: { type: Number, default: 2027 },
      riwayat_lulus_snbp: { type: Number, enum: [2025, 2026, 2027], default: null },
    },
    rapor_snbp: {
      rata_sem_1_5: { type: Number, min: 0, max: 100, default: null },
      nilai_mapel_pendukung: { type: [mapelPendukungSchema], default: [] },
      prestasi: { type: [prestasiSchema], default: [] },
      siap_portofolio_seni_olahraga: { type: Boolean, default: false },
    },
    tka_kemendikdasmen: {
      memiliki_nilai_tka: { type: Boolean, default: false },
      is_estimasi: { type: Boolean, default: true },
      mapel_wajib: {
        bahasa_indonesia: { type: Number, min: 200, max: 800, default: null },
        matematika: { type: Number, min: 200, max: 800, default: null },
        bahasa_inggris: { type: Number, min: 200, max: 800, default: null },
      },
      mapel_pilihan: { type: [mapelPilihanTkaSchema], default: [] },
    },
    utbk_snbt: {
      is_estimasi_tryout: { type: Boolean, default: true },
      subtes_7: {
        pu: { type: Number, min: 0, max: 1000, default: null },
        ppu: { type: Number, min: 0, max: 1000, default: null },
        pbm: { type: Number, min: 0, max: 1000, default: null },
        pk: { type: Number, min: 0, max: 1000, default: null },
        lbi: { type: Number, min: 0, max: 1000, default: null },
        lbe: { type: Number, min: 0, max: 1000, default: null },
        pm: { type: Number, min: 0, max: 1000, default: null },
      },
    },
    minat: {
      rumpun_minat: { type: [String], default: [] },
      ptn_diutamakan: { type: [String], default: [] },
    },
    // Id langkah roadmap yang ditandai selesai oleh siswa.
    roadmap_selesai: { type: [String], default: [] },
    updated_at: { type: Date, default: Date.now },
  },
  {
    collection: "profiles",
  }
);

export const Profile =
  mongoose.models.Profile || mongoose.model("Profile", profileSchema);
