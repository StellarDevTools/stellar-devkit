'use client';

import { useState } from 'react';
import { queryEvents, type ContractEvent, type EventViewerResult } from '@stellar-devkit/core';
import { ToolPage } from '@/components/tool-page';
import { Button, ExampleButtons, NetworkSelect, TextField, type Network } from '@/components/form';
import { EndpointField, endpointError } from '@/components/endpoint-field';
import { Alert, Badge, Card, EmptyState, JsonViewer } from '@/components/results';
import { EXAMPLE_TESTNET_CONTRACT_ID } from '@/lib/examples';
import { isContractId, parsePositiveInt } from '@/lib/validation';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

export default function EventsPage() {
  const [network, setNetwork] = useState<Network>('testnet');
  const [contractId, setContractId] = useState('');
  const [startLedger, setStartLedger] = useState('');
  const [limit, setLimit] = useState(String(DEFAULT_LIMIT));
  const [rpcUrl, setRpcUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [events, setEvents] = useState<ContractEvent[]>([]);
  const [cursor, setCursor] = useState<string | undefined>();
  const [latestLedger, setLatestLedger] = useState<number | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const contractError = contractId.trim() && !isContractId(contractId)
    ? 'Contract IDs start with C and are 56 characters long.'
    : null;
  const ledgerParsed = parsePositiveInt(startLedger, 'Start ledger');
  const limitParsed = parsePositiveInt(limit, 'Limit', MAX_LIMIT);

  const hasFormErrors = () =>
    Boolean(contractError || ledgerParsed.error || limitParsed.error || endpointError(rpcUrl, network, true));

  const run = async (options: { next?: boolean; contract?: string; net?: Network } = {}) => {
    setTouched(true);
    const net = options.net ?? network;
    const contract = options.contract ?? contractId;
    if (hasFormErrors() && !options.contract) return;
    setLoading(true);
    setError(null);
    try {
      const response: EventViewerResult = await queryEvents({
        network: net,
        customRpcUrl: rpcUrl.trim() || undefined,
        contractIds: contract.trim() ? [contract.trim()] : undefined,
        limit: limitParsed.value ?? DEFAULT_LIMIT,
        ...(options.next && cursor ? { cursor } : { startLedger: ledgerParsed.value }),
      });
      if (!response.success) {
        setError(response.error ?? 'Failed to fetch events.');
        return;
      }
      setSearched(true);
      setLatestLedger(response.latestLedger);
      setCursor(response.cursor);
      setEvents((previous) => (options.next ? [...previous, ...response.events] : response.events));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Failed to fetch events.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolPage
      title="Event Viewer"
      description="Query Soroban contract events with decoded topics and values. Without a start ledger, the search begins at the latest ledger."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void run();
        }}
        noValidate
      >
        <Card>
          <div className="space-y-4">
            <NetworkSelect value={network} onChange={setNetwork} disabled={loading} />
            <TextField
              label="Contract ID (optional)"
              mono
              value={contractId}
              onChange={(event) => setContractId(event.target.value)}
              placeholder="C..."
              disabled={loading}
              error={touched ? contractError : null}
              hint="Filter to one contract. Leave empty to see events from any contract."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Start ledger (optional)"
                inputMode="numeric"
                value={startLedger}
                onChange={(event) => setStartLedger(event.target.value)}
                placeholder="e.g. 1234567"
                disabled={loading}
                error={touched ? (ledgerParsed.error ?? null) : null}
                hint="RPC providers only keep a limited history."
              />
              <TextField
                label={`Page size (1 to ${MAX_LIMIT})`}
                inputMode="numeric"
                value={limit}
                onChange={(event) => setLimit(event.target.value)}
                disabled={loading}
                error={touched ? (limitParsed.error ?? null) : null}
              />
            </div>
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
                    void run({ contract: EXAMPLE_TESTNET_CONTRACT_ID, net: 'testnet' });
                  },
                },
              ]}
            />
            <div className="flex gap-3">
              <Button type="submit" loading={loading && events.length === 0}>
                Search events
              </Button>
              <Button
                variant="secondary"
                disabled={loading}
                onClick={() => {
                  setEvents([]);
                  setCursor(undefined);
                  setError(null);
                  setSearched(false);
                  setTouched(false);
                }}
              >
                Clear
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {error && <Alert title="Could not fetch events">{error}</Alert>}

      {searched && !error && (
        <section aria-live="polite" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Events ({events.length})</h2>
            {latestLedger !== undefined && (
              <span className="text-xs text-muted-foreground">Latest ledger {latestLedger}</span>
            )}
          </div>

          {events.length === 0 ? (
            <EmptyState>
              No events found in this range. Try a lower start ledger or remove the contract filter.
            </EmptyState>
          ) : (
            <>
              <ul className="space-y-3">
                {events.map((event) => (
                  <li key={event.id} className="rounded-lg border border-border bg-card p-4">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Badge>{event.type}</Badge>
                      <Badge>Ledger {event.ledger}</Badge>
                    </div>
                    {event.contractId && (
                      <p className="mb-2 break-all font-mono text-xs text-muted-foreground">
                        {event.contractId}
                      </p>
                    )}
                    <JsonViewer
                      title="Topics"
                      value={event.decodedTopics ?? event.topics}
                    />
                    <div className="mt-3">
                      <JsonViewer title="Value" value={event.decodedValue ?? event.value} />
                    </div>
                  </li>
                ))}
              </ul>
              {cursor && (
                <Button variant="secondary" onClick={() => void run({ next: true })} loading={loading}>
                  Load more
                </Button>
              )}
            </>
          )}
        </section>
      )}
    </ToolPage>
  );
}
