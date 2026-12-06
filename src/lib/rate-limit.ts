/**
 * Rate limiter de janela deslizante em memória com limpeza automática
 * de chaves expiradas e limite de tamanho para evitar crescimento ilimitado.
 */

interface Bucket {
  timestamps: number[];
}

const MAX_BUCKETS = 2000;
const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function pruneExpired(cutoff: number) {
  if (buckets.size < MAX_BUCKETS / 2) return;
  for (const [k, bucket] of buckets) {
    const active = bucket.timestamps.filter((t) => t > cutoff);
    if (active.length === 0) buckets.delete(k);
    else bucket.timestamps = active;
  }
  while (buckets.size >= MAX_BUCKETS) {
    const firstKey = buckets.keys().next().value;
    if (!firstKey) break;
    buckets.delete(firstKey);
  }
}

export function checkRateLimit(
  key: string,
  options: { limit?: number; windowMs?: number; now?: number } = {},
): RateLimitResult {
  const limit = options.limit ?? 5;
  const windowMs = options.windowMs ?? 60_000;
  const now = options.now ?? Date.now();
  const cutoff = now - windowMs;

  pruneExpired(cutoff);

  const bucket = buckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, bucket);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  bucket.timestamps.push(now);
  buckets.set(key, bucket);
  return {
    allowed: true,
    remaining: Math.max(0, limit - bucket.timestamps.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimitStore() {
  buckets.clear();
}
