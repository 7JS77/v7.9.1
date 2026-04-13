/**
 * Tests for the TTLCache utility.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { vi } from 'vitest';
import { TTLCache } from '@/lib/cache';

describe('TTLCache', () => {
  let cache: TTLCache<string>;

  beforeEach(() => {
    cache = new TTLCache<string>(5);
  });

  it('stores and retrieves a value', () => {
    cache.set('key1', 'hello', 60);
    expect(cache.get('key1')).toBe('hello');
  });

  it('returns null for missing keys', () => {
    expect(cache.get('missing')).toBeNull();
  });

  it('returns null after TTL expires', () => {
    vi.useFakeTimers();
    cache.set('key2', 'world', 10); // 10 second TTL
    vi.advanceTimersByTime(11_000);
    expect(cache.get('key2')).toBeNull();
    vi.useRealTimers();
  });

  it('reports correct size', () => {
    cache.set('a', 'v1', 60);
    cache.set('b', 'v2', 60);
    expect(cache.size()).toBe(2);
  });

  it('evicts oldest entry when maxSize exceeded', () => {
    // maxSize is 5
    for (let i = 1; i <= 5; i++) cache.set(`k${i}`, `v${i}`, 60);
    // Adding a 6th should evict k1
    cache.set('k6', 'v6', 60);
    expect(cache.get('k1')).toBeNull(); // evicted
    expect(cache.get('k6')).toBe('v6');
  });

  it('delete removes entry', () => {
    cache.set('del', 'value', 60);
    cache.delete('del');
    expect(cache.get('del')).toBeNull();
  });

  it('clear empties the cache', () => {
    cache.set('x', '1', 60);
    cache.set('y', '2', 60);
    cache.clear();
    expect(cache.size()).toBe(0);
  });

  it('has() returns false for expired entries', () => {
    vi.useFakeTimers();
    cache.set('exp', 'data', 5);
    vi.advanceTimersByTime(6_000);
    expect(cache.has('exp')).toBe(false);
    vi.useRealTimers();
  });
});
