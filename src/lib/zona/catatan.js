import {
  DEFAULT_ATURAN_JALUR,
  SKEMA_MANDIRI_DEFAULT_BY_PTN,
} from "./defaults.js";

function normalizeMapel(nama) {
  return String(nama || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Mengecek kecocokan maksimal 2 mapel pilihan TKA siswa terhadap mapel pendukung prodi.
 * Catatan ini tidak mengubah zona.
 */
export function cekMapelTka(mapelPilihanSiswa = [], mapelPendukungProdi = []) {
  const targetList = (mapelPendukungProdi || []).slice(0, 2).filter(Boolean);
  if (targetList.length === 0) {
    return {
      cocok: 0,
      total: 0,
      label: "Data terbatas",
      pesan: "Pemetaan mapel pendukung TKA untuk prodi ini belum tersedia.",
    };
  }

  const pilihanSet = new Set(
    (mapelPilihanSiswa || [])
      .map((item) => normalizeMapel(typeof item === "string" ? item : item?.nama_mapel))
      .filter(Boolean)
  );

  const matched = targetList.filter((m) => pilihanSet.has(normalizeMapel(m)));
  const cocok = matched.length;
  const total = targetList.length;

  let pesan = `Mapel TKA cocok ${cocok}/${total} (${matched.join(", ")}).`;
  if (cocok === 0) {
    pesan = `Mapel TKA cocok 0/${total}. Pertimbangkan menyiapkan mapel pendukung: ${targetList.join(", ")}.`;
  } else if (cocok < total) {
    const kurang = targetList.filter((m) => !pilihanSet.has(normalizeMapel(m)));
    pesan = `Mapel TKA cocok ${cocok}/${total} (${matched.join(", ")}). Mapel pelengkap yang disarankan: ${kurang.join(", ")}.`;
  }

  return {
    cocok,
    total,
    label: `${cocok}/${total}`,
    mapel_cocok: matched,
    mapel_disarankan: targetList,
    pesan,
  };
}

/**
 * Menyusun catatan pendamping non-klinis untuk satu prodi (tanpa mengubah zona).
 */
export function susunCatatanPendamping({
  prodi,
  profil,
  pitaInfo,
  mapelPendukung = [],
}) {
  const catatan = [];

  const tkaCheck = cekMapelTka(
    profil?.tka_kemendikdasmen?.mapel_pilihan || [],
    mapelPendukung
  );
  catatan.push(tkaCheck.pesan);

  const rataRapor = profil?.rapor_snbp?.rata_sem_1_5;
  const wajibTka = profil?.tka_kemendikdasmen?.mapel_wajib;
  if (rataRapor !== null && rataRapor !== undefined && wajibTka) {
    const skorWajib = [
      wajibTka.bahasa_indonesia,
      wajibTka.matematika,
      wajibTka.bahasa_inggris,
    ].filter((v) => v !== null && v !== undefined);

    if (skorWajib.length > 0) {
      const rataTka =
        skorWajib.reduce((sum, val) => sum + Number(val), 0) / skorWajib.length;
      if (Number(rataRapor) >= 90 && rataTka < 550) {
        catatan.push(
          "Rata rapor sudah berada di pita kuat, namun skor TKA masih bisa ditingkatkan agar lebih selaras sebagai penguat SNBP."
        );
      } else {
        catatan.push(
          "Konsistensi nilai rapor dan TKA terpantau sejalan untuk mendukung verifikasi capaian akademik."
        );
      }
    }
  }

  if (pitaInfo?.is_estimasi) {
    catatan.push("Memakai skor estimasi/tryout.");
  }

  if (prodi?.butuh_portofolio) {
    const siap = Boolean(profil?.rapor_snbp?.siap_portofolio_seni_olahraga);
    catatan.push(
      siap
        ? "Prodi ini mensyaratkan portofolio seni/olahraga (status kamu: siap)."
        : "Pengingat: prodi ini mewajibkan unggah portofolio bidang seni/olahraga."
    );
  }

  return {
    tka: tkaCheck,
    catatan,
    badge_estimasi: Boolean(pitaInfo?.is_estimasi),
  };
}

/**
 * Menilai jalur Mandiri tanpa angka zona: daftar skema yang cocok dan tautan resmi PTN.
 */
export function evaluasiMandiri(prodi, profil = {}, aturan = DEFAULT_ATURAN_JALUR) {
  const ptn = prodi?.ptn;
  const daftarWajibCbt = aturan?.prodi_wajib_cbt_undiksha || [
    "Kedokteran",
    "Keperawatan",
    "Kebidanan",
  ];

  const isUndikshaWajibCbt =
    ptn === "Undiksha" &&
    (Boolean(prodi?.wajib_smbjm_cbt) ||
      daftarWajibCbt.some((nama) =>
        String(prodi?.nama_prodi || "")
          .toLowerCase()
          .includes(nama.toLowerCase())
      ));

  const baseSkema =
    prodi?.skema_mandiri?.length > 0
      ? prodi.skema_mandiri
      : SKEMA_MANDIRI_DEFAULT_BY_PTN[ptn] || [];

  const memilikiTka = Boolean(profil?.tka_kemendikdasmen?.memiliki_nilai_tka);
  const subtes = profil?.utbk_snbt?.subtes_7 || {};
  const memilikiUtbk = Object.values(subtes).some(
    (v) => v !== null && v !== undefined
  );

  const skema = baseSkema.map((item) => {
    const isSmbjmCbt = item.nama.toLowerCase().includes("cbt");
    let aktif = true;
    let alasanNonaktif = null;

    if (isUndikshaWajibCbt && !isSmbjmCbt) {
      aktif = false;
      alasanNonaktif = "Wajib tes SMBJM CBT";
    }

    const cocokDenganData =
      (item.dasar_seleksi?.toLowerCase().includes("utbk") && memilikiUtbk) ||
      (item.dasar_seleksi?.toLowerCase().includes("tka") && memilikiTka) ||
      Boolean(item.wajib_tes);

    return {
      nama: item.nama,
      dasar_seleksi: item.dasar_seleksi || "",
      wajib_tes: Boolean(item.wajib_tes),
      aktif,
      cocok_dengan_data: aktif && cocokDenganData,
      alasan_nonaktif: alasanNonaktif,
      tautan_resmi: item.tautan_resmi || prodi?.tautan_resmi || "",
    };
  });

  return {
    zona: null,
    label: "Tanpa zona",
    wajib_smbjm_cbt: isUndikshaWajibCbt,
    banner: isUndikshaWajibCbt ? "Wajib tes SMBJM CBT" : null,
    skema,
    tautan_resmi:
      prodi?.tautan_resmi ||
      SKEMA_MANDIRI_DEFAULT_BY_PTN[ptn]?.[0]?.tautan_resmi ||
      "",
    sumber: prodi?.sumber || "Juknis Mandiri PTN 2026",
  };
}
