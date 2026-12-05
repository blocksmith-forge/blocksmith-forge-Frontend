import { loadPublicConfig } from './config';

export interface Pool {
  id: number;
  pool_id: string;
  token_a: string;
  token_b: string;
  reserve_a: number;
  reserve_b: number;
  total_liquidity: number;
  lp_token_supply: number;
  created_at: string;
  updated_at: string;
}

export interface VolumeMetrics {
  id: number;
  pool_id: string;
  volume_24h: number;
  volume_7d: number;
  total_volume: number;
  updated_at: string;
}

export interface PoolStats {
  pools: Pool[];
  count: number;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function getApiUrl(): string {
  return loadPublicConfig().apiUrl;
}

type Validator<T> = (value: unknown) => value is T;

async function apiRequest<T>(
  path: string,
  validate: Validator<T>,
  init: RequestInit = {},
  signal?: AbortSignal,
): Promise<T> {
  const url = `${getApiUrl()}${path}`;
  let response: Response;

  try {
    response = await fetch(url, {
      ...init,
      ...(signal ? { signal } : {}),
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
      cache: 'no-store',
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError')
      throw error;
    throw new ApiError('Unable to reach the Blocksmith-forge API');
  }

  if (!response.ok) {
    throw new ApiError(
      `API request failed (${response.status})`,
      response.status,
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError('API returned invalid JSON');
  }

  if (!validate(data)) {
    throw new ApiError('API returned data in an unexpected format');
  }

  return data;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isPool(value: unknown): value is Pool {
  return (
    isRecord(value) &&
    isFiniteNumber(value.id) &&
    isString(value.pool_id) &&
    isString(value.token_a) &&
    isString(value.token_b) &&
    isFiniteNumber(value.reserve_a) &&
    isFiniteNumber(value.reserve_b) &&
    isFiniteNumber(value.total_liquidity) &&
    isFiniteNumber(value.lp_token_supply) &&
    isString(value.created_at) &&
    isString(value.updated_at)
  );
}

function isPoolStats(value: unknown): value is PoolStats {
  return (
    isRecord(value) &&
    Array.isArray(value.pools) &&
    value.pools.every(isPool) &&
    Number.isInteger(value.count) &&
    isFiniteNumber(value.count)
  );
}

function isVolumeMetrics(value: unknown): value is VolumeMetrics {
  return (
    isRecord(value) &&
    isFiniteNumber(value.id) &&
    isString(value.pool_id) &&
    isFiniteNumber(value.volume_24h) &&
    isFiniteNumber(value.volume_7d) &&
    isFiniteNumber(value.total_volume) &&
    isString(value.updated_at)
  );
}

export function getAllPools(signal?: AbortSignal): Promise<PoolStats> {
  return apiRequest<PoolStats>('/api/pools', isPoolStats, {}, signal);
}

export function getPool(poolId: string, signal?: AbortSignal): Promise<Pool> {
  if (!poolId.trim()) throw new ApiError('Pool ID is required');
  return apiRequest<Pool>(
    `/api/pools/${encodeURIComponent(poolId)}`,
    isPool,
    {},
    signal,
  );
}

export function getVolumeMetrics(
  poolId: string,
  signal?: AbortSignal,
): Promise<VolumeMetrics> {
  if (!poolId.trim()) throw new ApiError('Pool ID is required');
  return apiRequest<VolumeMetrics>(
    `/api/pools/${encodeURIComponent(poolId)}/volume`,
    isVolumeMetrics,
    {},
    signal,
  );
}

export function getTotalVolume24h(
  signal?: AbortSignal,
): Promise<{ totalVolume24h: number; timestamp: string }> {
  return apiRequest(
    '/api/volume/24h',
    (value): value is { totalVolume24h: number; timestamp: string } =>
      isRecord(value) &&
      isFiniteNumber(value.totalVolume24h) &&
      isString(value.timestamp),
    {},
    signal,
  );
}

export function getPoolReserves(
  poolId: string,
  signal?: AbortSignal,
): Promise<{ reserveA: number; reserveB: number; lastUpdated: string }> {
  if (!poolId.trim()) throw new ApiError('Pool ID is required');
  return apiRequest<{
    reserveA: number;
    reserveB: number;
    lastUpdated: string;
  }>(
    `/api/pools/${encodeURIComponent(poolId)}/reserves`,
    (
      value,
    ): value is { reserveA: number; reserveB: number; lastUpdated: string } =>
      isRecord(value) &&
      isFiniteNumber(value.reserveA) &&
      isFiniteNumber(value.reserveB) &&
      isString(value.lastUpdated),
    {},
    signal,
  );
}

export function recordSwap(
  poolId: string,
  amountIn: number,
  amountOut: number,
): Promise<{ success: boolean }> {
  if (!poolId.trim()) throw new ApiError('Pool ID is required');
  if (!Number.isFinite(amountIn) || amountIn <= 0) {
    throw new ApiError('Input amount must be a positive number');
  }
  if (!Number.isFinite(amountOut) || amountOut <= 0) {
    throw new ApiError('Output amount must be a positive number');
  }

  return apiRequest(
    '/api/swaps/record',
    (value): value is { success: boolean } =>
      isRecord(value) && typeof value.success === 'boolean',
    {
      method: 'POST',
      body: JSON.stringify({ poolId, amountIn, amountOut }),
    },
  );
}

export function updatePoolMetrics(
  poolId: string,
  updates: Partial<Pool>,
): Promise<Pool> {
  if (!poolId.trim()) throw new ApiError('Pool ID is required');
  return apiRequest(`/api/pools/${encodeURIComponent(poolId)}/update`, isPool, {
    method: 'POST',
    body: JSON.stringify(updates),
  });
}
