/**
 * Tests for the in-process rate limiter.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

// We need to reset the module between tests to get a fresh store
// Use vi.isolateModules for that, or just test the logic directly.
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

describe('checkRateLimit', () => {
  // Use a unique key per test group to avoid cross-test pollution
  it('allows requests within limit', () => {
    const key = `test-allow-${Date.now()}`;
    const opts = { limit: 3, windowSeconds: 60 };

    expect(checkRateLimit(key, opts).allowed).toBe(true);
    expect(checkRateLimit(key, opts).allowed).toBe(true);
    expect(checkRateLimit(key, opts).allowed).toBe(true);
  });

  it('blocks requests over limit', () => {
    const key = `test-block-${Date.now()}`;
    const opts = { limit: 2, windowSeconds: 60 };

    checkRateLimit(key, opts); // 1
    checkRateLimit(key, opts); // 2
    const result = checkRateLimit(key, opts); // 3 — should be blocked

    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('tracks remaining count correctly', () => {
    const key = `test-remaining-${Date.now()}`;
    const opts = { limit: 5, windowSeconds: 60 };

    const first = checkRateLimit(key, opts);
    expect(first.remaining).toBe(4);

    const second = checkRateLimit(key, opts);
    expect(second.remaining).toBe(3);
  });

  it('resets after window expires', () => {
    vi.useFakeTimers();

    const key = `test-reset-${Date.now()}`;
    const opts = { limit: 1, windowSeconds: 10 };

    checkRateLimit(key, opts); // 1 — uses up limit
    expect(checkRateLimit(key, opts).allowed).toBe(false);

    // Advance past the window
    vi.advanceTimersByTime(11_000);

    // Should be allowed again in a fresh window
    expect(checkRateLimit(key, opts).allowed).toBe(true);

    vi.useRealTimers();
  });

  it('uses separate buckets for different keys', () => {
    const opts = { limit: 1, windowSeconds: 60 };
    const keyA = `test-sep-a-${Date.now()}`;
    const keyB = `test-sep-b-${Date.now()}`;

    checkRateLimit(keyA, opts); // exhaust keyA

    expect(checkRateLimit(keyA, opts).allowed).toBe(false);
    expect(checkRateLimit(keyB, opts).allowed).toBe(true); // keyB unaffected
  });
});

describe('getClientIp', () => {
  function makeReq(headers: Record<string, string>): Request {
    return new Request('http://localhost/test', { headers });
  }

  it('prefers x-real-ip', () => {
    const req = makeReq({ 'x-real-ip': '1.2.3.4', 'x-forwarded-for': '9.9.9.9' });
    expect(getClientIp(req)).toBe('1.2.3.4');
  });

  it('falls back to x-forwarded-for first entry', () => {
    const req = makeReq({ 'x-forwarded-for': '5.6.7.8, 10.0.0.1' });
    expect(getClientIp(req)).toBe('5.6.7.8');
  });

  it('falls back to "unknown" when no IP headers', () => {
    const req = makeReq({});
    expect(getClientIp(req)).toBe('unknown');
  });
});
