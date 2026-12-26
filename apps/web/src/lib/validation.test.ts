import { describe, expect, it } from 'vitest';
import {
  isAccountId,
  isBase64,
  isContractId,
  isHttpUrl,
  isTransactionHash,
  parsePositiveInt,
  validateOptionalUrl,
} from './validation';
import {
  EXAMPLE_MAINNET_ACCOUNT_ID,
  EXAMPLE_TESTNET_CONTRACT_ID,
  EXAMPLE_XDR,
} from './examples';

describe('identifier validation', () => {
  it('accepts the bundled example identifiers', () => {
    expect(isAccountId(EXAMPLE_MAINNET_ACCOUNT_ID)).toBe(true);
    expect(isContractId(EXAMPLE_TESTNET_CONTRACT_ID)).toBe(true);
    expect(isBase64(EXAMPLE_XDR)).toBe(true);
  });

  it('rejects secret keys and wrong prefixes as account IDs', () => {
    const secretLike = 'S' + 'A'.repeat(55);
    expect(isAccountId(secretLike)).toBe(false);
    expect(isAccountId(EXAMPLE_TESTNET_CONTRACT_ID)).toBe(false);
    expect(isAccountId('')).toBe(false);
  });

  it('rejects account IDs as contract IDs and malformed lengths', () => {
    expect(isContractId(EXAMPLE_MAINNET_ACCOUNT_ID)).toBe(false);
    expect(isContractId(EXAMPLE_TESTNET_CONTRACT_ID.slice(1))).toBe(false);
  });

  it('validates transaction hashes as 64 hex characters', () => {
    expect(isTransactionHash('a'.repeat(64))).toBe(true);
    expect(isTransactionHash(` ${'F'.repeat(64)} `)).toBe(true);
    expect(isTransactionHash('a'.repeat(63))).toBe(false);
    expect(isTransactionHash('g'.repeat(64))).toBe(false);
  });
});

describe('isBase64', () => {
  it('ignores whitespace and line breaks', () => {
    expect(isBase64('AAAA\nBBBB')).toBe(true);
  });

  it('rejects empty, unpadded and non-base64 text', () => {
    expect(isBase64('')).toBe(false);
    expect(isBase64('abc')).toBe(false);
    expect(isBase64('not base64!')).toBe(false);
  });
});

describe('URL validation', () => {
  it('accepts http and https URLs only', () => {
    expect(isHttpUrl('https://rpc.example.com')).toBe(true);
    expect(isHttpUrl('http://localhost:8000')).toBe(true);
    expect(isHttpUrl('ftp://example.com')).toBe(false);
    expect(isHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpUrl('rpc.example.com')).toBe(false);
  });

  it('treats an empty optional URL as valid', () => {
    expect(validateOptionalUrl('')).toBeNull();
    expect(validateOptionalUrl('   ')).toBeNull();
    expect(validateOptionalUrl('nope')).toMatch(/full URL/);
  });
});

describe('parsePositiveInt', () => {
  it('returns no value for empty input', () => {
    expect(parsePositiveInt('', 'Limit')).toEqual({});
  });

  it('parses whole numbers within bounds', () => {
    expect(parsePositiveInt(' 42 ', 'Limit', 100)).toEqual({ value: 42 });
  });

  it('reports non-numeric, zero and out-of-range input', () => {
    expect(parsePositiveInt('1.5', 'Limit').error).toMatch(/whole number/);
    expect(parsePositiveInt('abc', 'Limit').error).toMatch(/whole number/);
    expect(parsePositiveInt('0', 'Limit', 100).error).toMatch(/between 1 and 100/);
    expect(parsePositiveInt('101', 'Limit', 100).error).toMatch(/between 1 and 100/);
  });
});
