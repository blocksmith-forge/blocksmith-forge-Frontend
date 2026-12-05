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
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!configured) {
    throw new ApiError('NEXT_PUBLIC_API_URL is not configured');
  }

  try {
    const url = new URL(configured);
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error('Unsupported protocol');
    }
    return url.toString().replace(/\/$/, '');
  } catch {
    throw new ApiError('NEXT_PUBLIC_API_URL must be a valid HTTP(S) URL');
  }
}

async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  signal?: AbortSignal,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${getApiUrl()}${path}`, {
      ...init,
      signal,
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
      cache: 'no-store',
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError('Unable to reach the Blocksmith-forge API');
  }

  if (!response.ok) {
    throw new ApiError(`API request failed (${response.status})`, response.status);
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError('API returned invalid JSON');
  }
}

export function getAllPools(signal?: AbortSignal): Promise<PoolStats> {
  return apiRequest<PoolStats>('/api/pools', {}, signal);
}

export function getPool(poolId: string, signal?: AbortSignal): Promise<Pool> {
  if (!poolId.trim()) throw new ApiError('Pool ID is required');
  return apiRequest<Pool>(`/api/pools/${encodeURIComponent(poolId)}`, {}, signal);
}

export function getVolumeMetrics(
  poolId: string,
  signal?: AbortSignal,
): Promise<VolumeMetrics> {
  if (!poolId.trim()) throw new ApiError('Pool ID is required');
  return apiRequest<VolumeMetrics>(
    `/api/pools/${encodeURIComponent(poolId)}/volume`,
    {},
    signal,
  );
}

export function getTotalVolume24h(
  signal?: AbortSignal,
): Promise<{ totalVolume24h: number; timestamp: string }> {
  return apiRequest<{ totalVolume24h: number; timestamp: string }>(
    '/api/volume/24h',
    {},
    signal,
  );
}

export function getPoolReserves(
  poolId: string,
  signal?: AbortSignal,
): Promise<{ reserveA: number; reserveB: number; lastUpdated: string }> {
  if (!poolId.trim()) throw new ApiError('Pool ID is required');
  return apiRequest<{ reserveA: number; reserveB: number; lastUpdated: string }>(
    `/api/pools/${encodeURIComponent(poolId)}/reserves`,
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

  return apiRequest<{ success: boolean }>('/api/swaps/record', {
    method: 'POST',
    body: JSON.stringify({ poolId, amountIn, amountOut }),
  });
}

export function updatePoolMetrics(
  poolId: string,
  updates: Partial<Pool>,
): Promise<Pool> {
  if (!poolId.trim()) throw new ApiError('Pool ID is required');
  return apiRequest<Pool>(`/api/pools/${encodeURIComponent(poolId)}/update`, {
    method: 'POST',
    body: JSON.stringify(updates),
  });
}
