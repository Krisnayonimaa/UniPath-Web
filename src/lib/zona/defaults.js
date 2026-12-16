export const DEFAULT_ATURAN_JALUR = {
  kode: "default_2027",
  tahun_referensi: 2027,
  pita_rapor: {
    kuat_min: 90,
    sedang_min: 85,
  },
  pita_utbk: {
    kuat_min: 650,
    sedang_min: 550,
  },
  keketatan: {
    ketat_max: 5,
    longgar_min: 30,
  },
  matriks_zona: {
    Longgar: { Kuat: "Aman", Sedang: "Aman", Kurang: "Realistis" },
    Moderat: { Kuat: "Aman", Sedang: "Realistis", Kurang: "Menantang" },
    Ketat: { Kuat: "Realistis", Sedang: "Menantang", Kurang: "Menantang" },
  },
  batas_pilihan: {
    snbp_maks: 2,
    snbp_wajib_seprovinsi_jika_dua: true,
    snbt_maks: 4,
  },
  syarat_tahun_lulus_snbt: [2025, 2026, 2027],
  // Peserta SNBP 2027 = siswa kelas terakhir 2027. Lulus SNBP pada tahun-tahun ini menutup UTBK-SNBT 2027.
  tahun_peserta_snbp: 2027,
  riwayat_snbp_tutup_snbt: [2025, 2026, 2027],
  aturan_vokasi_snbt: {
    tiga_vokasi_wajib_min_satu_d3: true,
  },
  prodi_wajib_cbt_undiksha: ["Kedokteran", "Keperawatan", "Kebidanan"],
  sumber: "SNPMB 2027 (Permendiktisaintek No. 3 Tahun 2026)",
};

export const SKEMA_MANDIRI_DEFAULT_BY_PTN = {
  UNUD: [
    {
      nama: "Mandiri TKA / UTBK UNUD",
      dasar_seleksi: "Nilai UTBK-SNBT atau TKA Kemendikdasmen",
      wajib_tes: false,
      tautan_resmi: "https://e-registrasi.unud.ac.id/",
    },
    {
      nama: "Mandiri CBT UNUD",
      dasar_seleksi: "Tes tulis berbasis komputer di UNUD",
      wajib_tes: true,
      tautan_resmi: "https://e-registrasi.unud.ac.id/",
    },
  ],
  Undiksha: [
    {
      nama: "SMBJM Nilai UTBK / Rapor",
      dasar_seleksi: "Skor UTBK-SNBT atau nilai rapor",
      wajib_tes: false,
      tautan_resmi: "https://penerimaan.undiksha.ac.id/",
    },
    {
      nama: "SMBJM CBT",
      dasar_seleksi: "Tes CBT resmi Undiksha",
      wajib_tes: true,
      tautan_resmi: "https://penerimaan.undiksha.ac.id/",
    },
  ],
  PNB: [
    {
      nama: "Seleksi Mandiri PNB",
      dasar_seleksi: "Rapor, UTBK, atau tes mandiri vokasi PNB",
      wajib_tes: false,
      tautan_resmi: "https://penerimaan.pnb.ac.id/",
    },
  ],
};
