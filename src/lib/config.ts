export const STELLAR_NETWORKS = {
  testnet: {
    networkPassphrase: 'Test SDF Network ; September 2015',
    horizonUrl: 'https://horizon-testnet.stellar.org',
  },
  public: {
    networkPassphrase: 'Public Global Stellar Network ; September 2015',
    horizonUrl: 'https://horizon.stellar.org',
  },
} as const;

export type StellarNetwork = keyof typeof STELLAR_NETWORKS;

export interface PublicEnvironment {
  apiUrl: string | undefined;
  network: string | undefined;
  ammContractId: string | undefined;
}

export interface PublicAppConfig {
  apiUrl: string;
  network: StellarNetwork;
  networkPassphrase: string;
  horizonUrl: string;
  ammContractId: string | null;
}

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigurationError';
  }
}

function isStellarNetwork(value: string): value is StellarNetwork {
  return value === 'testnet' || value === 'public';
}

export function parsePublicConfig(
  environment: PublicEnvironment,
): PublicAppConfig {
  const network = environment.network?.trim();
  if (!network || !isStellarNetwork(network)) {
    throw new ConfigurationError(
      'NEXT_PUBLIC_STELLAR_NETWORK must be either "testnet" or "public"',
    );
  }

  const rawApiUrl = environment.apiUrl?.trim();
  if (!rawApiUrl) {
    throw new ConfigurationError('NEXT_PUBLIC_API_URL is not configured');
  }

  let apiUrl: URL;
  try {
    apiUrl = new URL(rawApiUrl);
  } catch {
    throw new ConfigurationError(
      'NEXT_PUBLIC_API_URL must be a valid HTTP(S) URL',
    );
  }

  if (
    !['http:', 'https:'].includes(apiUrl.protocol) ||
    apiUrl.username ||
    apiUrl.password
  ) {
    throw new ConfigurationError(
      'NEXT_PUBLIC_API_URL must be an HTTP(S) URL without embedded credentials',
    );
  }

  const ammContractId = environment.ammContractId?.trim() || null;
  if (ammContractId && !/^C[A-Z2-7]{55}$/.test(ammContractId)) {
    throw new ConfigurationError(
      'NEXT_PUBLIC_AMM_CONTRACT_ID is not a valid contract ID',
    );
  }

  const networkConfig = STELLAR_NETWORKS[network];
  return {
    apiUrl: apiUrl.toString().replace(/\/$/, ''),
    network,
    networkPassphrase: networkConfig.networkPassphrase,
    horizonUrl: networkConfig.horizonUrl,
    ammContractId,
  };
}

export function loadPublicConfig(): PublicAppConfig {
  return parsePublicConfig({
    apiUrl: process.env.NEXT_PUBLIC_API_URL,
    network: process.env.NEXT_PUBLIC_STELLAR_NETWORK,
    ammContractId: process.env.NEXT_PUBLIC_AMM_CONTRACT_ID,
  });
}
