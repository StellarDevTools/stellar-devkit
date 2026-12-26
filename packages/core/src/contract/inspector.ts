/**
 * Contract Inspector
 *
 * Inspect Soroban contracts using RPC
 */

import * as StellarSdk from '@stellar/stellar-sdk';
import {
  createRpcServer,
  withRpcTimeout,
  safeErrorContext,
} from '@stellar-devkit/stellar';
import type {
  ContractInspectOptions,
  ContractInspectResult,
  NetworkType,
} from './types';

const DEFAULT_RPC_URLS = {
  testnet: 'https://soroban-testnet.stellar.org',
  futurenet: 'https://rpc-futurenet.stellar.org',
  // Note: No public mainnet RPC from SDF - users must provide custom endpoint
};

/**
 * Inspect a Soroban contract
 */
export async function inspectContract(
  contractId: string,
  options: ContractInspectOptions = {}
): Promise<ContractInspectResult> {
  const network = options.network || 'testnet';
  const trimmedContractId = contractId.trim();

  // Validate contract ID format
  if (!isValidContractId(trimmedContractId)) {
    return {
      success: false,
      network,
      contractId: trimmedContractId,
      error: 'Invalid contract ID format. Expected C... address.',
    };
  }

  try {
    const server = createRpcServer(network, options.customRpcUrl);
    const instance = await withRpcTimeout(
      server.getContractData(
        trimmedContractId,
        StellarSdk.xdr.ScVal.scvLedgerKeyContractInstance()
      )
    );

    // Stellar Asset Contracts are built into the host and have no WASM to fetch.
    const executable = readExecutableType(instance);
    const wasmBuffer =
      executable === 'stellar_asset'
        ? undefined
        : await withRpcTimeout(
            server.getContractWasmByContractId(trimmedContractId)
          );

    return {
      success: true,
      network,
      contractId: trimmedContractId,
      details: {
        contractId: trimmedContractId,
        exists: true,
        lastModifiedLedger: instance.lastModifiedLedgerSeq,
        liveUntilLedger: instance.liveUntilLedgerSeq,
        executable: executable ?? 'wasm',
        wasmInfo: wasmBuffer
          ? {
              size: wasmBuffer.length,
              hash: StellarSdk.hash(wasmBuffer).toString('hex'),
            }
          : undefined,
      },
    };
  } catch (error: any) {
    // Check if contract doesn't exist
    if (
      error.message &&
      (error.message.includes('not found') ||
        error.message.includes('does not exist'))
    ) {
      return {
        success: false,
        network,
        contractId: trimmedContractId,
        error:
          'Contract not found. The contract may not exist or has not been deployed.',
      };
    }

    return {
      success: false,
      network,
      contractId: trimmedContractId,
      error: safeErrorContext(error.message || 'Failed to inspect contract'),
    };
  }
}

/**
 * Read the executable kind from a contract instance ledger entry.
 * Returns undefined when the entry shape is not available.
 */
function readExecutableType(
  instance: unknown
): 'wasm' | 'stellar_asset' | undefined {
  try {
    const entry = instance as {
      val: StellarSdk.xdr.LedgerEntryData;
    };
    const kind = entry.val
      .contractData()
      .val()
      .instance()
      .executable()
      .switch().name;
    if (kind === 'contractExecutableStellarAsset') return 'stellar_asset';
    if (kind === 'contractExecutableWasm') return 'wasm';
  } catch {
    // Fall through: treat unknown shapes as WASM-backed.
  }
  return undefined;
}

/**
 * Validate contract ID format
 */
export function isValidContractId(contractId: string): boolean {
  try {
    StellarSdk.StrKey.decodeContract(contractId);
    return contractId.startsWith('C') && contractId.length === 56;
  } catch {
    return false;
  }
}

/**
 * Get default RPC URL for a network
 */
export function getDefaultRpcUrl(network: NetworkType): string | null {
  if (network in DEFAULT_RPC_URLS) {
    return DEFAULT_RPC_URLS[network as keyof typeof DEFAULT_RPC_URLS];
  }
  return null;
}
