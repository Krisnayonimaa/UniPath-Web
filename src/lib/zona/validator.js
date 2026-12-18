import { cariProdi } from "../cari-prodi.js";
import { DEFAULT_ATURAN_JALUR } from "./defaults.js";
import { hitungKeketatan } from "./keketatan.js";
import { cekGerbangSyarat, hitungZonaDariMatriks } from "./matriks.js";
import { hitungPitaRapor, hitungPitaUtbk } from "./pita.js";

const ZONA_RANK = {
  Aman: 3,
  Realistis: 2,
  Menantang: 1,
  "Data terbatas": 0,
};

/**
 * Validator aturan pilihan SNBP: maks 2 prodi, jika 2 wajib minimal 1 seprovinsi sekolah.
 */
export function validasiPilihanSnbp(
  pilihanProdi = [],
  provinsiKodeSekolah = "501",
  aturan = DEFAULT_ATURAN_JALUR
) {
  const maks = aturan?.batas_pilihan?.snbp_maks ?? 2;
  const wajibSeprovinsi =
    aturan?.batas_pilihan?.snbp_wajib_seprovinsi_jika_dua ?? true;
  const peringatan = [];

  if (pilihanProdi.length > maks) {
    peringatan.push({
      kode: "SNBP_MAKS_PILIHAN",
      pesan: `Pilihan SNBP melebihi batas maksimal (${maks} prodi). Silakan kurangi menjadi paling banyak ${maks} prodi.`,
    });
  }

  if (wajibSeprovinsi && pilihanProdi.length === 2) {
    const adaSeprovinsi = pilihanProdi.some(
      (p) => (p.provinsi_kode || "501") === String(provinsiKodeSekolah || "501")
    );
    if (!adaSeprovinsi) {
      peringatan.push({
        kode: "SNBP_WAJIB_SEPROVINSI",
        pesan:
          "Jika memilih 2 prodi pada SNBP, minimal 1 prodi wajib berada di PTN yang satu provinsi dengan sekolahmu.",
      });
    }
  }

  return {
    jalur: "SNBP",
    sah: peringatan.length === 0,
    jumlah_pilihan: pilihanProdi.length,
    maks_pilihan: maks,
    peringatan,
  };
}

/**
 * Validator aturan pilihan SNBT: maks 4 prodi dan kepatuhan matriks akademik/vokasi/D3.
 */
export function validasiPilihanSnbt(
  pilihanProdi = [],
  aturan = DEFAULT_ATURAN_JALUR
) {
  const maks = aturan?.batas_pilihan?.snbt_maks ?? 4;
  const peringatan = [];

  if (pilihanProdi.length > maks) {
    peringatan.push({
      kode: "SNBT_MAKS_PILIHAN",
      pesan: `Pilihan SNBT melebihi batas maksimal (${maks} prodi). Silakan pilih paling banyak ${maks} prodi.`,
    });
  }

  const akademik = pilihanProdi.filter((p) => p.jenjang === "S1").length;
  const vokasi = pilihanProdi.filter(
    (p) => p.jenjang === "D4" || p.jenjang === "D3"
  ).length;
  const d3 = pilihanProdi.filter((p) => p.jenjang === "D3").length;

  if (pilihanProdi.length === 3) {
    if (akademik === 3) {
      peringatan.push({
        kode: "SNBT_3_AKADEMIK",
        pesan:
          "Untuk 3 pilihan SNBT, maksimal 2 prodi akademik (S1) dan minimal 1 prodi vokasi (D4/D3).",
      });
    }
    if (vokasi === 3 && d3 < 1) {
      peringatan.push({
        kode: "SNBT_3_VOKASI_WAJIB_D3",
        pesan:
          "Memilih 3 prodi vokasi di SNBT mewajibkan minimal 1 program Diploma Tiga (D3).",
      });
    }
  }

  if (pilihanProdi.length === 4) {
    if (akademik < 1) {
      peringatan.push({
        kode: "SNBT_4_MIN_AKADEMIK",
        pesan:
          "Untuk 4 pilihan SNBT, minimal 1 prodi akademik (S1); empat prodi vokasi tidak diperbolehkan.",
      });
    }
    if (akademik > 2) {
      peringatan.push({
        kode: "SNBT_4_MAKS_AKADEMIK",
        pesan:
          "Untuk 4 pilihan SNBT, maksimal 2 prodi akademik (S1) dan sisanya program vokasi.",
      });
    }
    if (d3 < 1) {
      peringatan.push({
        kode: "SNBT_4_WAJIB_D3",
        pesan:
          "Untuk 4 pilihan SNBT, wajib menyertakan minimal 1 program Diploma Tiga (D3).",
      });
    }
  }

  return {
    jalur: "SNBT",
    sah: peringatan.length === 0,
    jumlah_pilihan: pilihanProdi.length,
    maks_pilihan: maks,
    ringkasan: { akademik, vokasi, d3 },
    peringatan,
  };
}

