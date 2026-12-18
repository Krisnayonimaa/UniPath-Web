import { cariProdi } from "../cari-prodi.js";
import { DEFAULT_ATURAN_JALUR } from "./defaults.js";
import {
  cekMapelTka,
  evaluasiMandiri,
  susunCatatanPendamping,
} from "./catatan.js";
import { hitungKeketatan } from "./keketatan.js";
import { cekGerbangSyarat, hitungZonaDariMatriks } from "./matriks.js";
import { hitungPitaRapor, hitungPitaUtbk } from "./pita.js";
import {
  cariRencanaB,
  susunSkenarioF3,
  validasiPilihanSnbp,
  validasiPilihanSnbt,
} from "./validator.js";

export {
  DEFAULT_ATURAN_JALUR,
  hitungPitaRapor,
  hitungPitaUtbk,
  hitungKeketatan,
  cekGerbangSyarat,
  hitungZonaDariMatriks,
  cekMapelTka,
  susunCatatanPendamping,
  evaluasiMandiri,
  validasiPilihanSnbp,
  validasiPilihanSnbt,
  susunSkenarioF3,
  cariRencanaB,
};

const ZONA_SORT_SCORE = {
  Aman: 3,
  Realistis: 2,
  Menantang: 1,
  "Data terbatas": 0,
};

function findMapelPendukung(prodi, petaMapelTka) {
  if (!petaMapelTka) return [];
  if (Array.isArray(petaMapelTka)) {
    const match = petaMapelTka.find(
      (m) =>
        (prodi.kode_prodi && m.kode_prodi === prodi.kode_prodi) ||
        m.nama_prodi?.toLowerCase() === prodi.nama_prodi?.toLowerCase()
    );
    return match?.mapel_pendukung || [];
  }
  return (
    petaMapelTka[prodi.kode_prodi] ||
    petaMapelTka[prodi.nama_prodi] ||
    []
  );
}

/**
 * Menghitung seluruh zona kesiapan (SNBP, SNBT, Mandiri), validator pilihan,
 * skenario F3, dan saran Rencana B secara deterministik tanpa AI.
 */
