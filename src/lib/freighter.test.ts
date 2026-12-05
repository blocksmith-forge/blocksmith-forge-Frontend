import { beforeEach, describe, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => ({
  getNetworkDetails: vi.fn(),
  getPublicKey: vi.fn(),
  isAllowed: vi.fn(),
  isConnected: vi.fn(),
  setAllowed: vi.fn(),
  signAuthEntry: vi.fn(),
  signTransaction: vi.fn(),
}));

vi.mock('@stellar/freighter-api', () => sdk);

import {
  connectWallet,
  disconnectWallet,
  getNetworkConfig,
  getPublicKey,
  inspectWallet,
  isConnected,
  isFreighterInstalled,
  isWalletAllowed,
  loadWalletState,
  saveWalletState,
  signAuthEntry,
  signTransaction,
  WalletError,
} from './freighter';

describe('Freighter integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    Object.defineProperty(window, 'freighter', {
      configurable: true,
      value: {},
    });
    sdk.getNetworkDetails.mockResolvedValue({
      network: 'TESTNET',
      networkPassphrase: 'Test SDF Network ; September 2015',
    });
  });

  it('detects the browser environment', () => {
    expect(isFreighterInstalled()).toBe(true);
  });

  it('reports and refuses wallet actions when Freighter is unavailable', async () => {
    Reflect.deleteProperty(window, 'freighter');

    expect(isFreighterInstalled()).toBe(false);
    await expect(inspectWallet()).resolves.toEqual({
      status: 'not-installed',
    });
    await expect(connectWallet()).rejects.toMatchObject({
      code: 'not-installed',
    });
    await expect(getPublicKey()).rejects.toMatchObject({
      code: 'not-installed',
    });
    await expect(signTransaction('unsigned-xdr')).rejects.toMatchObject({
      code: 'not-installed',
    });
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
    sdk.setAllowed.mockResolvedValue(false);
    await expect(connectWallet()).rejects.toMatchObject({
      code: 'rejected',
      message: 'Connection was not approved in Freighter.',
    });
  });

  it('does not hide errors from a direct SDK public-key lookup', async () => {
    sdk.getPublicKey.mockRejectedValue(new Error('unavailable'));
    await expect(getPublicKey()).rejects.toThrow('unavailable');
  });

  it('reports the configured network mismatch without returning a connected state', async () => {
    sdk.isConnected.mockResolvedValue(true);
    sdk.isAllowed.mockResolvedValue(true);
    sdk.getNetworkDetails.mockResolvedValue({
      network: 'PUBLIC',
      networkPassphrase: 'Public Global Stellar Network ; September 2015',
    });

    await expect(inspectWallet()).resolves.toEqual({
      status: 'wrong-network',
      network: 'PUBLIC',
    });
    await expect(connectWallet()).rejects.toMatchObject({
      code: 'wrong-network',
      network: 'PUBLIC',
    });
  });

  it('requires Freighter to report a network before allowing connection', async () => {
    sdk.isAllowed.mockResolvedValue(true);
    sdk.getNetworkDetails.mockResolvedValue({ network: 'UNKNOWN' });

    await expect(connectWallet()).rejects.toMatchObject({
      code: 'network-unavailable',
    });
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

  it('does not sign for a network other than the configured one', async () => {
    await expect(
      signTransaction('unsigned-xdr', 'public'),
    ).rejects.toBeInstanceOf(WalletError);
    expect(sdk.signTransaction).not.toHaveBeenCalled();
  });

  it('rechecks Freighter network immediately before signing', async () => {
    sdk.getNetworkDetails.mockResolvedValue({
      network: 'PUBLIC',
      networkPassphrase: 'Public Global Stellar Network ; September 2015',
    });

    await expect(signTransaction('unsigned-xdr')).rejects.toMatchObject({
      code: 'wrong-network',
      network: 'PUBLIC',
    });
    expect(sdk.signTransaction).not.toHaveBeenCalled();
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
