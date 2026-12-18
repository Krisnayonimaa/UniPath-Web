import { checkRateLimit } from "../rate-limit.js";
import {
  getAiConfigSummary,
  resolveAiRuntimeConfig,
  resolveAiTiers,
} from "./config.js";
import { buildAiContext, JUKNIS_2027, SUMBER_DATA, SYSTEM_PROMPT } from "./context-builder.js";
import {
  buildFallbackAnswer,
  isGreetingQuestion,
  isOffTopicQuestion,
  sanitizeDiagnosisWords,
} from "./fallback.js";
import { stripPii, stripPiiText } from "./pii-filter.js";
import { callProviderTierKey, cleanModelOutput } from "./providers.js";
import {
  buildQuickPromptCacheKey,
  canUserUseTier,
  canUseTierKey,
  getCachedAiReply,
  getQuotaSnapshot,
  markTierKeyFailure,
  recordTierSuccess,
  resetAiQuotaState,
  setCachedAiReply,
} from "./quota-guard.js";

export {
  stripPii,
  stripPiiText,
  buildAiContext,
  buildFallbackAnswer,
  isOffTopicQuestion,
  sanitizeDiagnosisWords,
  resolveAiTiers,
  getAiConfigSummary,
  getQuotaSnapshot,
  resetAiQuotaState,
  cleanModelOutput,
};

const COMPLEX_KEYWORDS_REGEX =
  /\b(banding(kan)?|strategi|simulasi|rencana\s*b|lockout|terkunci|skenario|analisis|kombinasi|prioritas|urutan|pilih\s*mana|lebih\s*baik|risiko|resiko|alternatif|mapel\s*tka|portofolio|mandiri|smbjm|kenapa|mengapa)\b/i;

/**
 * Mengklasifikasikan kompleksitas pertanyaan siswa untuk Smart Routing (Opsi 2).
 * Pertanyaan strategis/panjang diarahkan ke Gemini 4 Hydrogen lebih dulu;
 * pertanyaan standar langsung ke Groq (paling cepat) agar kuota Hydrogen awet.
 * Panjang riwayat tidak dihitung: pesan lanjutan pendek tidak perlu model penalaran yang lambat.
 */
export function classifyQuestionComplexity(pertanyaan = "") {
  const clean = String(pertanyaan || "").trim();
  if (clean.length >= 90) {
    return "complex";
  }
  if (clean.length >= 35 && COMPLEX_KEYWORDS_REGEX.test(clean)) {
    return "complex";
  }
  return "standard";
}

function sanitizeHistory(riwayat = []) {
  if (!Array.isArray(riwayat)) return [];
  return riwayat
    .slice(-6)
    .filter(
      (item) =>
        item &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" &&
        item.content.trim().length > 0
    )
    .map((item) => ({
      role: item.role,
      content: stripPiiText(item.content).slice(0, 500),
    }))
    .filter((item) => item.content.length > 0);
}

function sanitizeAttachment(lampiran) {
  if (!lampiran || typeof lampiran !== "object") return null;
  const nama = stripPiiText(String(lampiran.nama || "")).slice(0, 160);
  if (!nama) return null;
  const teksEkstrak =
    typeof lampiran.teks_ekstrak === "string"
      ? stripPiiText(lampiran.teks_ekstrak).slice(0, 3000)
      : "";

  return {
    nama,
    tipe: String(lampiran.tipe || "application/octet-stream").slice(0, 120),
    ukuran: Number(lampiran.ukuran || 0),
    // Isi gambar (data_url) sengaja dibuang: foto rapor/kartu memuat nama & NISN; data pribadi siswa tidak boleh dikirim ke AI.
    is_image: Boolean(lampiran.is_image),
    teks_ekstrak: teksEkstrak || undefined,
  };
}

function orderTiersForRouting(tiers, complexity, smartRouting) {
  if (!smartRouting || tiers.length <= 1) {
    return tiers;
  }
  // Groq (inferensi LPU) menjawab jauh lebih cepat daripada Gemma 31B, jadi dicoba lebih dulu.
  const complexOnly = tiers.filter((t) => t.role === "smart_complex");
  const cepat = tiers.filter((t) => t.provider === "groq");
  const lainnya = tiers.filter((t) => t.role !== "smart_complex" && t.provider !== "groq");

  // Kompleks: Hydrogen -> Groq -> sisanya. Standar: Groq -> Gemma -> OpenRouter -> Hydrogen (cadangan terakhir).
  return complexity === "complex"
    ? [...complexOnly, ...cepat, ...lainnya]
    : [...cepat, ...lainnya, ...complexOnly];
}

