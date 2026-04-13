/**
 * In-process sliding-window rate limiter for Next.js Route Handlers.
 *
 * Works well on single-instance deployments and Vercel warm instances.
 * For multi-instance / distributed deployments replace the Map with
 * @upstash/ratelimit backed by Upstash Redis or Vercel KV.
 *
 * CHANGED FROM v7.0: New file — rate limiting was entirely absent.
 */

interface RateEntry {
  count: number;
  windowStart: number;
}

const store = new Map<string, RateEntry>();

// Evict stale entries every 5 minutes to prevent unbounded memory growth
if (typeof setInterval !== 'undefined') {
  setInterval(
    () => {
      const cutoff = Date.now() - 3_600_000; // older than 1 hour
      for (const [key, entry] of store.entries()) {
        if (entry.windowStart < cutoff) store.delete(key);
      }
    },
    5 * 60 * 1000,
  );
}

export interface RateLimitOptions {
  /** Maximum requests allowed within the window */
  limit: number;
  /** Window duration in seconds */
  windowSeconds: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Check whether `key` (typically an IP address) is within the rate limit.
 * Mutates the internal store atomically for the current process.
 */
export function checkRateLimit(key: string, opts: RateLimitOptions): RateLimitResult {
  const { limit, windowSeconds } = opts;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const entry = store.get(key);

  if (!entry || now - entry.windowStart > windowMs) {
    store.set(key, { count: 1, windowStart: now });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (entry.count >= limit) {
    const retryAfterSeconds = Math.ceil((entry.windowStart + windowMs - now) / 1000);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count, retryAfterSeconds: 0 };
}

/**
 * Extract the best-effort client IP from a Next.js Request.
 * Vercel sets x-real-ip; most other reverse proxies set x-forwarded-for.
 */
export function getClientIp(req: Request): string {
  const headers = req.headers;
  return (
    headers.get('x-real-ip') ??
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  );
}
