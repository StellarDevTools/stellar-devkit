'use client';

import { useState } from 'react';
import { inspectContract, type ContractInspectResult } from '@stellar-devkit/core';
import { ToolPage } from '@/components/tool-page';
import { Button, ExampleButtons, NetworkSelect, TextField, type Network } from '@/components/form';
import { EndpointField, endpointError } from '@/components/endpoint-field';
import { Alert, Card, DefinitionList, KeyValue } from '@/components/results';
import { EXAMPLE_TESTNET_CONTRACT_ID } from '@/lib/examples';
import { isContractId } from '@/lib/validation';

export default function ContractInspectorPage() {
  const [network, setNetwork] = useState<Network>('testnet');
  const [contractId, setContractId] = useState('');
  const [rpcUrl, setRpcUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<ContractInspectResult | null>(null);

  const idError = !contractId.trim()
    ? 'Enter a contract ID.'
    : !isContractId(contractId)
      ? 'Contract IDs start with C and are 56 characters long.'
      : null;

  const inspect = async (id = contractId, net = network) => {
    setTouched(true);
    if (!isContractId(id) || endpointError(rpcUrl, net, true)) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(
        await inspectContract(id.trim(), {
          network: net,
          customRpcUrl: rpcUrl.trim() || undefined,
        })
      );
    } catch (error) {
      setResult({
        success: false,
        network: net,
        contractId: id.trim(),
        error: error instanceof Error ? error.message : 'Unexpected error',
      });
    } finally {
      setLoading(false);
    }
  };

  const details = result?.success ? result.details : undefined;

  return (
    <ToolPage
      title="Contract Inspector"
      description="Read a deployed Soroban contract's WASM hash, size and ledger information without needing its source."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void inspect();
        }}
        noValidate
      >
        <Card>
          <div className="space-y-4">
            <TextField
              label="Contract ID"
              mono
              value={contractId}
              onChange={(event) => setContractId(event.target.value)}
              placeholder="C..."
              disabled={loading}
              error={touched ? idError : null}
            />
            <NetworkSelect value={network} onChange={setNetwork} disabled={loading} />
            <EndpointField
              label="RPC URL"
              value={rpcUrl}
              onChange={setRpcUrl}
              network={network}
              placeholder="https://soroban-testnet.stellar.org"
              disabled={loading}
              touched={touched}
            />
            <ExampleButtons
              examples={[
                {
                  label: 'Native XLM contract (testnet)',
                  onSelect: () => {
                    setContractId(EXAMPLE_TESTNET_CONTRACT_ID);
                    setNetwork('testnet');
                    void inspect(EXAMPLE_TESTNET_CONTRACT_ID, 'testnet');
                  },
                },
              ]}
            />
            <div className="flex gap-3">
              <Button type="submit" loading={loading}>
                {loading ? 'Inspecting' : 'Inspect contract'}
              </Button>
              <Button
                variant="secondary"
                disabled={loading}
                onClick={() => {
                  setResult(null);
                  setContractId('');
                  setRpcUrl('');
                  setTouched(false);
                }}
              >
                Clear
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {result && !result.success && <Alert title="Could not inspect this contract">{result.error}</Alert>}

      {details && (
        <Card title="Contract">
          <DefinitionList>
            <KeyValue label="Contract ID" value={details.contractId} mono copyable={details.contractId} />
            {details.wasmInfo ? (
              <>
                <KeyValue label="WASM size" value={`${details.wasmInfo.size.toLocaleString()} bytes`} />
                <KeyValue label="WASM hash (SHA-256)" value={details.wasmInfo.hash} mono copyable={details.wasmInfo.hash} />
              </>
            ) : (
              <KeyValue
                label="Executable"
                value="Stellar Asset Contract (built into the host, so there is no WASM)"
              />
            )}
            {details.lastModifiedLedger !== undefined && (
              <KeyValue label="Last modified ledger" value={details.lastModifiedLedger} mono />
            )}
            {details.liveUntilLedger !== undefined && (
              <KeyValue label="Live until ledger (TTL)" value={details.liveUntilLedger} mono />
            )}
          </DefinitionList>
          <p className="mt-3 text-xs text-muted-foreground">
            The last modified ledger is when the instance was most recently changed, not when it was deployed.
          </p>
        </Card>
      )}
    </ToolPage>
  );
}
