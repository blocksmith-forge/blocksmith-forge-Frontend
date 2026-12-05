import {
  getPublicKey as sdkGetPublicKey,
  isAllowed,
  isConnected as sdkIsConnected,
  signAuthEntry as sdkSignAuthEntry,
  signTransaction as sdkSignTransaction,
} from '@stellar/freighter-api';

export type StellarNetwork = 'testnet' | 'public';

export const NETWORK_CONFIG = {
  testnet: {
    networkPassphrase: 'Test SDF Network ; September 2015',
    horizonUrl: 'https://horizon-testnet.stellar.org',
  },
  public: {
    networkPassphrase: 'Public Global Stellar Network ; September 2015',
    horizonUrl: 'https://horizon.stellar.org',
  },
} as const;

export const isFreighterInstalled = (): boolean => {
  return typeof window !== 'undefined';
};

export const isConnected = async (): Promise<boolean> => {
  if (!isFreighterInstalled()) return false;
  return sdkIsConnected();
};

export const isWalletAllowed = async (): Promise<boolean> => {
  if (!isFreighterInstalled()) return false;
  return isAllowed();
};

export const connectWallet = async (): Promise<string> => {
  if (!isFreighterInstalled()) {
    throw new Error('Freighter wallet is not installed');
  }

  const allowed = await isAllowed();
  if (!allowed) {
    throw new Error('Please allow this application in Freighter');
  }

  const publicKey = await sdkGetPublicKey();
  if (!publicKey) {
    throw new Error('Freighter did not return a public key');
  }

  saveWalletState(publicKey);
  return publicKey;
};

export const getPublicKey = async (): Promise<string> => {
  if (!isFreighterInstalled()) return '';

  try {
    return await sdkGetPublicKey();
  } catch {
    return '';
  }
};

export const signTransaction = async (
  xdr: string,
  network: StellarNetwork = 'testnet',
): Promise<string> => {
  if (!xdr.trim()) {
    throw new Error('Transaction XDR is required');
  }

  const networkPassphrase = NETWORK_CONFIG[network].networkPassphrase;
  return sdkSignTransaction(xdr, { networkPassphrase });
};

export const signAuthEntry = async (entryXdr: string): Promise<string> => {
  if (!entryXdr.trim()) {
    throw new Error('Authentication entry XDR is required');
  }
  return sdkSignAuthEntry(entryXdr);
};

export const disconnectWallet = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('blocksmith-forge-wallet-connected');
  localStorage.removeItem('blocksmith-forge-public-key');
};

export const saveWalletState = (publicKey: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('blocksmith-forge-wallet-connected', 'true');
  localStorage.setItem('blocksmith-forge-public-key', publicKey);
};

export const loadWalletState = (): { connected: boolean; publicKey: string } => {
  if (typeof window === 'undefined') {
    return { connected: false, publicKey: '' };
  }

  return {
    connected: localStorage.getItem('blocksmith-forge-wallet-connected') === 'true',
    publicKey: localStorage.getItem('blocksmith-forge-public-key') || '',
  };
};

export const getNetworkConfig = (network: StellarNetwork = 'testnet') =>
  NETWORK_CONFIG[network];