/**
 * Membagi prodi incaran ke tiga jalur. Pilihan tersimpan tetap di jalurnya; prodi baru mengisi slot kosong.
 * Prodi baru hanya masuk SNBT bila susunannya tetap sah, jadi 3-4 prodi S1 tidak memblokir hitung zona.
 */
export function bagiPilihanJalur(asal, terpilih, getKey) {
  const dipilih = new Set(terpilih.map(getKey));
  const jalur = {
    snbp: asal.snbp.filter((p) => dipilih.has(getKey(p))),
    snbt: asal.snbt.filter((p) => dipilih.has(getKey(p))),
    mandiri: asal.mandiri.filter((p) => dipilih.has(getKey(p))),
  };
  const sudahAda = new Set([...jalur.snbp, ...jalur.snbt, ...jalur.mandiri].map(getKey));
  for (const p of terpilih) {
    if (sudahAda.has(getKey(p))) continue;
    if (jalur.snbp.length < 2) jalur.snbp.push(p);
    if (jalur.snbt.length < 4 && (jalur.snbt.length < 2 || validasiPilihanSnbt([...jalur.snbt, p]).sah)) {
      jalur.snbt.push(p);
    }
    if (jalur.mandiri.length < 2) jalur.mandiri.push(p);
  }
  return jalur;
}

/**
 * Pesan penolakan simpan bila 3 pilihan SNBT atau lebih melanggar aturan, atau null bila boleh disimpan.
 * Aturan komposisi baru berlaku mulai 3 pilihan, jadi 1-2 pilihan selalu bisa disimpan.
 */
export function pesanBlokirSnbt(validasi) {
  if (!validasi || validasi.sah || validasi.jumlah_pilihan < 3) return null;
  return validasi.peringatan.map((p) => p.pesan).join(" ");
}

/**
 * Menyusun 3 skenario simulasi F3 berdampingan beserta dampak lockout SNBP.
 */
export function susunSkenarioF3(
  profil = {},
  hasilPerJalur = {},
  { simulasi_lolos_snbp = false } = {},
  aturan = DEFAULT_ATURAN_JALUR
) {
  const gerbangNormal = cekGerbangSyarat(
    profil,
    { simulasi_lolos_snbp: false },
    aturan
  );
  const gerbangLolosSnbp = cekGerbangSyarat(
    profil,
    { simulasi_lolos_snbp: true },
    aturan
  );

  // Simulasi lolos SNBP hanya berlaku bila jalur SNBP terbuka.
  const snbpTerbuka = gerbangLolosSnbp.snbp.terbuka;
  const lolosSnbpAktif = Boolean(simulasi_lolos_snbp) && snbpTerbuka;
  const gerbangAktif = lolosSnbpAktif ? gerbangLolosSnbp : gerbangNormal;

  return [
    {
      id: "skenario_lolos_snbp",
      judul: "Skenario 1: Lolos SNBP",
      aktif: lolosSnbpAktif,
      snbp_status: snbpTerbuka ? "Lulus (simulasi)" : "Tertutup",
      snbt_status: snbpTerbuka ? "Jalur tertutup" : gerbangNormal.snbt.status,
      mandiri_status: snbpTerbuka ? "Jalur tertutup" : gerbangNormal.mandiri.status,
      catatan: !snbpTerbuka
        ? gerbangNormal.snbp.alasan
        : "Jika dinyatakan lolos SNBP, sistem SNPMB mengunci keikutsertaan di jalur SNBT dan Mandiri. Pastikan pilihan SNBP benar-benar prioritas utama.",
    },
    {
      id: "skenario_lanjut_snbt",
      judul: "Skenario 2: Belum Lolos SNBP → Lanjut SNBT",
      aktif: !lolosSnbpAktif && gerbangNormal.snbt.terbuka,
      snbp_status: gerbangNormal.snbp.status,
      snbt_status: gerbangNormal.snbt.status,
      mandiri_status: gerbangNormal.mandiri.terbuka ? "Siaga sebagai cadangan" : gerbangNormal.mandiri.status,
      jumlah_prodi_snbt: (hasilPerJalur?.snbt || []).length,
      catatan: gerbangNormal.snbt.terbuka
        ? "Fokuskan latihan 7 subtes UTBK dan jaga komposisi pilihan aman + realistis."
        : gerbangNormal.snbt.alasan,
    },
    {
      id: "skenario_mandiri",
      judul: "Skenario 3: Lanjut Jalur Mandiri PTN",
      aktif: gerbangAktif.mandiri.terbuka,
      snbp_status: gerbangNormal.snbp.status,
      snbt_status: gerbangAktif.snbt.status,
      mandiri_status: gerbangAktif.mandiri.status,
      jumlah_prodi_mandiri: (hasilPerJalur?.mandiri || []).length,
      catatan: gerbangAktif.mandiri.alasan ||
        "Manfaatkan skema Mandiri berbasis nilai UTBK, TKA, atau tes CBT sesuai ketentuan masing-masing PTN (UNUD, Undiksha, PNB).",
    },
  ];
}

