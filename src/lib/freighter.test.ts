import { beforeEach, describe, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => ({
  getPublicKey: vi.fn(),
  isAllowed: vi.fn(),
  isConnected: vi.fn(),
  signAuthEntry: vi.fn(),
  signTransaction: vi.fn(),
}));

vi.mock('@stellar/freighter-api', () => sdk);

import {
  connectWallet,
  disconnectWallet,
  getNetworkConfig,
  getPublicKey,
  isConnected,
  isFreighterInstalled,
  isWalletAllowed,
  loadWalletState,
  saveWalletState,
  signAuthEntry,
  signTransaction,
} from './freighter';

describe('Freighter integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('detects the browser environment', () => {
    expect(isFreighterInstalled()).toBe(true);
  });

  it('reports SDK connection and permission state', async () => {
    sdk.isConnected.mockResolvedValue(true);
    sdk.isAllowed.mockResolvedValue(true);

    await expect(isConnected()).resolves.toBe(true);
    await expect(isWalletAllowed()).resolves.toBe(true);
  });

  it('connects and persists a public key', async () => {
    sdk.isAllowed.mockResolvedValue(true);
    sdk.getPublicKey.mockResolvedValue('GTESTPUBLICKEY');

    await expect(connectWallet()).resolves.toBe('GTESTPUBLICKEY');
    expect(loadWalletState()).toEqual({
      connected: true,
      publicKey: 'GTESTPUBLICKEY',
    });
  });

  it('rejects a connection that Freighter has not allowed', async () => {
    sdk.isAllowed.mockResolvedValue(false);
    await expect(connectWallet()).rejects.toThrow(
      'Please allow this application in Freighter',
    );
  });

  it('returns an empty key when SDK lookup fails', async () => {
    sdk.getPublicKey.mockRejectedValue(new Error('unavailable'));
    await expect(getPublicKey()).resolves.toBe('');
  });

  it('signs transactions with the selected network passphrase', async () => {
    sdk.signTransaction.mockResolvedValue('signed-xdr');
    await expect(signTransaction('unsigned-xdr', 'testnet')).resolves.toBe(
      'signed-xdr',
    );
    expect(sdk.signTransaction).toHaveBeenCalledWith('unsigned-xdr', {
      networkPassphrase: 'Test SDF Network ; September 2015',
    });
  });

  it('rejects empty signing payloads', async () => {
    await expect(signTransaction('')).rejects.toThrow(
      'Transaction XDR is required',
    );
    await expect(signAuthEntry('')).rejects.toThrow(
      'Authentication entry XDR is required',
    );
  });

  it('signs auth entries and manages local state', async () => {
    sdk.signAuthEntry.mockResolvedValue('signed-entry');
    await expect(signAuthEntry('entry-xdr')).resolves.toBe('signed-entry');

    saveWalletState('GTEST');
    expect(loadWalletState().publicKey).toBe('GTEST');
    disconnectWallet();
    expect(loadWalletState()).toEqual({ connected: false, publicKey: '' });
  });

  it('exposes both Stellar network configurations', () => {
    expect(getNetworkConfig('public').networkPassphrase).toContain('Public');
  });
});