/**
 * Pesan user dikirim sebagai teks biasa (bukan JSON berisi seluruh data siswa) agar model
 * menanggapi pertanyaannya, bukan memuntahkan konteks. Lampiran ditulis sebagai catatan singkat.
 */
// Angka di jawaban model wajib ada di DATA SISWA, JUKNIS_2027, atau pesan siswa, agar model tidak mengarang angka.
const POLA_ANGKA = /(?<![\p{L}\d])\d+(?:[.,]\d+)*(?![\p{L}\d])/gu;
const TAHUN_RESMI = new Set(["2025", "2026", "2027"]);
// Angka urutan, bukan klaim statistik: "pilihan 2", "Babak 3", "langkah 1", "semester 5".
const POLA_URUTAN = /(?:pilihan|babak|langkah|tahap|opsi|nomor|no\.|semester|ke-)\s*#?$/i;
const POLA_PREFIKS_DAFTAR = /^(\s*(?:[-*•]|\d{1,2}[.)])\s+)/;

function nilaiAngka(token) {
  // 200.000 / 1.250 = ribuan; selain itu koma/titik dibaca sebagai desimal (9,8 = 9.8).
  if (/^\d{1,3}(?:[.,]\d{3})+$/.test(token)) return String(Number(token.replace(/[.,]/g, "")));
  return String(Number(token.replace(",", ".")));
}

export function kumpulkanAngkaSah(...sumber) {
  const sah = new Set(TAHUN_RESMI);
  for (const teks of sumber) {
    for (const [token] of String(teks ?? "").matchAll(POLA_ANGKA)) {
      sah.add(nilaiAngka(token));
      sah.add(String(Number(token.replace(/[.,]/g, "")))); // "Rp200.000" ditulis model sebagai 200000
    }
  }
  return sah;
}

function angkaAsing(kalimat, angkaSah) {
  const asing = [];
  for (const m of kalimat.matchAll(POLA_ANGKA)) {
    const token = m[0];
    if (TAHUN_RESMI.has(token)) continue;
    if (POLA_URUTAN.test(kalimat.slice(Math.max(0, m.index - 12), m.index))) continue;
    if (!angkaSah.has(nilaiAngka(token))) asing.push(token);
  }
  return asing;
}

/**
 * Membuang kalimat yang memuat angka tanpa dasar data. Penomoran daftar dan tahun resmi tetap lolos.
 * Mengembalikan { teks, angka_dibuang, kalimat_dibuang }.
 */
