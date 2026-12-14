type Bucket = { count: number; resetAt: number };

const buckets = globalThis as unknown as {
  __ohqRateLimit?: Map<string, Bucket>;
};

function store(): Map<string, Bucket> {
  buckets.__ohqRateLimit ??= new Map();
  return buckets.__ohqRateLimit;
}

/** Simple per-viewer sliding window. Returns retry-after seconds when limited. */
export function takeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const map = store();
  const current = map.get(key);
  if (!current || current.resetAt <= now) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }
  if (current.count >= limit) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }
  current.count += 1;
  return { ok: true };
}
