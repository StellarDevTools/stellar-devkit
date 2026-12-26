'use client';

import { TextField, type Network } from './form';
import { validateOptionalUrl } from '@/lib/validation';

/**
 * Returns an error message for a custom endpoint, or null if it is acceptable.
 * Mainnet has no default public RPC, so a URL is mandatory there when `requiredOnMainnet` is set.
 */
export function endpointError(
  value: string,
  network: Network,
  requiredOnMainnet: boolean
): string | null {
  if (!value.trim() && requiredOnMainnet && network === 'mainnet') {
    return 'Mainnet has no default public endpoint. Enter your RPC provider URL.';
  }
  return validateOptionalUrl(value);
}

export function EndpointField({
  label,
  value,
  onChange,
  network,
  requiredOnMainnet = true,
  placeholder,
  disabled,
  touched,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  network: Network;
  requiredOnMainnet?: boolean;
  placeholder: string;
  disabled?: boolean;
  /** Only show validation errors after the user has tried to submit. */
  touched: boolean;
}) {
  const error = touched ? endpointError(value, network, requiredOnMainnet) : null;
  const mainnetRequired = requiredOnMainnet && network === 'mainnet';
  return (
    <TextField
      label={mainnetRequired ? label : `${label} (optional)`}
      mono
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      error={error}
      hint={
        mainnetRequired
          ? 'Required for mainnet.'
          : 'Leave empty to use the default endpoint for the selected network.'
      }
    />
  );
}
