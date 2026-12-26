/**
 * Client-side input validation for the tool forms.
 *
 * These checks only catch obvious typos before a network request is made.
 * The core package performs the authoritative validation.
 */

const ACCOUNT_ID = /^G[A-Z2-7]{55}$/;
const CONTRACT_ID = /^C[A-Z2-7]{55}$/;
const TX_HASH = /^[0-9a-fA-F]{64}$/;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

export function isAccountId(value: string): boolean {
  return ACCOUNT_ID.test(value.trim());
}

export function isContractId(value: string): boolean {
  return CONTRACT_ID.test(value.trim());
}

export function isTransactionHash(value: string): boolean {
  return TX_HASH.test(value.trim());
}

export function isBase64(value: string): boolean {
  const trimmed = value.replace(/\s+/g, '');
  return trimmed.length > 0 && trimmed.length % 4 === 0 && BASE64.test(trimmed);
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Returns an error message, or null when the (optional) URL is acceptable. */
export function validateOptionalUrl(value: string): string | null {
  if (!value.trim()) return null;
  return isHttpUrl(value) ? null : 'Enter a full URL such as https://rpc.example.com';
}

/** Parses an optional positive integer field. */
export function parsePositiveInt(
  value: string,
  label: string,
  max = Number.MAX_SAFE_INTEGER
): { value?: number; error?: string } {
  const trimmed = value.trim();
  if (!trimmed) return {};
  if (!/^\d+$/.test(trimmed)) return { error: `${label} must be a whole number.` };
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > max) {
    return { error: `${label} must be between 1 and ${max}.` };
  }
  return { value: parsed };
}
