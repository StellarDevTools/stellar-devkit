'use client';

import { useState } from 'react';
import { simulateTransaction } from '@stellar-devkit/core';
import { ToolPage } from '@/components/tool-page';
import { Button, ExampleButtons, NetworkSelect, TextAreaField, type Network } from '@/components/form';
import { EndpointField, endpointError } from '@/components/endpoint-field';
import { Alert, Badge, Card, DefinitionList, JsonViewer, KeyValue } from '@/components/results';
import { ExplanationView } from '@/components/explanation-view';
import { EXAMPLE_SIMULATION_XDR } from '@/lib/examples';
import { isBase64 } from '@/lib/validation';

type SimulationResult = Awaited<ReturnType<typeof simulateTransaction>>;

export default function SimulationPage() {
  const [xdr, setXdr] = useState('');
  const [network, setNetwork] = useState<Network>('testnet');
  const [rpcUrl, setRpcUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const xdrError = !xdr.trim()
    ? 'Paste a base64 transaction envelope.'
    : !isBase64(xdr)
      ? 'This does not look like base64.'
      : null;

  const simulate = async (value = xdr, net = network) => {
    setTouched(true);
    if (!value.trim() || !isBase64(value) || endpointError(rpcUrl, net, true)) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(
        await simulateTransaction(value.replace(/\s+/g, ''), {
          network: net,
          customRpcUrl: rpcUrl.trim() || undefined,
        })
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolPage
      title="Simulation"
      description="Dry-run a Soroban contract call to see its return value, fees, resources and events. Nothing is signed or submitted."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void simulate();
        }}
        noValidate
      >
        <Card>
          <div className="space-y-4">
            <NetworkSelect value={network} onChange={setNetwork} disabled={loading} />
            <TextAreaField
              label="Transaction envelope (base64 XDR)"
              mono
              rows={5}
              value={xdr}
              onChange={(event) => setXdr(event.target.value)}
              placeholder="AAAAAgAAAAA..."
              disabled={loading}
              error={touched ? xdrError : null}
              hint="A regular transaction with exactly one invokeHostFunction operation. It does not need to be signed."
            />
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
                  label: 'decimals() on native XLM (testnet)',
                  onSelect: () => {
                    setXdr(EXAMPLE_SIMULATION_XDR);
                    setNetwork('testnet');
                    void simulate(EXAMPLE_SIMULATION_XDR, 'testnet');
                  },
                },
              ]}
            />
            <div className="flex gap-3">
              <Button type="submit" loading={loading}>
                {loading ? 'Simulating' : 'Simulate'}
              </Button>
              <Button
                variant="secondary"
                disabled={loading}
                onClick={() => {
                  setXdr('');
                  setResult(null);
                  setTouched(false);
                }}
              >
                Clear
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {result && !result.success && (
        <>
          <Alert title="Simulation failed">{result.error}</Alert>
          {result.diagnostic && <ExplanationView explanation={result.diagnostic} />}
        </>
      )}

      {result?.success && (
        <div className="space-y-4">
          <Card title="Result">
            <div className="space-y-3">
              <p className="text-sm">
                Status <Badge tone="success">SUCCESS</Badge>{' '}
                {result.restoreRequired && <Badge tone="warning">RESTORE REQUIRED</Badge>}
              </p>
              <DefinitionList>
                <KeyValue label="Ledger" value={result.latestLedger} mono />
                <KeyValue label="Minimum resource fee" value={`${result.minResourceFee} stroops`} />
                <KeyValue label="CPU instructions" value={result.resources.instructions.toLocaleString()} />
                <KeyValue label="Read bytes" value={result.resources.readBytes.toLocaleString()} />
                <KeyValue label="Write bytes" value={result.resources.writeBytes.toLocaleString()} />
                <KeyValue label="Read-only entries" value={result.resources.readOnlyEntries} />
                <KeyValue label="Read-write entries" value={result.resources.readWriteEntries} />
              </DefinitionList>
              <p className="text-xs text-muted-foreground">
                These are estimates at the returned ledger, not a guarantee of later execution.
              </p>
            </div>
          </Card>

          {result.returnValue !== undefined && (
            <Card title="Return value">
              <JsonViewer value={result.returnValue} />
            </Card>
          )}

          {result.auth.length > 0 && (
            <Card title={`Authorization entries (${result.auth.length})`}>
              <ul className="space-y-1 text-sm">
                {result.auth.map((entry, index) => (
                  <li key={index}>
                    {index + 1}. <span className="font-mono">{entry.credentials}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {result.restoreRequired && (
            <Alert tone="warning" title="Ledger entries have expired">
              The contract or its data must be restored before this call can succeed. This tool never
              restores entries for you.
            </Alert>
          )}

          {result.events.length > 0 && (
            <Card title={`Events (${result.events.length})`}>
              <JsonViewer value={result.events} />
            </Card>
          )}
        </div>
      )}
    </ToolPage>
  );
}
