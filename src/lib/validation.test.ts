import { describe, expect, it } from 'vitest';
import {
  formatPublicKey,
  parsePositiveAmount,
  validateLiquidity,
  validateSwap,
} from './validation';

describe('parsePositiveAmount', () => {
  it('accepts positive finite amounts', () => {
    expect(parsePositiveAmount('1.25')).toBe(1.25);
  });

  it.each(['', '0', '-1', 'Infinity', 'abc'])(
    'rejects invalid amount %s',
    (value) => {
      expect(parsePositiveAmount(value)).toBeNull();
    },
  );
});

describe('validateSwap', () => {
  it('rejects identical tokens', () => {
    expect(validateSwap('XLM', 'XLM', '10', '10')).toBe(
      'Choose two different tokens',
    );
  });

  it('validates positive input and estimated output', () => {
    expect(validateSwap('XLM', 'USDC', '10', '12')).toBeNull();
    expect(validateSwap('XLM', 'USDC', '10')).toBeNull();
    expect(validateSwap('XLM', 'USDC', '0', '12')).toBe(
      'Enter a positive amount to swap',
    );
  });
});

describe('validateLiquidity', () => {
  it('rejects identical tokens', () => {
    expect(validateLiquidity('XLM', 'XLM', '10', '10')).toBe(
      'Choose two different tokens',
    );
  });

  it('validates both amounts', () => {
    expect(validateLiquidity('XLM', 'USDC', '10', '12')).toBeNull();
    expect(validateLiquidity('XLM', 'USDC', '10', '0')).toBe(
      'Enter a positive amount for token B',
    );
  });
});

describe('formatPublicKey', () => {
  it('formats a Stellar public key', () => {
    expect(formatPublicKey('GABCDEFGHIJKLMNOPQRSTUVWX')).toBe('GABCDE...UVWX');
  });

  it('leaves short values unchanged', () => {
    expect(formatPublicKey('short')).toBe('short');
  });
});
