import { checkRateLimit } from "../rate-limit.js";
import { buildAiContext, SYSTEM_PROMPT } from "./context-builder.js";
import { buildFallbackAnswer, sanitizeDiagnosisWords } from "./fallback.js";
import { stripPii, stripPiiText } from "./pii-filter.js";

export { stripPii, stripPiiText, buildAiContext, buildFallbackAnswer, sanitizeDiagnosisWords };

const DEFAULT_TIMEOUT_MS = 6000;
const MAX_PESAN_PER_SESI = 10;
const SESI_WINDOW_MS = 60 * 60 * 1000; // 1 jam

function resolveAiConfig(env = process.env) {
  const apiKey = env.AI_API_KEY || "";
  const model = env.AI_MODEL || "gemini-2.0-flash";
  const timeoutMs = Number(env.AI_TIMEOUT_MS || DEFAULT_TIMEOUT_MS);
  const endpoint =
    env.AI_API_URL || "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
  return { apiKey, model, timeoutMs, endpoint };
}

/**
 * Menjawab pertanyaan konsultasi jalur PTN dengan filter PII, batas 10 pesan/sesi,
 * timeout 6 detik, dan fallback template tanpa error merah.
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

  const { apiKey, model, timeoutMs, endpoint } = resolveAiConfig(env);

  const payload = {
    model,
    temperature: 0.3,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: JSON.stringify({
          pertanyaan: cleanPertanyaan,
          konteks_perkiraan: cleanKonteks,
        }),
      },
    ],
  };

  if (!apiKey || typeof fetchImpl !== "function") {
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
      payload_terkirim: payload,
    };
  }

  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (response.status === 429 || !response.ok) {
      const fb = buildFallbackAnswer({
        pertanyaan: cleanPertanyaan,
        konteks: cleanKonteks,
        alasan: response.status === 429 ? "quota_429" : "http_error",
      });
      return {
        ...fb,
        is_fallback: true,
        latensi_ms: Date.now() - startMs,
        sisa_pesan: limitRes.remaining,
        payload_terkirim: payload,
      };
    }

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content;
    if (!rawContent || typeof rawContent !== "string") {
      throw new Error("Respons AI kosong");
    }

    return {
      jawaban: sanitizeDiagnosisWords(rawContent),
      mode: "ai",
      badge: "Perkiraan · API Resmi SNPMB 2026",
      is_fallback: false,
      alasan_fallback: null,
      latensi_ms: Date.now() - startMs,
      sisa_pesan: limitRes.remaining,
      sumber: "API Resmi SNPMB 2026",
      payload_terkirim: payload,
    };
  } catch (err) {
    const isTimeout = err?.name === "TimeoutError" || err?.name === "AbortError";
    const fb = buildFallbackAnswer({
      pertanyaan: cleanPertanyaan,
      konteks: cleanKonteks,
      alasan: isTimeout ? "timeout" : "network_error",
    });
    return {
      ...fb,
      is_fallback: true,
      latensi_ms: Date.now() - startMs,
      sisa_pesan: limitRes.remaining,
      payload_terkirim: payload,
    };
  }
}
