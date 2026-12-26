'use client';

import { useState } from 'react';
import { checkRPCHealth, type RPCHealthResult } from '@stellar-devkit/core';
import { ToolPage } from '@/components/tool-page';
import { Button, NetworkSelect, type Network } from '@/components/form';
import { EndpointField, endpointError } from '@/components/endpoint-field';
import { Alert, Badge, Card, DefinitionList, KeyValue } from '@/components/results';

const STATUS_TONE = { healthy: 'success', degraded: 'warning', unreachable: 'danger' } as const;

function latencyLabel(ms: number) {
  if (ms < 500) return 'Fast';
  if (ms < 2000) return 'Slow';
  return 'Very slow';
}

export default function NetworkHealthPage() {
  const [network, setNetwork] = useState<Network>('testnet');
  const [endpoint, setEndpoint] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<RPCHealthResult | null>(null);

  const submit = async () => {
    setTouched(true);
    if (endpointError(endpoint, network, true)) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(
        await checkRPCHealth({
          network,
          customEndpoint: endpoint.trim() || undefined,
          timeout: 10000,
        })
      );
    } catch (error) {
      setResult({
        success: false,
        endpoint: endpoint || 'N/A',
        network,
        status: 'unreachable',
        error: error instanceof Error ? error.message : 'Unexpected error',
        timestamp: Date.now(),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolPage
      title="RPC Health"
      description="Check that a Stellar RPC endpoint is reachable and see its latest ledger and response time."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        noValidate
      >
        <Card>
          <div className="space-y-4">
            <NetworkSelect value={network} onChange={setNetwork} disabled={loading} />
            <EndpointField
              label="RPC URL"
              value={endpoint}
              onChange={setEndpoint}
              network={network}
              placeholder="https://your-rpc-provider.example.com"
              disabled={loading}
              touched={touched}
            />
            <div className="flex gap-3">
              <Button type="submit" loading={loading}>
                {loading ? 'Checking' : 'Check health'}
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setResult(null);
                  setEndpoint('');
                  setTouched(false);
                }}
                disabled={loading}
              >
                Clear
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {result && (
        <Card title="Result">
          <div className="space-y-4">
            <p className="flex items-center gap-2 text-sm">
              Status <Badge tone={STATUS_TONE[result.status]}>{result.status.toUpperCase()}</Badge>
            </p>
            <DefinitionList>
              <KeyValue label="Network" value={result.network} />
              <KeyValue label="Endpoint" value={result.endpoint} mono />
              {result.latencyMs !== undefined && (
                <KeyValue label="Response time" value={`${result.latencyMs} ms (${latencyLabel(result.latencyMs)})`} />
              )}
              {result.ledgerInfo && (
                <>
                  <KeyValue label="Latest ledger" value={String(result.ledgerInfo.sequence)} mono />
                  <KeyValue label="Protocol version" value={String(result.ledgerInfo.protocolVersion)} mono />
                </>
              )}
            </DefinitionList>
            {result.error && <Alert title="Error">{result.error}</Alert>}
          </div>
        </Card>
      )}
    </ToolPage>
  );
}
