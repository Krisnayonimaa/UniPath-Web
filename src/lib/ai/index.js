import { checkRateLimit } from "../rate-limit.js";
import {
  getAiConfigSummary,
  resolveAiRuntimeConfig,
  resolveAiTiers,
} from "./config.js";
import { buildAiContext, SYSTEM_PROMPT } from "./context-builder.js";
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
    // Isi gambar (data_url) sengaja dibuang: foto rapor/kartu memuat nama & NISN (AGENTS.md aturan 7).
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
        const resultObj = {
          jawaban: res.content,
          mode: "ai",
          badge: "Perkiraan · API Resmi SNPMB 2026",
          is_fallback: false,
          alasan_fallback: null,
          latensi_ms: Date.now() - startMs,
          sisa_pesan: limitRes.remaining,
          batas_per_jam: runtime.userHourlyLimit,
          sumber: "API Resmi SNPMB 2026",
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
