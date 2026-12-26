import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Keypair } from '@stellar/stellar-sdk';
import { inspectAccount, isValidPublicKey } from '../src/account';

const horizon = vi.hoisted(() => ({
  call: vi.fn(),
  urls: [] as string[],
}));

vi.mock('@stellar/stellar-sdk', async () => {
  const actual = await vi.importActual<typeof import('@stellar/stellar-sdk')>('@stellar/stellar-sdk');
  class MockHorizonServer {
    constructor(url: string) {
      horizon.urls.push(url);
    }
    accounts() {
      return { accountId: () => ({ call: horizon.call }) };
    }
  }
  return { ...actual, Horizon: { ...actual.Horizon, Server: MockHorizonServer } };
});

const accountId = Keypair.random().publicKey();
const issuer = Keypair.random().publicKey();

const record = {
  sequence: '123',
  subentry_count: 2,
  last_modified_ledger: 456,
  num_sponsored: 1,
  num_sponsoring: 0,
  sponsor: undefined,
  balances: [
    { asset_type: 'native', balance: '100.0000000' },
    {
      asset_type: 'credit_alphanum4',
      asset_code: 'USDC',
      asset_issuer: issuer,
      balance: '5.0000000',
      limit: '1000.0000000',
    },
    { asset_type: 'liquidity_pool_shares', balance: '1.0000000' },
  ],
  signers: [{ key: accountId, weight: 1, type: 'ed25519_public_key' }],
  thresholds: { low_threshold: 1, med_threshold: 2, high_threshold: 3 },
  flags: {
    auth_required: true,
    auth_revocable: false,
    auth_immutable: false,
    auth_clawback_enabled: true,
  },
};

beforeEach(() => {
  horizon.call.mockReset();
  horizon.urls.length = 0;
});

describe('isValidPublicKey', () => {
  it('accepts account IDs and rejects secrets and contract IDs', () => {
    expect(isValidPublicKey(accountId)).toBe(true);
    expect(isValidPublicKey(Keypair.random().secret())).toBe(false);
    expect(isValidPublicKey('CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC')).toBe(false);
  });
});

describe('inspectAccount', () => {
  it('rejects invalid keys without calling Horizon', async () => {
    const result = await inspectAccount('not-a-key');
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/Invalid Stellar public key/);
    expect(horizon.call).not.toHaveBeenCalled();
  });

  it('maps balances, signers, thresholds and flags', async () => {
    horizon.call.mockResolvedValue(record);
    const result = await inspectAccount(` ${accountId} `, { network: 'mainnet' });

    expect(horizon.urls).toEqual(['https://horizon.stellar.org']);
    expect(result.success).toBe(true);
    expect(result.accountId).toBe(accountId);
    expect(result.details).toMatchObject({
      sequence: '123',
      subentryCount: 2,
      lastModifiedLedger: 456,
      thresholds: { low: 1, medium: 2, high: 3 },
      flags: { authRequired: true, authRevocable: false, authClawbackEnabled: true },
      signers: [{ key: accountId, weight: 1, type: 'ed25519_public_key' }],
    });
    expect(result.details?.balances).toEqual([
      { asset: 'XLM (native)', balance: '100.0000000' },
      { asset: 'USDC', balance: '5.0000000', limit: '1000.0000000', issuer },
      { asset: 'Liquidity Pool Shares', balance: '1.0000000' },
    ]);
  });

  it('uses a custom Horizon URL when provided', async () => {
    horizon.call.mockResolvedValue(record);
    await inspectAccount(accountId, { customHorizonUrl: 'https://horizon.example.com' });
    expect(horizon.urls).toEqual(['https://horizon.example.com']);
  });

  it('rejects a malformed custom Horizon URL', async () => {
    const result = await inspectAccount(accountId, { customHorizonUrl: 'ftp://example.com' });
    expect(result.success).toBe(false);
    expect(horizon.call).not.toHaveBeenCalled();
  });

  it('explains a 404 as an unfunded or missing account', async () => {
    horizon.call.mockRejectedValue({ message: 'Not Found', response: { status: 404 } });
    const result = await inspectAccount(accountId);
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/Account not found/);
  });

  it('reports other upstream failures', async () => {
    horizon.call.mockRejectedValue(new Error('socket hang up'));
    const result = await inspectAccount(accountId);
    expect(result).toMatchObject({ success: false, error: 'socket hang up' });
  });

  it('has no Horizon URL for custom networks without one', async () => {
    const result = await inspectAccount(accountId, { network: 'custom' });
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/No Horizon URL/);
  });
});