export function hitungStrategiZona({
  profil = {},
  pilihan = {},
  daftarProdi = [],
  petaMapelTka = [],
  aturan = DEFAULT_ATURAN_JALUR,
  simulasi_lolos_snbp = false,
}) {
  const aturanAktif = { ...DEFAULT_ATURAN_JALUR, ...(aturan || {}) };
  const gerbang = cekGerbangSyarat(
    profil,
    { simulasi_lolos_snbp },
    aturanAktif
  );

  const pitaRapor = hitungPitaRapor(
    profil?.rapor_snbp?.rata_sem_1_5,
    aturanAktif
  );
  const pitaUtbk = hitungPitaUtbk(
    profil?.utbk_snbt?.subtes_7,
    aturanAktif,
    profil?.utbk_snbt?.is_estimasi_tryout ?? true
  );

  const pilihanSnbp = (pilihan?.pilihan_snbp || []).map((item) =>
    cariProdi(daftarProdi, item) || item
  );
  const pilihanSnbt = (pilihan?.pilihan_snbt || []).map((item) =>
    cariProdi(daftarProdi, item) || item
  );
  const pilihanMandiri = (pilihan?.pilihan_mandiri || []).map((item) =>
    cariProdi(daftarProdi, item) || item
  );

  const hasilSnbp = pilihanSnbp.map((prodi) => {
    const keketatan = hitungKeketatan(
      prodi.daya_tampung_snbp_2026,
      prodi.peminat_snbp_2025,
      aturanAktif
    );
    const zona = gerbang.snbp.terbuka
      ? hitungZonaDariMatriks(keketatan.kategori, pitaRapor.pita, aturanAktif)
      : "Tertutup";

    const pendamping = susunCatatanPendamping({
      prodi,
      profil,
      pitaInfo: pitaRapor,
      mapelPendukung: findMapelPendukung(prodi, petaMapelTka),
    });

    return {
      kode_prodi: prodi.kode_prodi || null,
      ptn: prodi.ptn,
      nama_prodi: prodi.nama_prodi,
      jenjang: prodi.jenjang || "S1",
      jalur: "SNBP",
      status_jalur: gerbang.snbp.status,
      alasan_tertutup: gerbang.snbp.alasan,
      zona: gerbang.snbp.terbuka ? zona : null,
      label: "Perkiraan",
      pita: pitaRapor.pita,
      keketatan,
      ...pendamping,
      sumber: prodi.sumber || "Data terbatas",
      tahun_data: prodi.tahun_data || 2026,
    };
  });

  const hasilSnbt = pilihanSnbt.map((prodi) => {
    const keketatan = hitungKeketatan(
      prodi.daya_tampung_snbt_2026,
      prodi.peminat_snbt_2025,
      aturanAktif
    );
    const zona = gerbang.snbt.terbuka
      ? hitungZonaDariMatriks(keketatan.kategori, pitaUtbk.pita, aturanAktif)
      : gerbang.snbt.status;

    const pendamping = susunCatatanPendamping({
      prodi,
      profil,
      pitaInfo: pitaUtbk,
      mapelPendukung: findMapelPendukung(prodi, petaMapelTka),
    });

    return {
      kode_prodi: prodi.kode_prodi || null,
      ptn: prodi.ptn,
      nama_prodi: prodi.nama_prodi,
      jenjang: prodi.jenjang || "S1",
      jalur: "SNBT",
      status_jalur: gerbang.snbt.status,
      alasan_tertutup: gerbang.snbt.alasan,
      zona: gerbang.snbt.terbuka ? zona : null,
      label: "Perkiraan",
      pita: pitaUtbk.pita,
      keketatan,
      ...pendamping,
      sumber: prodi.sumber || "Data terbatas",
      tahun_data: prodi.tahun_data || 2026,
    };
  });

  const hasilMandiri = pilihanMandiri.map((prodi) => ({
    kode_prodi: prodi.kode_prodi || null,
    ptn: prodi.ptn,
    nama_prodi: prodi.nama_prodi,
    jenjang: prodi.jenjang || "S1",
    jalur: "Mandiri",
    status_jalur: gerbang.mandiri.status,
    alasan_tertutup: gerbang.mandiri.alasan,
    ...(gerbang.mandiri.terbuka
      ? evaluasiMandiri(prodi, profil, aturanAktif)
      : { zona: null, label: "Jalur tertutup", skema: [] }),
  }));

  hasilSnbp.sort(
    (a, b) => (ZONA_SORT_SCORE[b.zona] ?? -1) - (ZONA_SORT_SCORE[a.zona] ?? -1)
  );
  hasilSnbt.sort(
    (a, b) => (ZONA_SORT_SCORE[b.zona] ?? -1) - (ZONA_SORT_SCORE[a.zona] ?? -1)
  );

  const validasiSnbp = validasiPilihanSnbp(
    pilihanSnbp,
    profil?.sekolah?.provinsi_kode || "501",
    aturanAktif
  );
  const validasiSnbt = validasiPilihanSnbt(pilihanSnbt, aturanAktif);

  const targetUtamaRencanaB = pilihanSnbt[0] || pilihanSnbp[0] || null;
  const rencanaB = targetUtamaRencanaB
    ? cariRencanaB(
        targetUtamaRencanaB,
        daftarProdi,
        profil,
        aturanAktif,
        pilihanSnbt[0] ? "SNBT" : "SNBP"
      )
    : [];

  const skenarioF3 = susunSkenarioF3(
    profil,
    { snbp: hasilSnbp, snbt: hasilSnbt, mandiri: hasilMandiri },
    { simulasi_lolos_snbp },
    aturanAktif
  );

  return {
    label_umum: "Perkiraan berbasis data resmi SNPMB 2026, bukan penentu kelulusan",
    sumber_aturan: aturanAktif.sumber,
    aturan_zona: {
      pita_rapor: {
        kuat_min: aturanAktif.pita_rapor?.kuat_min ?? DEFAULT_ATURAN_JALUR.pita_rapor.kuat_min,
        sedang_min: aturanAktif.pita_rapor?.sedang_min ?? DEFAULT_ATURAN_JALUR.pita_rapor.sedang_min,
      },
      pita_utbk: {
        kuat_min: aturanAktif.pita_utbk?.kuat_min ?? DEFAULT_ATURAN_JALUR.pita_utbk.kuat_min,
        sedang_min: aturanAktif.pita_utbk?.sedang_min ?? DEFAULT_ATURAN_JALUR.pita_utbk.sedang_min,
      },
      matriks_zona: aturanAktif.matriks_zona || DEFAULT_ATURAN_JALUR.matriks_zona,
    },
    tahun_referensi: aturanAktif.tahun_referensi,
    gerbang,
    pita: {
      snbp: pitaRapor,
      snbt: pitaUtbk,
    },
    hasil: {
      snbp: hasilSnbp,
      snbt: hasilSnbt,
      mandiri: hasilMandiri,
    },
    validasi: {
      snbp: validasiSnbp,
      snbt: validasiSnbt,
    },
    skenario_f3: skenarioF3,
    rencana_b: rencanaB,
  };
}
