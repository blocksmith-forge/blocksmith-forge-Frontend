import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  getAllPools,
  getApiUrl,
  getPool,
  getPoolReserves,
  getTotalVolume24h,
  recordSwap,
  updatePoolMetrics,
} from './api';

describe('API client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns an HTTP(S) API base URL', () => {
    process.env.NEXT_PUBLIC_API_URL = 'https://api.example.com/';
    expect(getApiUrl()).toBe('https://api.example.com');
  });

  it('rejects an invalid API URL', () => {
    process.env.NEXT_PUBLIC_API_URL = 'ftp://example.com';
    expect(() => getApiUrl()).toThrow(ApiError);
  });

  it('fetches pools and validates successful responses', async () => {
    process.env.NEXT_PUBLIC_API_URL = 'https://api.example.com';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ pools: [], count: 0 }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    await expect(getAllPools()).resolves.toEqual({ pools: [], count: 0 });
  });

  it('throws API errors for HTTP failures', async () => {
    process.env.NEXT_PUBLIC_API_URL = 'https://api.example.com';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 503 })),
    );

    await expect(getAllPools()).rejects.toMatchObject({ status: 503 });
  });

  it('validates swap amounts before posting', async () => {
    expect(() => recordSwap('pool-1', 0, 10)).toThrow(
      'Input amount must be a positive number',
    );
  });

  it('validates pool identifiers', () => {
    expect(() => getPool('')).toThrow('Pool ID is required');
    expect(() => getPoolReserves('')).toThrow('Pool ID is required');
  });

  it('posts valid swap recordings', async () => {
    process.env.NEXT_PUBLIC_API_URL = 'https://api.example.com';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ success: true }), { status: 200 }),
      ),
    );
    await expect(recordSwap('pool-1', 10, 12)).resolves.toEqual({
      success: true,
    });
  });

  it('fetches volume metrics and posts pool updates', async () => {
    process.env.NEXT_PUBLIC_API_URL = 'https://api.example.com';
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ totalVolume24h: 42, timestamp: 'now' }), {
            status: 200,
          }),
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ id: 1, pool_id: 'pool-1' }), {
            status: 200,
          }),
        ),
    );

    await expect(getTotalVolume24h()).resolves.toEqual({
      totalVolume24h: 42,
      timestamp: 'now',
    });
    await expect(updatePoolMetrics('pool-1', { reserve_a: 10 })).resolves.toMatchObject({
      pool_id: 'pool-1',
    });
  });
});
