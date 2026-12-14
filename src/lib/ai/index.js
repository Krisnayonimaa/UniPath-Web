import { checkRateLimit } from "../rate-limit.js";
import { buildAiContext, SYSTEM_PROMPT } from "./context-builder.js";
import { buildFallbackAnswer, sanitizeDiagnosisWords } from "./fallback.js";
import { stripPii, stripPiiText } from "./pii-filter.js";

export { stripPii, stripPiiText, buildAiContext, buildFallbackAnswer, sanitizeDiagnosisWords };

const DEFAULT_TIMEOUT_MS = 6000;
const MAX_PESAN_PER_SESI = 25;
const SESI_WINDOW_MS = 60 * 60 * 1000; // 1 jam

const GOOGLE_OPENAI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const GROQ_OPENAI_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export function resolveProviderChain(env = process.env) {
  const chain = [];

  if (env.GOOGLE_AI_API_KEY) {
    chain.push({
      provider: "google",
      endpoint: GOOGLE_OPENAI_ENDPOINT,
      apiKey: env.GOOGLE_AI_API_KEY,
      model: env.GOOGLE_AI_MODEL || "gemma-4-31b-it",
    });
  }

  if (env.GROQ_API_KEY) {
    chain.push(
      {
        provider: "groq",
        endpoint: GROQ_OPENAI_ENDPOINT,
        apiKey: env.GROQ_API_KEY,
        model: env.GROQ_MODEL_1 || "openai/gpt-oss-120b",
      },
      {
        provider: "groq",
        endpoint: GROQ_OPENAI_ENDPOINT,
        apiKey: env.GROQ_API_KEY,
        model: env.GROQ_MODEL_2 || "qwen/qwen3.8-27b",
      }
    );
  }

  if (env.OPENROUTER_API_KEY) {
    chain.push(
      {
        provider: "openrouter",
        endpoint: OPENROUTER_ENDPOINT,
        apiKey: env.OPENROUTER_API_KEY,
        model: env.OPENROUTER_MODEL_1 || "nvidia/nemotron-3-ultra:free",
      },
      {
        provider: "openrouter",
        endpoint: OPENROUTER_ENDPOINT,
        apiKey: env.OPENROUTER_API_KEY,
        model: env.OPENROUTER_MODEL_2 || "openrouter/free",
      }
    );
  }

  // Kompatibilitas mundur jika hanya memakai AI_API_KEY tunggal
  if (chain.length === 0 && env.AI_API_KEY) {
    chain.push({
      provider: "custom",
      endpoint: env.AI_API_URL || GOOGLE_OPENAI_ENDPOINT,
      apiKey: env.AI_API_KEY,
      model: env.AI_MODEL || "gemma-4-31b-it",
    });
  }

  return chain;
}

/**
 * Menjawab pertanyaan konsultasi jalur PTN dengan filter PII, batas 25 pesan/jam per user,
 * rantai fallback multi-provider (Google AI -> Groq -> OpenRouter), dan fallback template.
 */
export async function jawabKonsulAi({
  pertanyaan,
  konteks = {},
  sessionId = "anon",
  fetchImpl = globalThis.fetch,
  env = process.env,
} = {}) {
  const startMs = Date.now();
  const cleanPertanyaan = stripPiiText(pertanyaan);
  const cleanKonteks = stripPii(konteks);

  const limitRes = checkRateLimit(`ai_konsul:${sessionId}`, {
    limit: MAX_PESAN_PER_SESI,
    windowMs: SESI_WINDOW_MS,
  });

  if (!limitRes.allowed) {
    const fb = buildFallbackAnswer({
      pertanyaan: cleanPertanyaan,
      konteks: cleanKonteks,
      alasan: "rate_limit",
    });
    return {
      ...fb,
      is_fallback: true,
      latensi_ms: Date.now() - startMs,
      sisa_pesan: 0,
      payload_terkirim: null,
    };
  }

  const chain = resolveProviderChain(env);
  const timeoutMs = Number(env.AI_TIMEOUT_MS || DEFAULT_TIMEOUT_MS);
  const baseMessages = [
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "user",
      content: JSON.stringify({
        pertanyaan: cleanPertanyaan,
        konteks_perkiraan: cleanKonteks,
      }),
    },
  ];

  const defaultPayload = {
    model: chain[0]?.model || env.AI_MODEL || "gemma-4-31b-it",
    temperature: 0.3,
    messages: baseMessages,
  };

  if (chain.length === 0 || typeof fetchImpl !== "function") {
    const fb = buildFallbackAnswer({
      pertanyaan: cleanPertanyaan,
      konteks: cleanKonteks,
      alasan: "no_api_key",
    });
    return {
      ...fb,
      is_fallback: true,
      latensi_ms: Date.now() - startMs,
      sisa_pesan: limitRes.remaining,
      payload_terkirim: defaultPayload,
    };
  }

  let lastReason = "unavailable";
  let lastPayload = defaultPayload;

  for (const candidate of chain) {
    const payload = {
      model: candidate.model,
      temperature: 0.3,
      messages: baseMessages,
    };
    lastPayload = payload;

    try {
      const response = await fetchImpl(candidate.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${candidate.apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (response.status === 429) {
        lastReason = "quota_429";
        continue;
      }
      if (!response.ok) {
        lastReason = "http_error";
        continue;
      }

      const data = await response.json();
      const rawContent = data?.choices?.[0]?.message?.content;
      if (!rawContent || typeof rawContent !== "string") {
        lastReason = "empty_response";
        continue;
      }

      return {
        jawaban: sanitizeDiagnosisWords(rawContent),
        mode: "ai",
        badge: "Perkiraan · API Resmi SNPMB 2026",
        is_fallback: false,
        alasan_fallback: null,
        model_digunakan: candidate.model,
        latensi_ms: Date.now() - startMs,
        sisa_pesan: limitRes.remaining,
        sumber: "API Resmi SNPMB 2026",
        payload_terkirim: payload,
      };
    } catch (err) {
      const isTimeout = err?.name === "TimeoutError" || err?.name === "AbortError";
      lastReason = isTimeout ? "timeout" : "network_error";
    }
  }

  const fb = buildFallbackAnswer({
    pertanyaan: cleanPertanyaan,
    konteks: cleanKonteks,
    alasan: lastReason,
  });
  return {
    ...fb,
    is_fallback: true,
    latensi_ms: Date.now() - startMs,
    sisa_pesan: limitRes.remaining,
    payload_terkirim: lastPayload,
  };
}