/**
 * Mencari alternatif Rencana B serumpun di UNUD, Undiksha, PNB dengan zona lebih longgar.
 */
export function cariRencanaB(
  prodiTarget,
  semuaProdi = [],
  profil = {},
  aturan = DEFAULT_ATURAN_JALUR,
  jalur = "SNBT"
) {
  if (!prodiTarget || !Array.isArray(semuaProdi) || semuaProdi.length === 0) {
    return [];
  }

  const ptnPrioritas = new Set(profil?.minat?.ptn_diutamakan || []);
  const pitaInfo =
    jalur === "SNBP"
      ? hitungPitaRapor(profil?.rapor_snbp?.rata_sem_1_5, aturan)
      : hitungPitaUtbk(
          profil?.utbk_snbt?.subtes_7,
          aturan,
          profil?.utbk_snbt?.is_estimasi_tryout ?? true
        );

  const targetKeketatan =
    jalur === "SNBP"
      ? hitungKeketatan(
          prodiTarget.daya_tampung_snbp_2026,
          prodiTarget.peminat_snbp_2025,
          aturan
        )
      : hitungKeketatan(
          prodiTarget.daya_tampung_snbt_2026,
          prodiTarget.peminat_snbt_2025,
          aturan
        );
  const targetZona = hitungZonaDariMatriks(
    targetKeketatan.kategori,
    pitaInfo.pita,
    aturan
  );
  const targetRank = ZONA_RANK[targetZona] ?? 0;

  const prodiYangSama = cariProdi(semuaProdi, prodiTarget);
  const kandidat = semuaProdi
    .filter((item) => {
      if (item === prodiYangSama) return false;
      if (prodiTarget.rumpun && item.rumpun) {
        return item.rumpun.toLowerCase() === prodiTarget.rumpun.toLowerCase();
      }
      return true;
    })
    .map((item) => {
      const keketatan =
        jalur === "SNBP"
          ? hitungKeketatan(
              item.daya_tampung_snbp_2026,
              item.peminat_snbp_2025,
              aturan
            )
          : hitungKeketatan(
              item.daya_tampung_snbt_2026,
              item.peminat_snbt_2025,
              aturan
            );
      const zona = hitungZonaDariMatriks(keketatan.kategori, pitaInfo.pita, aturan);
      return {
        kode_prodi: item.kode_prodi || null,
        ptn: item.ptn,
        nama_prodi: item.nama_prodi,
        jenjang: item.jenjang,
        rumpun: item.rumpun,
        zona,
        label: "Perkiraan",
        keketatan,
        diutamakan: ptnPrioritas.has(item.ptn),
        sumber: item.sumber || "Data terbatas",
        tahun_data: item.tahun_data || 2026,
      };
    })
    .filter((item) => (ZONA_RANK[item.zona] ?? 0) >= Math.max(1, targetRank))
    .sort((a, b) => {
      const rankDiff = (ZONA_RANK[b.zona] ?? 0) - (ZONA_RANK[a.zona] ?? 0);
      if (rankDiff !== 0) return rankDiff;
      if (a.diutamakan !== b.diutamakan) return a.diutamakan ? -1 : 1;
      return (b.keketatan.rasio ?? -1) - (a.keketatan.rasio ?? -1);
    });

  return kandidat.slice(0, 6);
}
