'use client';

import { useState } from 'react';
import { decodeXDR, type DecodeResult, type TransactionDetails } from '@stellar-devkit/core';
import { ToolPage } from '@/components/tool-page';
import { Button, ExampleButtons, NetworkSelect, TextAreaField, type Network } from '@/components/form';
import { Alert, Badge, Card, CopyButton, DefinitionList, JsonViewer, KeyValue } from '@/components/results';
import { EXAMPLE_XDR } from '@/lib/examples';
import { isBase64 } from '@/lib/validation';

function isTransactionDetails(details: unknown): details is TransactionDetails {
  return (
    typeof details === 'object' &&
    details !== null &&
    'sourceAccount' in details &&
    'operations' in details
  );
}

export default function XDRDecoderPage() {
  const [xdr, setXdr] = useState('');
  const [network, setNetwork] = useState<Network>('testnet');
  const [result, setResult] = useState<DecodeResult | null>(null);
  const [touched, setTouched] = useState(false);

  const inputError = !xdr.trim()
    ? 'Paste a base64 XDR string.'
    : !isBase64(xdr)
      ? 'This does not look like base64. Remove stray characters and try again.'
      : null;

  const decode = (value = xdr, net = network) => {
    setTouched(true);
    if (!value.trim() || !isBase64(value)) return;
    try {
      setResult(decodeXDR(value.replace(/\s+/g, ''), { network: net }));
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unable to decode this XDR.',
      });
    }
  };

  const clear = () => {
    setXdr('');
    setResult(null);
    setTouched(false);
  };

  return (
    <ToolPage
      title="XDR Decoder"
      description="Decode a base64 transaction envelope into its source account, fee, memo and operations."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          decode();
        }}
        className="space-y-4"
        noValidate
      >
        <Card>
          <div className="space-y-4">
            <NetworkSelect value={network} onChange={setNetwork} />
            <TextAreaField
              label="XDR (base64)"
              mono
              rows={6}
              value={xdr}
              onChange={(event) => setXdr(event.target.value)}
              placeholder="AAAAAgAAAAC..."
              error={touched ? inputError : null}
              hint="Transaction envelope XDR as base64. Never paste anything that contains a secret key."
            />
            <ExampleButtons
              examples={[
                {
                  label: 'Testnet payment',
                  onSelect: () => {
                    setXdr(EXAMPLE_XDR);
                    setNetwork('testnet');
                    decode(EXAMPLE_XDR, 'testnet');
                  },
                },
              ]}
            />
            <div className="flex gap-3">
              <Button type="submit">Decode</Button>
              <Button variant="secondary" onClick={clear}>
                Clear
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {result &&
        (result.success && result.data ? (
          <Card
            title="Decoded result"
            action={<CopyButton text={JSON.stringify(result.data, null, 2)} label="Copy JSON" />}
          >
            <div className="space-y-4">
              <p className="text-sm">
                Type <Badge tone="success">{result.data.type}</Badge>
              </p>
              {isTransactionDetails(result.data.details) ? (
                <TransactionView details={result.data.details} />
              ) : (
                <JsonViewer value={result.data.details ?? result.data} />
              )}
            </div>
          </Card>
        ) : (
          <Alert title="Could not decode this XDR">{result.error}</Alert>
        ))}
    </ToolPage>
  );
}

function TransactionView({ details }: { details: TransactionDetails }) {
  return (
    <div className="space-y-5">
      <DefinitionList>
        <KeyValue label="Source account" value={details.sourceAccount} mono copyable={details.sourceAccount} />
        <KeyValue label="Fee" value={`${details.fee} stroops`} />
        <KeyValue label="Sequence" value={details.sequenceNumber} mono />
        {details.memo && (
          <KeyValue
            label="Memo"
            value={`${details.memo.type}${details.memo.value ? `: ${details.memo.value}` : ''}`}
          />
        )}
        {details.networkPassphrase && <KeyValue label="Network" value={details.networkPassphrase} />}
      </DefinitionList>

      <div className="space-y-2">
        <h3 className="font-semibold">Operations ({details.operations.length})</h3>
        <ol className="space-y-3">
          {details.operations.map((op, index) => (
            <li key={index} className="rounded-md border border-border p-3">
              <p className="mb-1 text-sm font-semibold">
                {index + 1}. {op.type}
              </p>
              <DefinitionList>
                {op.sourceAccount && <KeyValue label="Source" value={op.sourceAccount} mono />}
                {Object.entries(op.details)
                  .filter(([, value]) => value !== undefined && value !== null)
                  .map(([key, value]) => (
                    <KeyValue
                      key={key}
                      label={key}
                      value={typeof value === 'object' ? JSON.stringify(value) : String(value)}
                    />
                  ))}
              </DefinitionList>
            </li>
          ))}
        </ol>
      </div>

      {details.signatures && details.signatures.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold">Signatures ({details.signatures.length})</h3>
          <ul className="space-y-1 font-mono text-xs text-muted-foreground">
            {details.signatures.map((signature, index) => (
              <li key={index} className="break-all">
                {index + 1}. {signature}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
