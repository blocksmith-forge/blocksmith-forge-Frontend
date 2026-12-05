'use client';

import React, { useEffect, useState } from 'react';
import {
  connectWallet,
  disconnectWallet,
  inspectWallet,
  WalletError,
  type WalletStatus,
} from '../lib/freighter';
import { getAllPools, getTotalVolume24h } from '../lib/api';
import {
  formatPublicKey,
  parsePositiveAmount,
  validateLiquidity,
  validateSwap,
} from '../lib/validation';
import { loadPublicConfig } from '../lib/config';

interface Token {
  symbol: string;
  name: string;
}

const DEMO_TOKENS: Token[] = [
  { symbol: 'XLM', name: 'Stellar Lumens' },
  { symbol: 'USDC', name: 'USD Coin' },
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'BTC', name: 'Bitcoin' },
];

function formatMetric(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(
    value,
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'swap' | 'liquidity'>('swap');
  const [walletStatus, setWalletStatus] = useState<
    WalletStatus | { status: 'checking' | 'connecting' }
  >({ status: 'checking' });
  const [fromToken, setFromToken] = useState('XLM');
  const [toToken, setToToken] = useState('USDC');
  const [fromAmount, setFromAmount] = useState('');
  const [lpTokenAmount, setLpTokenAmount] = useState('');
  const [tokenA, setTokenA] = useState('XLM');
  const [tokenB, setTokenB] = useState('USDC');
  const [tokenAAmount, setTokenAAmount] = useState('');
  const [tokenBAmount, setTokenBAmount] = useState('');
  const [totalVolume24h, setTotalVolume24h] = useState<number | null>(null);
  const [poolCount, setPoolCount] = useState<number | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');
  const [notice, setNotice] = useState('');
  const walletConnected = walletStatus.status === 'connected';

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const checkWalletConnection = async () => {
      try {
        const status = await inspectWallet();
        if (active) setWalletStatus(status);
      } catch (error) {
        if (active) {
          setWalletStatus({
            status: 'error',
            message:
              error instanceof Error
                ? error.message
                : 'Wallet status is unavailable',
          });
        }
      }
    };

    const fetchPoolStats = async () => {
      setStatsLoading(true);
      setStatsError('');
      try {
        loadPublicConfig();
        const [volumeResult, poolsResult] = await Promise.allSettled([
          getTotalVolume24h(controller.signal),
          getAllPools(controller.signal),
        ]);
        if (!active || controller.signal.aborted) return;

        if (volumeResult.status === 'fulfilled') {
          setTotalVolume24h(volumeResult.value.totalVolume24h);
        } else {
          setStatsError('24-hour volume is temporarily unavailable');
        }

        if (poolsResult.status === 'fulfilled') {
          setPoolCount(poolsResult.value.pools.length);
        } else {
          setStatsError((current) =>
            current
              ? `${current}; pool statistics are temporarily unavailable`
              : 'Pool statistics are temporarily unavailable',
          );
        }
      } catch (error) {
        if (
          !active ||
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === 'AbortError')
        )
          return;
        setStatsError(
          error instanceof Error
            ? error.message
            : 'Application configuration is unavailable',
        );
      } finally {
        if (active && !controller.signal.aborted) setStatsLoading(false);
      }
    };

    void checkWalletConnection();
    void fetchPoolStats();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const handleConnectWallet = async () => {
    setWalletStatus({ status: 'connecting' });
    setNotice('');
    try {
      const key = await connectWallet();
      setWalletStatus({ status: 'connected', publicKey: key });
    } catch (error) {
      if (error instanceof WalletError && error.code === 'not-installed') {
        setWalletStatus({ status: 'not-installed' });
      } else if (error instanceof WalletError && error.code === 'rejected') {
        setWalletStatus({ status: 'rejected' });
      } else if (
        error instanceof WalletError &&
        error.code === 'wrong-network'
      ) {
        setWalletStatus({
          status: 'wrong-network',
          network: error.network || 'another network',
        });
      } else {
        setWalletStatus({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Wallet connection failed. Check Freighter and try again.',
        });
      }
    }
  };

  const handleSwap = async () => {
    if (!walletConnected) {
      setNotice('Please connect your wallet first');
      return;
    }

    const validationError = validateSwap(fromToken, toToken, fromAmount);
    if (validationError) {
      setNotice(validationError);
      return;
    }

    setNotice(
      'AMM transaction execution is not configured. No transaction was submitted.',
    );
  };

  const handleAddLiquidity = async () => {
    if (!walletConnected) {
      setNotice('Please connect your wallet first');
      return;
    }

    const validationError = validateLiquidity(
      tokenA,
      tokenB,
      tokenAAmount,
      tokenBAmount,
    );
    if (validationError) {
      setNotice(validationError);
      return;
    }

    setNotice(
      'AMM transaction execution is not configured. No transaction was submitted.',
    );
  };

  const handleRemoveLiquidity = async () => {
    if (!walletConnected) {
      setNotice('Please connect your wallet first');
      return;
    }

    if (parsePositiveAmount(lpTokenAmount) === null) {
      setNotice('Enter a positive LP token amount');
      return;
    }

    setNotice(
      'AMM transaction execution is not configured. No transaction was submitted.',
    );
  };

  const walletMessage = (() => {
    switch (walletStatus.status) {
      case 'checking':
        return 'Checking wallet…';
      case 'connecting':
        return 'Waiting for Freighter…';
      case 'not-installed':
        return 'Freighter was not detected. Install or enable the extension.';
      case 'disconnected':
        return 'Wallet not connected.';
      case 'wrong-network':
        return `Freighter is on ${walletStatus.network}; change it to the configured network.`;
      case 'rejected':
        return 'Connection was not approved in Freighter.';
      case 'error':
        return walletStatus.message;
      case 'connected':
        return `Connected: ${formatPublicKey(walletStatus.publicKey)}`;
    }
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm bg-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">B</span>
              </div>
              <h1 className="text-2xl font-bold text-white">
                Blocksmith-forge
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleConnectWallet}
                disabled={
                  walletStatus.status === 'checking' ||
                  walletStatus.status === 'connecting' ||
                  walletConnected
                }
                className="rounded-lg bg-purple-600 px-6 py-2 font-medium text-white transition-colors hover:bg-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-70"
              >
                {walletConnected
                  ? formatPublicKey(walletStatus.publicKey)
                  : walletStatus.status === 'connecting'
                    ? 'Connecting...'
                    : walletStatus.status === 'checking'
                      ? 'Checking wallet...'
                      : 'Connect Wallet'}
              </button>
              {walletConnected && (
                <button
                  onClick={() => {
                    disconnectWallet();
                    setWalletStatus({ status: 'disconnected' });
                  }}
                  className="rounded-lg bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Disconnect
                </button>
              )}
              <p
                className="w-full text-right text-xs text-gray-300 sm:max-w-xs"
                role="status"
                aria-live="polite"
              >
                {walletMessage}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <p className="mb-6 rounded-lg border border-amber-300/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          Demo interface only: quotes, balances, slippage protection, and AMM
          transactions are not connected. No transaction will be submitted.
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Swap/Liquidity */}
          <div className="lg:col-span-2">
            {/* Tab Navigation */}
            <div
              className="mb-6 flex space-x-4"
              role="group"
              aria-label="Choose an AMM action"
            >
              <button
                onClick={() => setActiveTab('swap')}
                aria-pressed={activeTab === 'swap'}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  activeTab === 'swap'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                } focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
              >
                Swap
              </button>
              <button
                onClick={() => setActiveTab('liquidity')}
                aria-pressed={activeTab === 'liquidity'}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  activeTab === 'liquidity'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                } focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
              >
                Liquidity
              </button>
            </div>

            {/* Swap Panel */}
            {notice && (
              <div
                className="mb-4 rounded-lg border border-purple-400/30 bg-purple-500/10 px-4 py-3 text-sm text-purple-100"
                role="status"
                aria-live="polite"
              >
                {notice}
              </div>
            )}

            {activeTab === 'swap' && (
              <div
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
                role="region"
                aria-labelledby="swap-heading"
              >
                <h2
                  className="text-xl font-semibold text-white mb-6"
                  id="swap-heading"
                >
                  Swap Tokens
                </h2>

                {/* From Token */}
                <div className="bg-white/5 rounded-xl p-4 mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label
                      htmlFor="from-token"
                      className="text-gray-300 text-sm"
                    >
                      From token
                    </label>
                    <select
                      id="from-token"
                      value={fromToken}
                      onChange={(e) => setFromToken(e.target.value)}
                      className="bg-transparent text-white font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    >
                      {DEMO_TOKENS.map((token) => (
                        <option
                          key={token.symbol}
                          value={token.symbol}
                          className="bg-slate-800"
                        >
                          {token.symbol} - {token.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <label htmlFor="from-amount" className="sr-only">
                    From amount
                  </label>
                  <input
                    id="from-amount"
                    type="number"
                    value={fromAmount}
                    onChange={(e) => setFromAmount(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    className="w-full bg-transparent text-3xl font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white placeholder-gray-500"
                  />
                  <p className="text-gray-400 text-sm mt-2">
                    Wallet balance unavailable; demo token selection only.
                  </p>
                </div>

                {/* Swap Icon */}
                <div className="flex justify-center -my-2 relative z-10">
                  <div className="bg-purple-600 rounded-full p-2">
                    <svg
                      className="w-6 h-6 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 14l-7 7m0 0l-7-7m7 7V3"
                      />
                    </svg>
                  </div>
                </div>

                {/* To Token */}
                <div className="bg-white/5 rounded-xl p-4 mt-4">
                  <div className="flex justify-between items-center mb-2">
                    <label htmlFor="to-token" className="text-gray-300 text-sm">
                      To token
                    </label>
                    <select
                      id="to-token"
                      value={toToken}
                      onChange={(e) => setToToken(e.target.value)}
                      className="bg-transparent text-white font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    >
                      {DEMO_TOKENS.map((token) => (
                        <option
                          key={token.symbol}
                          value={token.symbol}
                          className="bg-slate-800"
                        >
                          {token.symbol} - {token.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <label htmlFor="to-amount" className="sr-only">
                    Quoted output unavailable
                  </label>
                  <input
                    id="to-amount"
                    type="text"
                    value=""
                    placeholder="Quote unavailable"
                    disabled
                    className="w-full cursor-not-allowed bg-transparent text-3xl font-bold text-gray-400 placeholder-gray-500"
                  />
                  <p className="mt-2 text-sm text-gray-400">
                    No quote client is configured; output is not estimated.
                  </p>
                </div>

                {/* Swap Button */}
                <button
                  onClick={handleSwap}
                  className="w-full mt-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-4 rounded-xl transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Swap
                </button>
              </div>
            )}

            {/* Liquidity Panel */}
            {activeTab === 'liquidity' && (
              <div
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
                role="region"
                aria-labelledby="liquidity-heading"
              >
                <h2
                  className="text-xl font-semibold text-white mb-6"
                  id="liquidity-heading"
                >
                  Liquidity Provision
                </h2>

                {/* Add Liquidity */}
                <div className="mb-8">
                  <h3 className="text-lg font-medium text-white mb-4">
                    Add Liquidity
                  </h3>

                  <div className="bg-white/5 rounded-xl p-4 mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <label
                        htmlFor="token-a"
                        className="text-gray-300 text-sm"
                      >
                        Token A
                      </label>
                      <select
                        id="token-a"
                        value={tokenA}
                        onChange={(e) => setTokenA(e.target.value)}
                        className="bg-transparent text-white font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                      >
                        {DEMO_TOKENS.map((token) => (
                          <option
                            key={token.symbol}
                            value={token.symbol}
                            className="bg-slate-800"
                          >
                            {token.symbol} - {token.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <label htmlFor="token-a-amount" className="sr-only">
                      Token A amount
                    </label>
                    <input
                      id="token-a-amount"
                      type="number"
                      value={tokenAAmount}
                      onChange={(e) => setTokenAAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-transparent text-2xl font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white placeholder-gray-500"
                    />
                  </div>

                  <div className="bg-white/5 rounded-xl p-4 mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <label
                        htmlFor="token-b"
                        className="text-gray-300 text-sm"
                      >
                        Token B
                      </label>
                      <select
                        id="token-b"
                        value={tokenB}
                        onChange={(e) => setTokenB(e.target.value)}
                        className="bg-transparent text-white font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                      >
                        {DEMO_TOKENS.map((token) => (
                          <option
                            key={token.symbol}
                            value={token.symbol}
                            className="bg-slate-800"
                          >
                            {token.symbol} - {token.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <label htmlFor="token-b-amount" className="sr-only">
                      Token B amount
                    </label>
                    <input
                      id="token-b-amount"
                      type="number"
                      value={tokenBAmount}
                      onChange={(e) => setTokenBAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-transparent text-2xl font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white placeholder-gray-500"
                    />
                  </div>

                  <button
                    onClick={handleAddLiquidity}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-4 rounded-xl transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Add Liquidity
                  </button>
                </div>

                {/* Remove Liquidity */}
                <div>
                  <h3 className="text-lg font-medium text-white mb-4">
                    Remove Liquidity
                  </h3>

                  <div className="bg-white/5 rounded-xl p-4 mb-4">
                    <label
                      htmlFor="lp-token-amount"
                      className="text-gray-300 text-sm mb-2 block"
                    >
                      LP Token Amount
                    </label>
                    <input
                      id="lp-token-amount"
                      type="number"
                      value={lpTokenAmount}
                      onChange={(e) => setLpTokenAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-transparent text-2xl font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white placeholder-gray-500"
                    />
                  </div>

                  <button
                    onClick={handleRemoveLiquidity}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-4 rounded-xl transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Remove Liquidity
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Pool Stats */}
          <div className="lg:col-span-1">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h2 className="text-xl font-semibold text-white mb-6">
                Pool Statistics
              </h2>

              {statsLoading && (
                <p className="mb-4 text-sm text-gray-400" role="status">
                  Loading pool statistics...
                </p>
              )}
              {statsError && (
                <p className="mb-4 text-sm text-red-300" role="alert">
                  {statsError}
                </p>
              )}
              {poolCount === 0 && !statsLoading && (
                <p className="mb-4 text-sm text-gray-300" role="status">
                  No pools are currently returned by the pool API.
                </p>
              )}
              {poolCount !== null && poolCount > 0 && (
                <p className="mb-4 text-xs text-gray-400">
                  Values are API-reported; units and aggregation rules are
                  unverified.
                </p>
              )}

              <div className="space-y-4">
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-gray-400 text-sm">
                    API-reported 24h Volume
                  </p>
                  <p className="text-2xl font-bold text-white">
                    {statsLoading ? '—' : formatMetric(totalVolume24h)}
                  </p>
                </div>

                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-gray-400 text-sm">Pool Liquidity</p>
                  <p className="text-2xl font-bold text-white">
                    {statsLoading ? '—' : poolCount ? 'Units unverified' : '—'}
                  </p>
                </div>

                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-gray-400 text-sm">LP Token Supply</p>
                  <p className="text-2xl font-bold text-white">
                    {statsLoading ? '—' : poolCount ? 'Not aggregated' : '—'}
                  </p>
                </div>

                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-gray-400 text-sm">Your Position</p>
                  <p className="text-2xl font-bold text-white">
                    {walletConnected ? 'Not available' : 'Connect wallet'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} Blocksmith-forge. Built on Stellar.
            </p>
            <div className="flex space-x-6">
              <a
                href="https://github.com/blocksmith-forge/blocksmith-forge-Frontend#readme"
                className="text-gray-400 hover:text-white text-sm"
                rel="noreferrer"
                target="_blank"
              >
                Documentation
              </a>
              <a
                href="https://github.com/blocksmith-forge"
                className="text-gray-400 hover:text-white text-sm"
                rel="noreferrer"
                target="_blank"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
