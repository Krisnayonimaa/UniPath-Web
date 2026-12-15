import { sanitizeDiagnosisWords } from "./fallback.js";

/**
 * Membersihkan blok reasoning (<think>...</think>), spasi berlebih, dan istilah diagnosis.
 */
export function cleanModelOutput(text) {
  if (typeof text !== "string") {
    return "";
  }
  const withoutThink = text
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return sanitizeDiagnosisWords(withoutThink);
}

/**
 * Membaca header Retry-After menjadi milidetik (0 jika tidak ada/tidak valid).
 */
export function parseRetryAfterMs(headers) {
  if (!headers || typeof headers.get !== "function") {
    return 0;
  }
  const raw = headers.get("retry-after");
  if (!raw) return 0;

  const seconds = Number(raw);
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.ceil(seconds * 1000);
  }

  const parsedDate = Date.parse(raw);
  if (Number.isFinite(parsedDate)) {
    const diff = parsedDate - Date.now();
    return diff > 0 ? diff : 0;
  }
  return 0;
}

/**
 * Menyusun payload OpenAI-compatible untuk provider target (mendukung Vision multimodal).
 */
export function buildProviderPayload(
  tier,
  messages,
  { includeReasoning = true, lampiran = null } = {}
) {
  let finalMessages = messages;

  if (lampiran?.is_image && lampiran?.data_url && tier?.supportsVision) {
    finalMessages = messages.map((msg, idx) => {
      if (idx === messages.length - 1 && msg.role === "user" && typeof msg.content === "string") {
        return {
          role: "user",
          content: [
            { type: "text", text: msg.content },
            { type: "image_url", image_url: { url: lampiran.data_url } },
          ],
        };
      }
      return msg;
    });
  }

  const payload = {
    model: tier.model,
    temperature: 0.3,
    max_tokens: tier.maxTokens || 650,
    messages: finalMessages,
  };

  if (includeReasoning) {
    if (tier.reasoningEffort) {
      payload.reasoning_effort = tier.reasoningEffort;
    }
    if (tier.openrouterReasoning) {
      payload.reasoning = tier.openrouterReasoning;
    }
  }

  return payload;
}

async function postChatCompletion({ endpoint, apiKey, extraHeaders = {}, payload, timeoutMs, fetchImpl }) {
  return fetchImpl(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(Math.max(10, timeoutMs)),
  });
}

/**
 * Memanggil satu tier & API key dengan timeout terkontrol serta retry otomatis bila
 * parameter reasoning opsional ditolak dengan HTTP 400.
 */
export async function callProviderTierKey({
  tier,
  apiKey,
  messages,
  lampiran = null,
  timeoutMs,
  fetchImpl = globalThis.fetch,
}) {
  const startAt = Date.now();
  let payload = buildProviderPayload(tier, messages, {
    includeReasoning: true,
    lampiran,
  });
  const hasOptionalReasoning = Boolean(tier.reasoningEffort || tier.openrouterReasoning);

  try {
    let response = await postChatCompletion({
      endpoint: tier.endpoint,
      apiKey,
      extraHeaders: tier.extraHeaders,
      payload,
      timeoutMs,
      fetchImpl,
    });

    if (response.status === 400 && hasOptionalReasoning) {
      const elapsed = Date.now() - startAt;
      const remainingMs = timeoutMs - elapsed;
      if (remainingMs > 300) {
        payload = buildProviderPayload(tier, messages, {
          includeReasoning: false,
          lampiran,
        });
        response = await postChatCompletion({
          endpoint: tier.endpoint,
          apiKey,
          extraHeaders: tier.extraHeaders,
          payload,
          timeoutMs: remainingMs,
          fetchImpl,
        });
      }
    }

    if (!response.ok) {
      const retryAfterMs = parseRetryAfterMs(response.headers);
      let errorText = "";
      if (typeof response.text === "function") {
        errorText = await response.text().catch(() => "");
      }
      return {
        ok: false,
        reason: response.status === 429 ? "quota_429" : "http_error",
        status: response.status,
        retryAfterMs,
        errorText: errorText.slice(0, 300),
        payload,
      };
    }

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content;
    const cleaned = cleanModelOutput(rawContent);

    if (!cleaned) {
      return {
        ok: false,
        reason: "empty_response",
        status: 502,
        retryAfterMs: 0,
        errorText: "Respons AI kosong",
        payload,
      };
    }

    return {
      ok: true,
      content: cleaned,
      payload,
    };
  } catch (err) {
    const isTimeout = err?.name === "TimeoutError" || err?.name === "AbortError";
    return {
      ok: false,
      reason: isTimeout ? "timeout" : "network_error",
      status: 0,
      retryAfterMs: 0,
      errorText: err?.message || "Gagal menghubungi layanan AI",
      payload,
    };
  }
}
