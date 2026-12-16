/**
 * Parser & validator konfigurasi multi-provider Bot Konsul AI (6-Tier + Multi-Key Pool).
 * Tidak pernah mengembalikan nilai API key pada ringkasan status.
 */

const DEFAULT_ENDPOINTS = {
  google: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
  groq: "https://api.groq.com/openai/v1/chat/completions",
  openrouter: "https://openrouter.ai/api/v1/chat/completions",
};

/**
 * Mengubah string angka env menjadi bilangan bulat positif, atau fallback jika tidak valid.
 */
export function parsePositiveInt(val, fallback) {
  if (val === undefined || val === null || val === "") {
    return fallback;
  }
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) {
    return fallback;
  }
  return Math.floor(num);
}

/**
 * Mengumpulkan daftar API key unik per provider dari *_API_KEYS, *_API_KEY, dan *_API_KEY_1..10.
 */
export function collectProviderKeys(env = process.env, prefix) {
  const seen = new Set();
  const keys = [];

  const pushKey = (raw) => {
    if (typeof raw !== "string") return;
    const trimmed = raw.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    keys.push(trimmed);
  };

  const multi = env[`${prefix}_API_KEYS`];
  if (typeof multi === "string" && multi.trim()) {
    for (const part of multi.split(/[,;\n]+/)) {
      pushKey(part);
    }
  }

  pushKey(env[`${prefix}_API_KEY`]);

  for (let i = 1; i <= 10; i += 1) {
    pushKey(env[`${prefix}_API_KEY_${i}`]);
  }

  return keys;
}

/**
 * Menyusun konfigurasi runtime global untuk Bot Konsul AI.
 */
export function resolveAiRuntimeConfig(env = process.env) {
  const userHourlyLimit = parsePositiveInt(
    env.AI_USER_HOURLY_LIMIT ?? env.AI_USER_SESSION_LIMIT,
    25
  );
  const userHourlyWindowMs = parsePositiveInt(
    env.AI_USER_HOURLY_WINDOW_MS ?? env.AI_USER_SESSION_WINDOW_MS,
    60 * 60 * 1000
  );

  const hasMultiProviderKeys =
    collectProviderKeys(env, "GOOGLE_AI").length > 0 ||
    collectProviderKeys(env, "GROQ").length > 0 ||
    collectProviderKeys(env, "OPENROUTER").length > 0;

  // Beri budget total 12s untuk rantai multi-provider; hormati AI_TIMEOUT_MS jika mode single-key lama.
  let totalTimeoutMs = 12000;
  if (env.AI_TOTAL_TIMEOUT_MS !== undefined && env.AI_TOTAL_TIMEOUT_MS !== "") {
    totalTimeoutMs = parsePositiveInt(env.AI_TOTAL_TIMEOUT_MS, 12000);
  } else if (!hasMultiProviderKeys && env.AI_TIMEOUT_MS !== undefined && env.AI_TIMEOUT_MS !== "") {
    totalTimeoutMs = parsePositiveInt(env.AI_TIMEOUT_MS, 6000);
  }

  const cacheTtlMs =
    env.AI_CACHE_TTL_MS !== undefined && env.AI_CACHE_TTL_MS !== ""
      ? Math.max(0, Number(env.AI_CACHE_TTL_MS) || 0)
      : 300_000;

  return {
    userHourlyLimit,
    userHourlyWindowMs,
    totalTimeoutMs,
    cooldown429Ms: parsePositiveInt(env.AI_COOLDOWN_429_MS, 60_000),
    cooldownErrorMs: parsePositiveInt(env.AI_COOLDOWN_ERROR_MS, 30_000),
    cacheTtlMs,
    maxOutputTokens: parsePositiveInt(env.AI_MAX_OUTPUT_TOKENS, 650),
    smartRouting: String(env.AI_SMART_ROUTING ?? "true").toLowerCase() !== "false",
  };
}

/**
 * Menyusun daftar berurutan 6 tier model (Google AI Studio, Groq, OpenRouter)
 * dengan kompatibilitas mundur jika hanya AI_API_KEY lama yang diisi.
 */
