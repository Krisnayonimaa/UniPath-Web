import { createHash } from "node:crypto";

/**
 * Penjaga kuota per model, multi-key pool, shared OpenRouter pool,
 * circuit breaker cooldown 429/error, dan cache Quick Prompt bebas PII.
 */

// shortcut: kuota per API key in-memory per instance (produksi satu instance di VPS, jadi cukup; bila ditambah instance, tiap instance menghitung sendiri); 429 dari provider tetap jatuh ke fallback. Pindah ke MongoDB bila kuota sering habis. Batas per siswa sudah di MongoDB (rate-limit.js).
function createEmptyState() {
  return {
    tierKeys: new Map(),
    pools: new Map(),
    userTierDaily: new Map(),
    cache: new Map(),
  };
}

function getState() {
  if (!globalThis._unipathAiQuotaState) {
    globalThis._unipathAiQuotaState = createEmptyState();
  }
  return globalThis._unipathAiQuotaState;
}

/**
 * Mengosongkan state kuota in-memory (dipakai di unit test agar terisolasi).
 */
export function resetAiQuotaState() {
  globalThis._unipathAiQuotaState = createEmptyState();
}

function todayKey(now = Date.now()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Makassar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(now));
}

function ensureBucket(map, key, now) {
  const day = todayKey(now);
  let entry = map.get(key);
  if (!entry) {
    entry = {
      minuteTimestamps: [],
      dayKey: day,
      dayCount: 0,
      cooldownUntil: 0,
    };
    map.set(key, entry);
  }
  if (entry.dayKey !== day) {
    entry.dayKey = day;
    entry.dayCount = 0;
  }
  const cutoff = now - 60_000;
  while (entry.minuteTimestamps.length > 0 && entry.minuteTimestamps[0] <= cutoff) {
    entry.minuteTimestamps.shift();
  }
  return entry;
}

/**
 * Mengecek kuota harian khusus per user untuk tier berkuota tipis (mis. Hydrogen).
 */
export function canUserUseTier(tier, userKey, now = Date.now()) {
  if (!tier?.userDailyLimit || tier.userDailyLimit <= 0 || !userKey) {
    return { ok: true, reason: "ok" };
  }
  const state = getState();
  const day = todayKey(now);
  const k = `${tier.id}:${userKey}:${day}`;
  const used = state.userTierDaily.get(k) || 0;
  if (used >= tier.userDailyLimit) {
    return { ok: false, reason: "user_tier_daily_cap" };
  }
  return { ok: true, reason: "ok" };
}

/**
 * Mengecek apakah (tier, keyIndex) siap dipakai (tidak cooldown, di bawah RPM/RPD & pool).
 */
export function canUseTierKey(tier, keyIndex, now = Date.now()) {
  if (!tier?.apiKeys?.[keyIndex]) {
    return { ok: false, reason: "no_api_key" };
  }

  const state = getState();
  const keyBucket = ensureBucket(state.tierKeys, `${tier.id}:${keyIndex}`, now);

  if (keyBucket.cooldownUntil > now) {
    return { ok: false, reason: "cooldown" };
  }
  if (tier.rpm > 0 && keyBucket.minuteTimestamps.length >= tier.rpm) {
    return { ok: false, reason: "rpm_cap" };
  }
  if (tier.rpd > 0 && keyBucket.dayCount >= tier.rpd) {
    return { ok: false, reason: "rpd_cap" };
  }

  if (tier.poolKey) {
    const poolBucket = ensureBucket(state.pools, `${tier.poolKey}:${keyIndex}`, now);
    if (tier.poolRpm > 0 && poolBucket.minuteTimestamps.length >= tier.poolRpm) {
      return { ok: false, reason: "pool_rpm_cap" };
    }
    if (tier.poolRpd > 0 && poolBucket.dayCount >= tier.poolRpd) {
      return { ok: false, reason: "pool_rpd_cap" };
    }
  }

  return { ok: true, reason: "ok" };
}

/**
 * Mencatat penggunaan sukses pada bucket tier, pool (jika ada), dan kuota user tier.
 */
