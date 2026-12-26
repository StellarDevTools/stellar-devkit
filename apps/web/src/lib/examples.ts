/**
 * Public, non-secret sample inputs used by the "Try an example" buttons.
 */

/** Unsigned testnet payment envelope with a random source and destination. */
export const EXAMPLE_XDR =
  'AAAAAgAAAACRwq6RwvrnXo1iDoZ7b4FV4RaJpgZHOVj7pkTTP8KJvwAAAGQAAAAAAAAAZQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAxoZWxsbyBkZXZraXQAAAABAAAAAAAAAAEAAAAAO/pGRAZ/JO+tRsucpHBEPYoYu8rWgXRnSxXUxsc+GMMAAAAAAAAAAAX14QAAAAAAAAAAAA==';

/** Stellar Asset Contract for native XLM on testnet. */
export const EXAMPLE_TESTNET_CONTRACT_ID =
  'CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC';

/** Stellar Development Foundation account on public mainnet. */
export const EXAMPLE_MAINNET_ACCOUNT_ID =
  'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7';

/** Unsigned testnet transaction that calls `decimals()` on the native XLM contract. */
export const EXAMPLE_SIMULATION_XDR =
  'AAAAAgAAAAABlHJijueOuScU0i0DkJY8JNkn6gCZmUhuiR+sLaqcIQAAAGQAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAGAAAAAAAAAAB15KLcsJwPM/q9+uf9O9NUEpVqLl5/JtFDqLIQrTRzmEAAAAIZGVjaW1hbHMAAAAAAAAAAAAAAAAAAAAA';

export const EXAMPLE_ERRORS = [
  {
    input: 'Error(Storage, MissingValue)',
    hint: 'A storage entry was read that does not exist',
  },
  {
    input: 'Error(Auth, InvalidAction)',
    hint: 'A required authorization was missing or invalid',
  },
  {
    input: 'Error(Budget, ExceededLimit)',
    hint: 'The invocation ran out of CPU or memory budget',
  },
  {
    input: 'Error(WasmVm, InvalidAction)',
    hint: 'The contract VM hit an invalid instruction (often a panic)',
  },
] as const;

/**
 * Looks up the most recent transaction hash on testnet through Horizon so the
 * Transaction Inspector can be tried without copying a hash by hand.
 */
export async function fetchRecentTestnetTransactionHash(
  signal?: AbortSignal
): Promise<string> {
  const response = await fetch(
    'https://horizon-testnet.stellar.org/transactions?order=desc&limit=1',
    { signal }
  );
  if (!response.ok) {
    throw new Error(`Horizon responded with HTTP ${response.status}.`);
  }
  const body = (await response.json()) as {
    _embedded?: { records?: Array<{ hash?: string }> };
  };
  const hash = body._embedded?.records?.[0]?.hash;
  if (!hash) throw new Error('Horizon returned no transactions.');
  return hash;
}
