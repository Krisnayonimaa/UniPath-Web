// shortcut: counter in-memory per proses, cukup untuk 1 proses VPS; pindah ke MongoDB bila scale-out.
const buckets = globalThis._unipathRateLimits || new Map();
globalThis._unipathRateLimits = buckets;

let lastSweepAt = 0;

function sweepExpired(now) {
  if (now - lastSweepAt < 60_000) {
    return;
  }
  lastSweepAt = now;
  for (const [key, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

/**
 * Pemeriksa rate limit in-memory berbasis sliding window sederhana.
 */
export function checkRateLimit(key, { limit = 10, windowMs = 60_000 } = {}) {
  const now = Date.now();
  sweepExpired(now);

  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    const next = { count: 1, resetAt: now + windowMs };
    buckets.set(key, next);
    return {
      allowed: true,
      count: 1,
      remaining: Math.max(0, limit - 1),
      resetAt: next.resetAt,
    };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      count: current.count,
      remaining: 0,
      resetAt: current.resetAt,
    };
  }

  current.count += 1;
  return {
    allowed: true,
    count: current.count,
    remaining: Math.max(0, limit - current.count),
    resetAt: current.resetAt,
  };
}

export function resetRateLimit(key) {
  buckets.delete(key);
}