export function resolveAiTiers(env = process.env) {
  const googleKeys = collectProviderKeys(env, "GOOGLE_AI");
  const groqKeys = collectProviderKeys(env, "GROQ");
  const openrouterKeys = collectProviderKeys(env, "OPENROUTER");

  const hasMultiProviderKeys =
    googleKeys.length > 0 || groqKeys.length > 0 || openrouterKeys.length > 0;

  // Kompatibilitas mundur untuk konfigurasi AI_API_KEY tunggal lama (termasuk unit test A2/A4).
  if (!hasMultiProviderKeys && typeof env.AI_API_KEY === "string" && env.AI_API_KEY.trim()) {
    return [
      {
        id: "legacy_single",
        tier: 1,
        provider: "legacy",
        label: "Model Tunggal",
        model: (env.AI_MODEL || "gemini-2.0-flash").trim(),
        endpoint: (env.AI_API_URL || DEFAULT_ENDPOINTS.google).trim(),
        apiKeys: [env.AI_API_KEY.trim()],
        rpm: 60,
        rpd: 10000,
        userDailyLimit: 0,
        poolKey: null,
        poolRpm: 0,
        poolRpd: 0,
        timeoutMs: parsePositiveInt(env.AI_TIMEOUT_MS, 6000),
        maxTokens: parsePositiveInt(env.AI_MAX_OUTPUT_TOKENS, 650),
        supportsVision: true,
        role: "primary",
        reasoningEffort: null,
        openrouterReasoning: null,
        extraHeaders: {},
      },
    ];
  }

  const maxOut = parsePositiveInt(env.AI_MAX_OUTPUT_TOKENS, 650);
  const googleEndpoint = (env.GOOGLE_AI_API_URL || DEFAULT_ENDPOINTS.google).trim();
  const groqEndpoint = (env.GROQ_API_URL || DEFAULT_ENDPOINTS.groq).trim();
  const openrouterEndpoint = (env.OPENROUTER_API_URL || DEFAULT_ENDPOINTS.openrouter).trim();
  const appPublicUrl = (env.APP_PUBLIC_URL || "http://localhost:3000").trim();
  const openrouterPoolRpm = parsePositiveInt(env.AI_OPENROUTER_POOL_RPM, 18);
  const openrouterPoolRpd = parsePositiveInt(env.AI_OPENROUTER_POOL_RPD, 45);
  const openrouterHeaders = {
    "HTTP-Referer": appPublicUrl,
    "X-Title": "UniPath Bot Konsul",
  };

  return [
    {
      id: "tier1_google_hydrogen",
      tier: 1,
      provider: "google",
      label: "Gemini 4 Hydrogen",
      model: (env.AI_MODEL_TIER1 || "gemini-4-hydrogen").trim(),
      endpoint: googleEndpoint,
      apiKeys: googleKeys,
      rpm: parsePositiveInt(env.AI_TIER1_RPM, 5),
      rpd: parsePositiveInt(env.AI_TIER1_RPD, 15),
      userDailyLimit: parsePositiveInt(env.AI_TIER1_USER_DAILY_LIMIT, 2),
      poolKey: null,
      poolRpm: 0,
      poolRpd: 0,
      timeoutMs: parsePositiveInt(env.AI_TIER1_TIMEOUT_MS, 6000),
      maxTokens: maxOut,
      supportsVision: true,
      role: "smart_complex",
      reasoningEffort: "low",
      openrouterReasoning: null,
      extraHeaders: {},
    },
    {
      id: "tier2_google_gemma",
      tier: 2,
      provider: "google",
      label: "Gemma 4 31B",
      model: (env.AI_MODEL_TIER2 || "gemma-4-31b-it").trim(),
      endpoint: googleEndpoint,
      apiKeys: googleKeys,
      rpm: parsePositiveInt(env.AI_TIER2_RPM, 25),
      rpd: parsePositiveInt(env.AI_TIER2_RPD, 12000),
      userDailyLimit: 0,
      poolKey: null,
      poolRpm: 0,
      poolRpd: 0,
      timeoutMs: parsePositiveInt(env.AI_TIER2_TIMEOUT_MS, 7000),
      maxTokens: maxOut,
      supportsVision: true,
      role: "primary",
      reasoningEffort: null,
      openrouterReasoning: null,
      extraHeaders: {},
    },
    {
      id: "tier3_groq_gpt_oss",
      tier: 3,
      provider: "groq",
      label: "GPT-OSS 120B (Groq)",
      model: (env.AI_MODEL_TIER3 || "openai/gpt-oss-120b").trim(),
      endpoint: groqEndpoint,
      apiKeys: groqKeys,
      rpm: parsePositiveInt(env.AI_TIER3_RPM, 24),
      rpd: parsePositiveInt(env.AI_TIER3_RPD, 900),
      userDailyLimit: 0,
      poolKey: null,
      poolRpm: 0,
      poolRpd: 0,
      timeoutMs: parsePositiveInt(env.AI_TIER3_TIMEOUT_MS, 5000),
      maxTokens: Math.min(maxOut, 550),
      supportsVision: false,
      role: "fast_backup",
      reasoningEffort: "low",
      openrouterReasoning: null,
      extraHeaders: {},
    },
    {
      id: "tier4_groq_qwen",
      tier: 4,
      provider: "groq",
      label: "Qwen 3.8 27B (Groq)",
      model: (env.AI_MODEL_TIER4 || "qwen/qwen3.8-27b").trim(),
      endpoint: groqEndpoint,
      apiKeys: groqKeys,
      rpm: parsePositiveInt(env.AI_TIER4_RPM, 24),
      rpd: parsePositiveInt(env.AI_TIER4_RPD, 900),
      userDailyLimit: 0,
      poolKey: null,
      poolRpm: 0,
      poolRpd: 0,
      timeoutMs: parsePositiveInt(env.AI_TIER4_TIMEOUT_MS, 5000),
      maxTokens: Math.min(maxOut, 550),
      supportsVision: false,
      role: "fast_backup_2",
      reasoningEffort: null,
      openrouterReasoning: null,
      extraHeaders: {},
    },
    {
      id: "tier5_openrouter_nemotron",
      tier: 5,
      provider: "openrouter",
      label: "Nemotron 3 Ultra (OpenRouter)",
      model: (env.AI_MODEL_TIER5 || "nvidia/nemotron-3-ultra-550b-a55b:free").trim(),
      endpoint: openrouterEndpoint,
      apiKeys: openrouterKeys,
      rpm: parsePositiveInt(env.AI_TIER5_RPM, 15),
      rpd: parsePositiveInt(env.AI_TIER5_RPD, 35),
      userDailyLimit: 0,
      poolKey: "openrouter_free",
      poolRpm: openrouterPoolRpm,
      poolRpd: openrouterPoolRpd,
      timeoutMs: parsePositiveInt(env.AI_TIER5_TIMEOUT_MS, 8000),
      maxTokens: Math.min(maxOut, 550),
      supportsVision: false,
      role: "smart_backup",
      reasoningEffort: null,
      openrouterReasoning: { effort: "low", exclude: true },
      extraHeaders: openrouterHeaders,
    },
    {
      id: "tier6_openrouter_free",
      tier: 6,
      provider: "openrouter",
      label: "OpenRouter Free",
      model: (env.AI_MODEL_TIER6 || "openrouter/free").trim(),
      endpoint: openrouterEndpoint,
      apiKeys: openrouterKeys,
      rpm: parsePositiveInt(env.AI_TIER6_RPM, 15),
      rpd: parsePositiveInt(env.AI_TIER6_RPD, 45),
      userDailyLimit: 0,
      poolKey: "openrouter_free",
      poolRpm: openrouterPoolRpm,
      poolRpd: openrouterPoolRpd,
      timeoutMs: parsePositiveInt(env.AI_TIER6_TIMEOUT_MS, 6000),
      maxTokens: Math.min(maxOut, 550),
      supportsVision: true,
      role: "rescue",
      reasoningEffort: null,
      openrouterReasoning: null,
      extraHeaders: openrouterHeaders,
    },
  ];
}

/**
 * Mengembalikan ringkasan konfigurasi aman tanpa pernah menyertakan API key mentah.
 */
export function getAiConfigSummary(env = process.env) {
  const runtime = resolveAiRuntimeConfig(env);
  const tiers = resolveAiTiers(env);

  return {
    user_hourly_limit: runtime.userHourlyLimit,
    total_timeout_ms: runtime.totalTimeoutMs,
    smart_routing: runtime.smartRouting,
    cache_ttl_ms: runtime.cacheTtlMs,
    tiers: tiers.map((t) => ({
      id: t.id,
      tier: t.tier,
      provider: t.provider,
      label: t.label,
      model: t.model,
      role: t.role,
      configured: t.apiKeys.length > 0,
      key_count: t.apiKeys.length,
      rpm_per_key: t.rpm,
      rpd_per_key: t.rpd,
      user_daily_limit: t.userDailyLimit || null,
      timeout_ms: t.timeoutMs,
      pool_key: t.poolKey,
    })),
  };
}
