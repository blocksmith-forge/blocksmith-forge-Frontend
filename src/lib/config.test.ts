import { describe, expect, it } from 'vitest';
import { ConfigurationError, parsePublicConfig } from './config';

const validEnvironment = {
  apiUrl: 'https://api.example.com/',
  network: 'testnet',
  ammContractId: '',
};

describe('parsePublicConfig', () => {
  it('normalizes and returns public configuration', () => {
    expect(parsePublicConfig(validEnvironment)).toEqual({
      apiUrl: 'https://api.example.com',
      network: 'testnet',
      networkPassphrase: 'Test SDF Network ; September 2015',
      horizonUrl: 'https://horizon-testnet.stellar.org',
      ammContractId: null,
    });
  });

  it.each([undefined, '', 'mainnet'])(
    'rejects missing or unsupported network %s',
    (network) => {
      expect(() => parsePublicConfig({ ...validEnvironment, network })).toThrow(
        ConfigurationError,
      );
    },
  );

  it.each([
    undefined,
    '',
    'ftp://api.example.com',
    'https://user:pass@example.com',
  ])('rejects invalid API URL %s', (apiUrl) => {
    expect(() => parsePublicConfig({ ...validEnvironment, apiUrl })).toThrow(
      ConfigurationError,
    );
  });

  it('rejects malformed contract IDs without requiring an unset ID', () => {
    expect(() =>
      parsePublicConfig({ ...validEnvironment, ammContractId: 'not-an-id' }),
    ).toThrow(ConfigurationError);
    expect(
      parsePublicConfig({
        ...validEnvironment,
        ammContractId: `C${'A'.repeat(55)}`,
      }).ammContractId,
    ).toBe(`C${'A'.repeat(55)}`);
  });
});
