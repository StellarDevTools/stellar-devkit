'use client';

import { useState } from 'react';
import { inspectAccount, type AccountInspectResult } from '@stellar-devkit/core';
import { ToolPage } from '@/components/tool-page';
import { Button, ExampleButtons, NetworkSelect, TextField, type Network } from '@/components/form';
import { EndpointField, endpointError } from '@/components/endpoint-field';
import { Alert, Badge, Card, DefinitionList, KeyValue } from '@/components/results';
import { EXAMPLE_MAINNET_ACCOUNT_ID } from '@/lib/examples';
import { isAccountId } from '@/lib/validation';

export default function AccountInspectorPage() {
  const [network, setNetwork] = useState<Network>('testnet');
  const [accountId, setAccountId] = useState('');
  const [horizonUrl, setHorizonUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<AccountInspectResult | null>(null);

  const idError = !accountId.trim()
    ? 'Enter an account ID.'
    : !isAccountId(accountId)
      ? 'Account IDs start with G and are 56 characters long.'
      : null;

  const inspect = async (id = accountId, net = network) => {
    setTouched(true);
    if (!isAccountId(id) || endpointError(horizonUrl, net, false)) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(
        await inspectAccount(id.trim(), {
          network: net,
          customHorizonUrl: horizonUrl.trim() || undefined,
        })
      );
    } catch (error) {
      setResult({
        success: false,
        network: net,
        accountId: id.trim(),
        error: error instanceof Error ? error.message : 'Unexpected error',
      });
    } finally {
      setLoading(false);
    }
  };

  const details = result?.success ? result.details : undefined;

  return (
    <ToolPage
      title="Account Inspector"
      description="View an account's balances, signers, thresholds and flags from Horizon."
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
              label="Account ID"
              mono
              value={accountId}
              onChange={(event) => setAccountId(event.target.value)}
              placeholder="G..."
              disabled={loading}
              error={touched ? idError : null}
              hint="A public key starting with G. Never enter a secret key (starting with S)."
            />
            <NetworkSelect value={network} onChange={setNetwork} disabled={loading} />
            <EndpointField
              label="Horizon URL"
              value={horizonUrl}
              onChange={setHorizonUrl}
              network={network}
              requiredOnMainnet={false}
              placeholder="https://horizon.stellar.org"
              disabled={loading}
              touched={touched}
            />
            <ExampleButtons
              examples={[
                {
                  label: 'SDF mainnet account',
                  onSelect: () => {
                    setAccountId(EXAMPLE_MAINNET_ACCOUNT_ID);
                    setNetwork('mainnet');
                    void inspect(EXAMPLE_MAINNET_ACCOUNT_ID, 'mainnet');
                  },
                },
              ]}
            />
            <div className="flex gap-3">
              <Button type="submit" loading={loading}>
                {loading ? 'Inspecting' : 'Inspect account'}
              </Button>
              <Button
                variant="secondary"
                disabled={loading}
                onClick={() => {
                  setResult(null);
                  setAccountId('');
                  setHorizonUrl('');
                  setTouched(false);
                }}
              >
                Clear
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {result && !result.success && <Alert title="Could not inspect this account">{result.error}</Alert>}

      {details && (
        <div className="space-y-4">
          <Card title="Account">
            <DefinitionList>
              <KeyValue label="Account ID" value={details.accountId} mono copyable={details.accountId} />
              <KeyValue label="Sequence" value={details.sequence} mono />
              <KeyValue label="Subentries" value={details.subentryCount} />
              <KeyValue label="Last modified" value={`Ledger ${details.lastModifiedLedger}`} />
            </DefinitionList>
          </Card>

          <Card title={`Balances (${details.balances.length})`}>
            <ul className="divide-y divide-border">
              {details.balances.map((balance, index) => (
                <li key={index} className="py-2">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-medium">{balance.asset}</span>
                    <span className="font-mono text-sm">{balance.balance}</span>
                  </div>
                  {balance.issuer && (
                    <p className="break-all font-mono text-xs text-muted-foreground">Issuer {balance.issuer}</p>
                  )}
                  {balance.limit && <p className="text-xs text-muted-foreground">Limit {balance.limit}</p>}
                </li>
              ))}
            </ul>
          </Card>

          <Card title={`Signers (${details.signers.length})`}>
            <ul className="divide-y divide-border">
              {details.signers.map((signer, index) => (
                <li key={index} className="flex items-start justify-between gap-4 py-2">
                  <div className="min-w-0">
                    <p className="break-all font-mono text-xs">{signer.key}</p>
                    <p className="text-xs text-muted-foreground">{signer.type}</p>
                  </div>
                  <Badge>Weight {signer.weight}</Badge>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Thresholds and flags">
            <DefinitionList>
              <KeyValue label="Low threshold" value={details.thresholds.low} />
              <KeyValue label="Medium threshold" value={details.thresholds.medium} />
              <KeyValue label="High threshold" value={details.thresholds.high} />
              <KeyValue label="Auth required" value={details.flags.authRequired ? 'Yes' : 'No'} />
              <KeyValue label="Auth revocable" value={details.flags.authRevocable ? 'Yes' : 'No'} />
              <KeyValue label="Auth immutable" value={details.flags.authImmutable ? 'Yes' : 'No'} />
              <KeyValue label="Clawback enabled" value={details.flags.authClawbackEnabled ? 'Yes' : 'No'} />
            </DefinitionList>
          </Card>

          {(details.sponsor || details.numSponsoring > 0 || details.numSponsored > 0) && (
            <Card title="Sponsorship">
              <DefinitionList>
                {details.sponsor && <KeyValue label="Sponsored by" value={details.sponsor} mono />}
                <KeyValue label="Entries sponsoring" value={details.numSponsoring} />
                <KeyValue label="Entries sponsored" value={details.numSponsored} />
              </DefinitionList>
            </Card>
          )}
        </div>
      )}
    </ToolPage>
  );
}
