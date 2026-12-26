import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { inspectContract } from '@stellar-devkit/core';
import { createExplainCommand } from '../src/commands/explain';
import { createXDRCommand } from '../src/commands/xdr';
import { createContractCommand } from '../src/commands/contract';

vi.mock('@stellar-devkit/core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@stellar-devkit/core')>()),
  inspectContract: vi.fn(),
}));

class ExitSignal extends Error {
  constructor(public readonly code: number | undefined) {
    super(`process.exit(${code})`);
  }
}

// A real, unsigned testnet payment envelope generated with random keys.
const SAMPLE_XDR =
  'AAAAAgAAAACRwq6RwvrnXo1iDoZ7b4FV4RaJpgZHOVj7pkTTP8KJvwAAAGQAAAAAAAAAZQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAxoZWxsbyBkZXZraXQAAAABAAAAAAAAAAEAAAAAO/pGRAZ/JO+tRsucpHBEPYoYu8rWgXRnSxXUxsc+GMMAAAAAAAAAAAX14QAAAAAAAAAAAA==';

let log: ReturnType<typeof vi.spyOn>;
let errorLog: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  errorLog = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(process, 'exit').mockImplementation(((code?: number) => {
    throw new ExitSignal(code);
  }) as never);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(inspectContract).mockReset();
});

async function run(command: { parseAsync: (a: string[], o: { from: 'user' }) => Promise<unknown> }, args: string[]) {
  try {
    await command.parseAsync(args, { from: 'user' });
    return undefined;
  } catch (error) {
    if (error instanceof ExitSignal) return error.code;
    throw error;
  }
}

describe('explain', () => {
  it('prints matching diagnostics as JSON and exits 0', async () => {
    const code = await run(createExplainCommand(), ['Error(Storage, MissingValue)', '--json']);
    expect(code).toBe(0);
    const output = JSON.parse(String(log.mock.calls[0]![0]));
    expect(output.success).toBe(true);
    expect(output.diagnostics.length).toBeGreaterThan(0);
    expect(output.errorMessage).toBe('Error(Storage, MissingValue)');
  });

  it('exits 1 when nothing matches', async () => {
    const code = await run(createExplainCommand(), ['zzz unknown zzz', '--json']);
    expect(code).toBe(1);
    expect(JSON.parse(String(log.mock.calls[0]![0])).success).toBe(false);
  });
});

describe('xdr decode', () => {
  it('decodes a transaction envelope to JSON', async () => {
    const code = await run(createXDRCommand(), ['decode', SAMPLE_XDR, '--json']);
    expect(code).toBeUndefined();
    const output = JSON.parse(String(log.mock.calls[0]![0]));
    expect(output.details.operations[0].type).toMatch(/payment/i);
    expect(output.details.memo.value).toBe('hello devkit');
  });

  it('rejects input that is not base64', async () => {
    const code = await run(createXDRCommand(), ['decode', 'not base64!', '--json']);
    expect(code).toBe(1);
    expect(JSON.parse(String(log.mock.calls[0]![0]))).toEqual({
      success: false,
      error: 'Invalid XDR format',
    });
  });

  it('rejects unknown networks', async () => {
    const code = await run(createXDRCommand(), ['decode', SAMPLE_XDR, '--network', 'devnet']);
    expect(code).toBe(1);
    expect(String(errorLog.mock.calls[0]!.join(' '))).toContain('Invalid network');
  });
});

describe('contract', () => {
  it('forwards network and RPC URL and exits 0 on success', async () => {
    vi.mocked(inspectContract).mockResolvedValue({
      success: true,
      network: 'testnet',
      contractId: 'CABC',
    } as never);
    const code = await run(createContractCommand(), [
      'CABC',
      '--network',
      'futurenet',
      '--rpc-url',
      'https://rpc.example.com',
      '--json',
    ]);
    expect(code).toBe(0);
    expect(inspectContract).toHaveBeenCalledWith('CABC', {
      network: 'futurenet',
      customRpcUrl: 'https://rpc.example.com',
    });
  });

  it('exits 1 when the inspection fails', async () => {
    vi.mocked(inspectContract).mockResolvedValue({
      success: false,
      network: 'testnet',
      contractId: 'CABC',
      error: 'not found',
    } as never);
    expect(await run(createContractCommand(), ['CABC', '--json'])).toBe(1);
  });
});
