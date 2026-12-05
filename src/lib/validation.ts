export function parsePositiveAmount(value: string): number | null {
  if (!value.trim()) return null;

  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

export function validateSwap(
  fromToken: string,
  toToken: string,
  fromAmount: string,
  toAmount?: string,
): string | null {
  if (fromToken === toToken) return 'Choose two different tokens';
  if (parsePositiveAmount(fromAmount) === null) {
    return 'Enter a positive amount to swap';
  }
  if (toAmount !== undefined && parsePositiveAmount(toAmount) === null) {
    return 'Enter a positive estimated amount';
  }
  return null;
}

export function validateLiquidity(
  tokenA: string,
  tokenB: string,
  tokenAAmount: string,
  tokenBAmount: string,
): string | null {
  if (tokenA === tokenB) return 'Choose two different tokens';
  if (parsePositiveAmount(tokenAAmount) === null) {
    return 'Enter a positive amount for token A';
  }
  if (parsePositiveAmount(tokenBAmount) === null) {
    return 'Enter a positive amount for token B';
  }
  return null;
}

export function formatPublicKey(publicKey: string): string {
  if (publicKey.length < 12) return publicKey;
  return `${publicKey.slice(0, 6)}...${publicKey.slice(-4)}`;
}
