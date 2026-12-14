import { checkRateLimit } from "../rate-limit.js";
import {
  getAiConfigSummary,
  resolveAiRuntimeConfig,
  resolveAiTiers,
} from "./config.js";
import { buildAiContext, SYSTEM_PROMPT } from "./context-builder.js";
import { buildFallbackAnswer, sanitizeDiagnosisWords } from "./fallback.js";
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
 * pertanyaan standar langsung ke Gemma 4 31B agar kuota Hydrogen awet.
 */
export function classifyQuestionComplexity(pertanyaan = "", { riwayat = [] } = {}) {
  const clean = String(pertanyaan || "").trim();
  if (clean.length >= 90) {
    return "complex";
  }
  if (Array.isArray(riwayat) && riwayat.length >= 2) {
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

function orderTiersForRouting(tiers, complexity, smartRouting) {
  if (!smartRouting || tiers.length <= 1) {
    return tiers;
  }
  if (complexity === "complex") {
    return tiers;
  }
  // Pertanyaan standar: mulai dari Tier 2 (Gemma 4 31B -> Groq -> OpenRouter),
  // simpan Tier 1 (Hydrogen) di paling akhir sebagai cadangan darurat.
  const regular = tiers.filter((t) => t.role !== "smart_complex");
  const complexOnly = tiers.filter((t) => t.role === "smart_complex");
  return [...regular, ...complexOnly];
}

/**
 * Menjawab pertanyaan konsultasi jalur PTN dengan filter PII, batas 25 pesan/jam per user,
 * Smart Routing 6-tier multi-provider failover, circuit breaker, dan fallback template.
 */
export async function jawabKonsulAi({
  pertanyaan,
  konteks = {},
  riwayat = [],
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
  const userKey = userId ? `user:${userId}` : `session:${sessionId}`;

  const limitKey = userId ? `ai_konsul_user:${userId}` : `ai_konsul:${sessionId}`;
  const limitRes = checkRateLimit(limitKey, {
    limit: runtime.userHourlyLimit,
    windowMs: runtime.userHourlyWindowMs,
  });

  if (!limitRes.allowed) {
    const fb = buildFallbackAnswer({
      pertanyaan: cleanPertanyaan,
      konteks: cleanKonteks,
      alasan: "rate_limit",
      limitInfo: { limit: runtime.userHourlyLimit },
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

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...cleanRiwayat,
    {
      role: "user",
      content: JSON.stringify({
        pertanyaan: cleanPertanyaan,
        konteks_perkiraan: cleanKonteks,
      }),
    },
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

  // Cek cache Quick Prompt jika percakapan baru (tanpa riwayat)
  const canCache = cleanRiwayat.length === 0 && runtime.cacheTtlMs > 0;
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

  const kompleksitas = classifyQuestionComplexity(cleanPertanyaan, { riwayat: cleanRiwayat });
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