export function saringAngkaKarangan(jawaban = "", angkaSah = new Set(TAHUN_RESMI)) {
  const angkaDibuang = [];
  let kalimatDibuang = 0;
  const baris = String(jawaban).split("\n").flatMap((line) => {
    const prefiks = line.match(POLA_PREFIKS_DAFTAR)?.[1] || "";
    const isi = line.slice(prefiks.length);
    if (!isi.trim()) return [line];
    const kalimat = isi.split(/(?<=[.!?])\s+(?=\S)/);
    const tersisa = kalimat.filter((k) => {
      const asing = angkaAsing(k, angkaSah);
      if (asing.length === 0) return true;
      angkaDibuang.push(...asing);
      kalimatDibuang += 1;
      return false;
    });
    if (tersisa.length === 0) return [];
    return [prefiks + tersisa.join(" ")];
  });

  // Nomori ulang daftar bernomor yang item-nya terbuang, lalu rapikan baris kosong.
  let nomor = 0;
  const teks = baris
    .map((line) => {
      const m = line.match(/^(\s*)\d{1,2}([.)]\s+)/);
      if (!m) {
        if (line.trim()) nomor = 0;
        return line;
      }
      nomor += 1;
      return `${m[1]}${nomor}${m[2]}${line.slice(m[0].length)}`;
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return { teks, angka_dibuang: angkaDibuang, kalimat_dibuang: kalimatDibuang };
}

// Label keketatan absolut yang ditempel model pada persentase harus sama dengan keketatan_pita data.
// Model kadang memakai tanda hubung Unicode (U+2010/U+2011/U+2012/U+2013) di "Moderat‑ketat".
const HUBUNG = "\\-\u2010\u2011\u2012\u2013";
const LABEL_PITA = `(ketat|moderat[\\s${HUBUNG}]ketat|moderat|longgar)`;
// Termasuk "**9.8 %** (label = *Moderat-ketat*)" dan "(pita: ketat)".
const PENGHUBUNG =
  "\\**\\s*(?:\\(|[-–—:,]\\s*|(?:yang\\s+)?(?:tergolong|termasuk|kategori)\\s+)?\\s*\\**(?:(?:label|pita)\\s*[=:]?\\s*\\**)?";
const POLA_PERSEN = "(\\d+(?:[.,]\\d+)?)\\s*%\\s*\\)?";
// "9,8 % (longgar)", "9,8% — longgar", "9,8% tergolong longgar", "9,8 % (label = longgar)"
const POLA_LABEL_SESUDAH = new RegExp(`${POLA_PERSEN}${PENGHUBUNG}${LABEL_PITA}(?![\\p{L}${HUBUNG}])`, "giu");
// "Longgar (9,8%)", "longgar, 9,8%"
const POLA_LABEL_SEBELUM = new RegExp(`(?<![\\p{L}${HUBUNG}])${LABEL_PITA}\\**\\s*(?:\\(|[-–—:,]\\s*)\\s*(?:keketatan\\s+)?(\\d+(?:[.,]\\d+)?)\\s*%`, "giu");
// Kata pembanding/penguat sebelum label = deskripsi relatif ("lebih longgar"), bukan label pita.
const POLA_RELATIF = /(?:lebih|paling|kurang|cukup|sangat|agak|sedikit|relatif)\s*\**\s*$/i;

export function petaLabelKeketatan(konteks = {}) {
  const peta = new Map();
  for (const jalur of ["snbp", "snbt", "mandiri"]) {
    for (const item of konteks?.[jalur] || []) {
      const m = String(item?.keketatan_pita || "").match(/^(.+?) \((\d+(?:\.\d+)?)%\)$/);
      if (m) peta.set(nilaiAngka(m[2]), m[1]);
    }
  }
  return peta;
}

function samakanGaya(asli, label) {
  return asli === asli.toLowerCase() ? label.toLowerCase() : label;
}

/**
 * Mengganti label keketatan yang salah pada persentase keketatan dengan label dari data.
 * Perbandingan relatif ("lebih longgar dibanding SNBP") tidak disentuh.
 */
export function koreksiLabelKeketatan(teks = "", peta = new Map()) {
  let koreksi = 0;
  const ganti = (cocok, label, angka, offsetLabel, sumber, offsetCocok) => {
    const benar = peta.get(nilaiAngka(angka));
    if (!benar) return cocok;
    const posLabel = offsetCocok + offsetLabel;
    if (POLA_RELATIF.test(sumber.slice(Math.max(0, posLabel - 16), posLabel))) return cocok;
    if (label.toLowerCase().replace(/[\s\u2010-\u2013]/u, "-") === benar.toLowerCase()) return cocok;
    koreksi += 1;
    return cocok.slice(0, offsetLabel) + samakanGaya(label, benar) + cocok.slice(offsetLabel + label.length);
  };
  let hasil = String(teks).replace(POLA_LABEL_SESUDAH, (cocok, angka, label, offset, sumber) =>
    ganti(cocok, label, angka, cocok.lastIndexOf(label), sumber, offset)
  );
  hasil = hasil.replace(POLA_LABEL_SEBELUM, (cocok, label, angka, offset, sumber) =>
    ganti(cocok, label, angka, 0, sumber, offset)
  );
  return { teks: hasil, koreksi_label: koreksi };
}

function buildUserMessage(pertanyaan, lampiran) {
  if (!lampiran) return pertanyaan;
  const jenis = lampiran.is_image ? "gambar_tidak_dibaca" : "dokumen";
  const isi = lampiran.teks_ekstrak ? `\nIsi teks lampiran:\n${lampiran.teks_ekstrak}` : "";
  return `${pertanyaan}\n\n[Lampiran: ${lampiran.nama} (${lampiran.tipe}, jenis: ${jenis})]${isi}`;
}

/**
 * Menjawab pertanyaan konsultasi jalur PTN dengan filter PII, batas 25 pesan/jam per user,
 * Smart Routing 6-tier multi-provider failover, circuit breaker, dan fallback template.
 */
export async function jawabKonsulAi({
  pertanyaan,
  konteks = {},
  riwayat = [],
  lampiran = null,
  sessionId = "anon",
  userId = null,
  fetchImpl = globalThis.fetch,
  env = process.env,
} = {}) {
  const startMs = Date.now();
  const runtime = resolveAiRuntimeConfig(env);
  const cleanPertanyaan = stripPiiText(pertanyaan);
  const cleanKonteks = stripPii(konteks);
  const cleanRiwayat = sanitizeHistory(riwayat);
  const cleanLampiran = sanitizeAttachment(lampiran);
  const userKey = userId ? `user:${userId}` : `session:${sessionId}`;

  const limitKey = userId ? `ai_konsul_user:${userId}` : `ai_konsul:${sessionId}`;
  const limitRes = await checkRateLimit(limitKey, {
    limit: runtime.userHourlyLimit,
    windowMs: runtime.userHourlyWindowMs,
  });

  if (!limitRes.allowed) {
    const fb = buildFallbackAnswer({
      pertanyaan: cleanPertanyaan,
      konteks: cleanKonteks,
      alasan: "rate_limit",
      limitInfo: { limit: runtime.userHourlyLimit },
      lampiran: cleanLampiran,
    });
    return {
      ...fb,
      is_fallback: true,
      latensi_ms: Date.now() - startMs,
      sisa_pesan: 0,
      batas_per_jam: runtime.userHourlyLimit,
      dari_cache: false,
      payload_terkirim: null,
    };
  }

  // Sapaan di awal obrolan dijawab langsung tanpa memanggil model: instan dan tidak memakai kuota.
  if (cleanRiwayat.length === 0 && !cleanLampiran && isGreetingQuestion(cleanPertanyaan)) {
    const sapaan = buildFallbackAnswer({ pertanyaan: cleanPertanyaan, konteks: cleanKonteks });
    return {
      ...sapaan,
      mode: "sapaan",
      badge: "Pathy",
      is_fallback: false,
      alasan_fallback: null,
      latensi_ms: Date.now() - startMs,
      sisa_pesan: limitRes.remaining,
      batas_per_jam: runtime.userHourlyLimit,
      dari_cache: false,
      payload_terkirim: null,
    };
  }

  const messages = [
    {
      role: "system",
      content: `${SYSTEM_PROMPT}\n\nDATA SISWA (rujukan, perkiraan, pakai hanya bagian yang relevan):\n${JSON.stringify(cleanKonteks)}`,
    },
    ...cleanRiwayat,
    { role: "user", content: buildUserMessage(cleanPertanyaan, cleanLampiran) },
  ];

  const allTiers = resolveAiTiers(env);
  const configuredTiers = allTiers.filter((t) => t.apiKeys.length > 0);
  const defaultPayloadPreview = {
    model: configuredTiers[0]?.model || allTiers[0]?.model || "gemma-4-31b-it",
    temperature: 0.3,
    messages,
  };

  if (configuredTiers.length === 0 || typeof fetchImpl !== "function") {
    const fb = buildFallbackAnswer({
      pertanyaan: cleanPertanyaan,
      konteks: cleanKonteks,
      alasan: "no_api_key",
      limitInfo: { limit: runtime.userHourlyLimit },
      lampiran: cleanLampiran,
    });
    return {
      ...fb,
      is_fallback: true,
      latensi_ms: Date.now() - startMs,
      sisa_pesan: limitRes.remaining,
      batas_per_jam: runtime.userHourlyLimit,
      dari_cache: false,
      payload_terkirim: defaultPayloadPreview,
    };
  }

  // Cek cache Quick Prompt jika percakapan baru (tanpa riwayat & tanpa lampiran)
  const canCache = cleanRiwayat.length === 0 && !cleanLampiran && runtime.cacheTtlMs > 0;
  const cacheKey = canCache ? buildQuickPromptCacheKey(cleanPertanyaan, cleanKonteks) : null;
  if (cacheKey) {
    const cached = getCachedAiReply(cacheKey, runtime.cacheTtlMs);
    if (cached) {
      return {
        ...cached,
        latensi_ms: Date.now() - startMs,
        sisa_pesan: limitRes.remaining,
        batas_per_jam: runtime.userHourlyLimit,
        dari_cache: true,
      };
    }
  }

  const kompleksitas = classifyQuestionComplexity(cleanPertanyaan);
  const orderedTiers = orderTiersForRouting(configuredTiers, kompleksitas, runtime.smartRouting);
  const primaryTierNumber = orderedTiers[0]?.tier ?? 1;

  let percobaanJaringan = 0;
  let alasanTerakhir = "all_models_limited";
  let lastPayload = defaultPayloadPreview;

  for (const tier of orderedTiers) {
    const sisaBudgetMs = runtime.totalTimeoutMs - (Date.now() - startMs);
    if (sisaBudgetMs <= 25) {
      alasanTerakhir = "timeout";
      break;
    }

    const userTierCheck = canUserUseTier(tier, userKey);
    if (!userTierCheck.ok) {
      continue;
    }

    for (let keyIndex = 0; keyIndex < tier.apiKeys.length; keyIndex += 1) {
      const budgetNowMs = runtime.totalTimeoutMs - (Date.now() - startMs);
      if (budgetNowMs <= 25) {
        alasanTerakhir = "timeout";
        break;
      }

      const gate = canUseTierKey(tier, keyIndex);
      if (!gate.ok) {
        continue;
      }

      percobaanJaringan += 1;
      const attemptTimeoutMs = Math.min(tier.timeoutMs, budgetNowMs);
      const res = await callProviderTierKey({
        tier,
        apiKey: tier.apiKeys[keyIndex],
        messages,
        timeoutMs: attemptTimeoutMs,
        fetchImpl,
      });

      if (res.payload) {
        lastPayload = res.payload;
      }

      if (res.ok) {
        recordTierSuccess(tier, keyIndex, userKey);
        const angkaSah = kumpulkanAngkaSah(
          JSON.stringify(cleanKonteks),
          Object.values(JUKNIS_2027).join(" "),
          cleanPertanyaan,
          cleanLampiran?.teks_ekstrak,
          ...cleanRiwayat.filter((m) => m.role === "user").map((m) => m.content)
        );
        const saring = saringAngkaKarangan(res.content, angkaSah);
        // Bila sebagian besar jawaban terbuang, jawaban tidak utuh: pakai panduan deterministik.
        if (
          saring.kalimat_dibuang > 0 &&
          (saring.teks.length < 60 || saring.teks.length < res.content.length * 0.4)
        ) {
          console.warn("[AI Konsul] jawaban memuat angka tanpa dasar data:", saring.angka_dibuang.join(", "));
          const fb = buildFallbackAnswer({
            pertanyaan: cleanPertanyaan,
            konteks: cleanKonteks,
            alasan: "angka_tidak_terverifikasi",
            limitInfo: { limit: runtime.userHourlyLimit },
            lampiran: cleanLampiran,
          });
          return {
            ...fb,
            is_fallback: true,
            latensi_ms: Date.now() - startMs,
            sisa_pesan: limitRes.remaining,
            batas_per_jam: runtime.userHourlyLimit,
            dari_cache: false,
            angka_disaring: saring.angka_dibuang,
            payload_terkirim: res.payload,
          };
        }
        const label = koreksiLabelKeketatan(saring.teks, petaLabelKeketatan(cleanKonteks));
        const resultObj = {
          jawaban: label.teks,
          koreksi_label_keketatan: label.koreksi_label,
          angka_disaring: saring.angka_dibuang,
          mode: "ai",
          badge: "Pathy",
          is_fallback: false,
          alasan_fallback: null,
          latensi_ms: Date.now() - startMs,
          sisa_pesan: limitRes.remaining,
          batas_per_jam: runtime.userHourlyLimit,
          sumber: SUMBER_DATA,
          model_digunakan: tier.model,
          tier_digunakan: tier.tier,
          provider_digunakan: tier.provider,
          failover_terjadi: percobaanJaringan > 1 || tier.tier !== primaryTierNumber,
          rute_kompleksitas: kompleksitas,
          dari_cache: false,
          payload_terkirim: res.payload,
        };

        if (cacheKey) {
          setCachedAiReply(cacheKey, resultObj);
        }

        return resultObj;
      }

      console.warn(
        "[AI Konsul] tier gagal:",
        tier.tier,
        tier.provider,
        tier.model,
        res.reason,
        "HTTP",
        res.status,
        (res.errorText || "").replace(/\s+/g, " ").slice(0, 180)
      );

      markTierKeyFailure(tier, keyIndex, {
        status: res.status,
        retryAfterMs: res.retryAfterMs,
        errorText: res.errorText,
        cooldown429Ms: runtime.cooldown429Ms,
        cooldownErrorMs: runtime.cooldownErrorMs,
      });

      if (res.reason === "timeout") {
        alasanTerakhir = "timeout";
        // Jika satu key timeout pada provider/model yang sama, langsung pindah ke tier lebih cepat (mis. Groq)
        break;
      } else if (res.status === 503) {
        alasanTerakhir = "http_error";
        break;
      } else if (res.reason === "quota_429") {
        alasanTerakhir = "quota_429";
      } else if (alasanTerakhir === "all_models_limited") {
        alasanTerakhir = res.reason || "http_error";
      }
    }
  }

  const fb = buildFallbackAnswer({
    pertanyaan: cleanPertanyaan,
    konteks: cleanKonteks,
    alasan: percobaanJaringan === 0 ? "all_models_limited" : alasanTerakhir,
    limitInfo: { limit: runtime.userHourlyLimit },
    lampiran: cleanLampiran,
  });

  return {
    ...fb,
    is_fallback: true,
    latensi_ms: Date.now() - startMs,
    sisa_pesan: limitRes.remaining,
    batas_per_jam: runtime.userHourlyLimit,
    dari_cache: false,
    payload_terkirim: lastPayload,
  };
}
