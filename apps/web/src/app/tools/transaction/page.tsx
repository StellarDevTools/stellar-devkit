'use client';

import { useState } from 'react';
import { inspectTransaction, type TransactionInspectResult } from '@stellar-devkit/core';
import { explainError } from '@stellar-devkit/diagnostics/error-registry';
import { ToolPage } from '@/components/tool-page';
import { Button, ExampleButtons, NetworkSelect, TextField, type Network } from '@/components/form';
import { EndpointField, endpointError } from '@/components/endpoint-field';
import { Alert, Badge, Card, DefinitionList, JsonViewer, KeyValue } from '@/components/results';
import { ExplanationView } from '@/components/explanation-view';
import { fetchRecentTestnetTransactionHash } from '@/lib/examples';
import { isTransactionHash } from '@/lib/validation';

const STATUS_TONE = {
  SUCCESS: 'success',
  FAILED: 'danger',
  PENDING: 'warning',
  NOT_FOUND: 'neutral',
} as const;

export default function TransactionInspectorPage() {
  const [network, setNetwork] = useState<Network>('testnet');
  const [hash, setHash] = useState('');
  const [rpcUrl, setRpcUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [exampleError, setExampleError] = useState<string | null>(null);
  const [result, setResult] = useState<TransactionInspectResult | null>(null);

  const hashError = !hash.trim()
    ? 'Enter a transaction hash.'
    : !isTransactionHash(hash)
      ? 'A transaction hash is 64 hexadecimal characters.'
      : null;

  const inspect = async (value = hash, net = network) => {
    setTouched(true);
    setExampleError(null);
    if (!isTransactionHash(value) || endpointError(rpcUrl, net, true)) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(
        await inspectTransaction(value.trim(), {
          network: net,
          customRpcUrl: rpcUrl.trim() || undefined,
        })
      );
    } catch (error) {
      setResult({
        success: false,
        network: net,
        hash: value.trim(),
        error: error instanceof Error ? error.message : 'Unexpected error',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadRecentTransaction = async () => {
    setExampleError(null);
    try {
      const recent = await fetchRecentTestnetTransactionHash();
      setHash(recent);
      setNetwork('testnet');
      await inspect(recent, 'testnet');
    } catch (error) {
      setExampleError(
        error instanceof Error ? error.message : 'Could not load a recent transaction.'
      );
    }
  };

  const details = result?.success ? result.details : undefined;
  const failure = details?.status === 'FAILED' ? (details.error ?? details.resultCode) : undefined;
  const explanation = details?.diagnostic ?? (failure ? explainError(failure) : null);

  return (
    <ToolPage
      title="Transaction Inspector"
      description="Look up a transaction by hash to see its status, operations, contract events and why it failed."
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
              label="Transaction hash"
              mono
              value={hash}
              onChange={(event) => setHash(event.target.value)}
              placeholder="64 hexadecimal characters"
              disabled={loading}
              error={touched ? hashError : null}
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
              examples={[{ label: 'Latest testnet transaction', onSelect: loadRecentTransaction }]}
            />
            {exampleError && <Alert tone="warning">{exampleError}</Alert>}
            <div className="flex gap-3">
              <Button type="submit" loading={loading}>
                {loading ? 'Inspecting' : 'Inspect transaction'}
              </Button>
              <Button
                variant="secondary"
                disabled={loading}
                onClick={() => {
                  setResult(null);
                  setHash('');
                  setRpcUrl('');
                  setTouched(false);
                  setExampleError(null);
                }}
              >
                Clear
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {result && !result.success && <Alert title="Could not inspect this transaction">{result.error}</Alert>}

      {details && (
        <div className="space-y-4">
          <Card title="Summary">
            <div className="space-y-3">
              <p className="text-sm">
                Status <Badge tone={STATUS_TONE[details.status]}>{details.status}</Badge>
              </p>
              <DefinitionList>
                <KeyValue label="Hash" value={details.hash} mono copyable={details.hash} />
                {details.ledger !== undefined && <KeyValue label="Ledger" value={details.ledger} mono />}
                {details.createdAt && <KeyValue label="Created" value={details.createdAt} />}
                {details.sourceAccount && <KeyValue label="Source" value={details.sourceAccount} mono />}
                {details.fee && <KeyValue label="Fee" value={`${details.fee} stroops`} />}
                {details.resultCode && <KeyValue label="Result code" value={details.resultCode} mono />}
              </DefinitionList>
              {details.warnings?.map((warning, index) => (
                <Alert key={index} tone="warning">
                  {warning}
                </Alert>
              ))}
            </div>
          </Card>

          {failure && (
            <>
              <Alert title="Failure">
                <span className="font-mono">{failure}</span>
              </Alert>
              {explanation && <ExplanationView explanation={explanation} />}
            </>
          )}

          {details.operations && details.operations.length > 0 && (
            <Card title={`Operations (${details.operationCount ?? details.operations.length})`}>
              <ol className="list-decimal space-y-1 pl-5 text-sm">
                {details.operations.map((operation, index) => (
                  <li key={index}>{operation.type}</li>
                ))}
              </ol>
            </Card>
          )}

          {details.events && details.events.length > 0 && (
            <Card title={`Contract events (${details.events.length})`}>
              <ul className="space-y-2">
                {details.events.map((event, index) => (
                  <li key={index} className="rounded-md border border-border p-3 text-sm">
                    <p className="font-medium">{event.type}</p>
                    {event.contractId && (
                      <p className="break-all font-mono text-xs text-muted-foreground">{event.contractId}</p>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {details.returnValue !== undefined && (
            <Card title="Return value">
              <JsonViewer value={details.returnValue} />
            </Card>
          )}
        </div>
      )}
    </ToolPage>
  );
}