export function recordTierSuccess(tier, keyIndex, userKey, now = Date.now()) {
  const state = getState();
  const keyBucket = ensureBucket(state.tierKeys, `${tier.id}:${keyIndex}`, now);
  keyBucket.minuteTimestamps.push(now);
  keyBucket.dayCount += 1;
  keyBucket.cooldownUntil = 0;

  if (tier.poolKey) {
    const poolBucket = ensureBucket(state.pools, `${tier.poolKey}:${keyIndex}`, now);
    poolBucket.minuteTimestamps.push(now);
    poolBucket.dayCount += 1;
    poolBucket.cooldownUntil = 0;
  }

  if (tier.userDailyLimit > 0 && userKey) {
    const day = todayKey(now);
    const k = `${tier.id}:${userKey}:${day}`;
    state.userTierDaily.set(k, (state.userTierDaily.get(k) || 0) + 1);
  }
}

/**
 * Menandai kegagalan pada (tier, keyIndex) dengan circuit breaker cooldown adaptif.
 */
export function markTierKeyFailure(
  tier,
  keyIndex,
  { status = 0, retryAfterMs = 0, errorText = "", cooldown429Ms = 60_000, cooldownErrorMs = 30_000 } = {},
  now = Date.now()
) {
  const state = getState();
  const keyBucket = ensureBucket(state.tierKeys, `${tier.id}:${keyIndex}`, now);

  let durationMs = cooldownErrorMs;
  if (status === 401 || status === 403) {
    durationMs = 10 * 60_000;
  } else if (status === 429) {
    if (retryAfterMs > 0) {
      durationMs = Math.min(retryAfterMs, 15 * 60_000);
    } else if (/daily|rpd|tpd|per\s*day|quota\s*exceeded|exhausted/i.test(errorText)) {
      durationMs = 30 * 60_000;
    } else {
      durationMs = cooldown429Ms;
    }
  }

  keyBucket.cooldownUntil = Math.max(keyBucket.cooldownUntil, now + durationMs);
  return durationMs;
}

/**
 * Membuat hash kunci cache SHA-256 dari pertanyaan dan konteks anonim.
 */
export function buildQuickPromptCacheKey(pertanyaan, konteks) {
  return createHash("sha256")
    .update(JSON.stringify({ q: String(pertanyaan || "").trim().toLowerCase(), k: konteks || {} }))
    .digest("hex");
}

/**
 * Mengambil jawaban dari cache Quick Prompt bila masih dalam masa TTL.
 */
export function getCachedAiReply(cacheKey, ttlMs = 300_000, now = Date.now()) {
  if (!cacheKey || ttlMs <= 0) return null;
  const state = getState();
  const hit = state.cache.get(cacheKey);
  if (!hit) return null;
  if (now - hit.createdAt > ttlMs) {
    state.cache.delete(cacheKey);
    return null;
  }
  return hit.value;
}

/**
 * Menyimpan jawaban ke cache LRU sederhana (maks 200 entri).
 */
export function setCachedAiReply(cacheKey, value, maxEntries = 200, now = Date.now()) {
  if (!cacheKey || !value) return;
  const state = getState();
  if (state.cache.has(cacheKey)) {
    state.cache.delete(cacheKey);
  }
  state.cache.set(cacheKey, { createdAt: now, value });
  while (state.cache.size > maxEntries) {
    const oldestKey = state.cache.keys().next().value;
    state.cache.delete(oldestKey);
  }
}

/**
 * Mengembalikan snapshot kuota & cooldown per tier secara anonim (tanpa secret).
 */
export function getQuotaSnapshot(tiers = [], now = Date.now()) {
  const state = getState();
  return tiers.map((t) => {
    const keys = t.apiKeys || [];
    let dayUsed = 0;
    let minuteUsed = 0;
    let activeCooldowns = 0;

    for (let i = 0; i < keys.length; i += 1) {
      const bucket = ensureBucket(state.tierKeys, `${t.id}:${i}`, now);
      dayUsed += bucket.dayCount;
      minuteUsed += bucket.minuteTimestamps.length;
      if (bucket.cooldownUntil > now) activeCooldowns += 1;
    }

    return {
      id: t.id,
      tier: t.tier,
      model: t.model,
      provider: t.provider,
      configured: keys.length > 0,
      key_count: keys.length,
      minute_used: minuteUsed,
      minute_cap_total: t.rpm * keys.length,
      day_used: dayUsed,
      day_cap_total: t.rpd * keys.length,
      cooldown_keys: activeCooldowns,
    };
  });
}
