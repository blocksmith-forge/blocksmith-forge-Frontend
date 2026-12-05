import {
  getNetworkDetails,
  getPublicKey as sdkGetPublicKey,
  isAllowed,
  isConnected as sdkIsConnected,
  setAllowed,
  signAuthEntry as sdkSignAuthEntry,
  signTransaction as sdkSignTransaction,
} from '@stellar/freighter-api';
import {
  loadPublicConfig,
  STELLAR_NETWORKS,
  type StellarNetwork,
} from './config';

export { STELLAR_NETWORKS as NETWORK_CONFIG };
export type { StellarNetwork };

export type WalletErrorCode =
  | 'not-installed'
  | 'rejected'
  | 'wrong-network'
  | 'network-unavailable'
  | 'request-failed';

export class WalletError extends Error {
  constructor(
    public readonly code: WalletErrorCode,
    message: string,
    public readonly network?: string,
  ) {
    super(message);
    this.name = 'WalletError';
  }
}

export type WalletStatus =
  | { status: 'not-installed' }
  | { status: 'disconnected' }
  | { status: 'connected'; publicKey: string }
  | { status: 'wrong-network'; network: string }
  | { status: 'rejected' }
  | { status: 'error'; message: string };

export const isFreighterInstalled = (): boolean =>
  typeof window !== 'undefined' && 'freighter' in window;

export const isConnected = async (): Promise<boolean> => {
  if (!isFreighterInstalled()) return false;
  return sdkIsConnected();
};

export const isWalletAllowed = async (): Promise<boolean> => {
  if (!isFreighterInstalled()) return false;
  return isAllowed();
};

export async function inspectWallet(): Promise<WalletStatus> {
  if (!isFreighterInstalled()) return { status: 'not-installed' };

  try {
    if (!(await sdkIsConnected()) || !(await isAllowed())) {
      return { status: 'disconnected' };
    }

    const config = loadPublicConfig();
    const details = await getNetworkDetails();
    if (!details.networkPassphrase) {
      return {
        status: 'error',
        message: 'Freighter did not report its network',
      };
    }
    if (details.networkPassphrase !== config.networkPassphrase) {
      return {
        status: 'wrong-network',
        network: details.network || 'an unrecognized network',
      };
    }

    const publicKey = await sdkGetPublicKey();
    return publicKey
      ? { status: 'connected', publicKey }
      : { status: 'disconnected' };
  } catch {
    return {
      status: 'error',
      message: 'Freighter status could not be checked. Try reconnecting.',
    };
  }
}

export const connectWallet = async (): Promise<string> => {
  if (!isFreighterInstalled()) {
    throw new WalletError(
      'not-installed',
      'Freighter was not detected. Install or enable the wallet extension.',
    );
  }

  try {
    const config = loadPublicConfig();
    const allowed = (await isAllowed()) || (await setAllowed());
    if (!allowed) {
      throw new WalletError(
        'rejected',
        'Connection was not approved in Freighter.',
      );
    }

    await assertConfiguredWalletNetwork(
      config.network,
      config.networkPassphrase,
    );

    const publicKey = await sdkGetPublicKey();
    if (!publicKey) {
      throw new WalletError(
        'request-failed',
        'Freighter did not return a public key.',
      );
    }

    saveWalletState(publicKey);
    return publicKey;
  } catch (error) {
    if (error instanceof WalletError) throw error;
    throw new WalletError(
      'request-failed',
      'Freighter request failed or was rejected. Check the wallet and try again.',
    );
  }
};

export const getPublicKey = async (): Promise<string> => {
  if (!isFreighterInstalled()) {
    throw new WalletError(
      'not-installed',
      'Freighter was not detected. Install or enable the wallet extension.',
    );
  }
  return sdkGetPublicKey();
};

async function assertConfiguredWalletNetwork(
  network: StellarNetwork,
  networkPassphrase: string,
): Promise<void> {
  if (!isFreighterInstalled()) {
    throw new WalletError(
      'not-installed',
      'Freighter was not detected. Install or enable the wallet extension.',
    );
  }

  const details = await getNetworkDetails();
  if (!details.networkPassphrase) {
    throw new WalletError(
      'network-unavailable',
      'Freighter did not report its selected network.',
    );
  }
  if (details.networkPassphrase !== networkPassphrase) {
    throw new WalletError(
      'wrong-network',
      `Switch Freighter to ${network} before continuing.`,
      details.network,
    );
  }
}

export const signTransaction = async (
  xdr: string,
  network?: StellarNetwork,
): Promise<string> => {
  if (!xdr.trim()) {
    throw new Error('Transaction XDR is required');
  }

  const config = loadPublicConfig();
  if (network && network !== config.network) {
    throw new WalletError(
      'wrong-network',
      `Transactions must use the configured ${config.network} network.`,
    );
  }

  await assertConfiguredWalletNetwork(config.network, config.networkPassphrase);

  return sdkSignTransaction(xdr, {
    networkPassphrase: config.networkPassphrase,
  });
};

export const signAuthEntry = async (entryXdr: string): Promise<string> => {
  if (!entryXdr.trim()) {
    throw new Error('Authentication entry XDR is required');
  }
  const config = loadPublicConfig();
  await assertConfiguredWalletNetwork(config.network, config.networkPassphrase);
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

export const loadWalletState = (): {
  connected: boolean;
  publicKey: string;
} => {
  if (typeof window === 'undefined') {
    return { connected: false, publicKey: '' };
  }

  return {
    connected:
      localStorage.getItem('blocksmith-forge-wallet-connected') === 'true',
    publicKey: localStorage.getItem('blocksmith-forge-public-key') || '',
  };
};

export const getNetworkConfig = (network?: StellarNetwork) => {
  const selectedNetwork = network ?? loadPublicConfig().network;
  return STELLAR_NETWORKS[selectedNetwork];
};
