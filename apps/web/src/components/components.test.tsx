import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Button, ExampleButtons, NetworkSelect, TextField } from './form';
import { Alert, CopyButton, JsonViewer, KeyValue } from './results';
import { ExplanationView } from './explanation-view';
import { endpointError } from './endpoint-field';

afterEach(cleanup);

describe('TextField', () => {
  it('associates the label with the input', () => {
    render(<TextField label="Contract ID" defaultValue="C123" />);
    expect((screen.getByLabelText('Contract ID') as HTMLInputElement).value).toBe('C123');
  });

  it('exposes validation errors to assistive technology', () => {
    render(<TextField label="Hash" error="Too short" />);
    const input = screen.getByLabelText('Hash');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id);
    expect(screen.getByRole('alert').textContent).toBe('Too short');
  });
});

describe('NetworkSelect', () => {
  it('reports the selected network', () => {
    const onChange = vi.fn();
    render(<NetworkSelect value="testnet" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Network'), { target: { value: 'mainnet' } });
    expect(onChange).toHaveBeenCalledWith('mainnet');
  });

  it('can hide mainnet', () => {
    render(<NetworkSelect value="testnet" onChange={() => undefined} allowMainnet={false} />);
    expect(screen.queryByRole('option', { name: 'Mainnet' })).toBeNull();
  });
});

describe('Button', () => {
  it('is disabled and marked busy while loading', () => {
    render(<Button loading>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
  });
});

describe('ExampleButtons', () => {
  it('runs the selected example', () => {
    const onSelect = vi.fn();
    render(<ExampleButtons examples={[{ label: 'Sample', onSelect }]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sample' }));
    expect(onSelect).toHaveBeenCalledOnce();
  });
});

describe('CopyButton', () => {
  it('writes to the clipboard and confirms', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<CopyButton text="hello" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy());
    expect(writeText).toHaveBeenCalledWith('hello');
  });
});

describe('JsonViewer', () => {
  it('serializes bigint values instead of throwing', () => {
    const { container } = render(<JsonViewer value={{ amount: 10n }} />);
    expect(container.querySelector('pre')?.textContent).toContain('"amount": "10"');
  });
});

describe('KeyValue', () => {
  it('renders the label and value', () => {
    render(
      <dl>
        <KeyValue label="Fee" value="100 stroops" />
      </dl>
    );
    expect(screen.getByText('Fee')).toBeTruthy();
    expect(screen.getByText('100 stroops')).toBeTruthy();
  });
});

describe('Alert', () => {
  it('uses the alert role for errors and status for warnings', () => {
    render(
      <>
        <Alert title="Bad">broken</Alert>
        <Alert tone="warning">careful</Alert>
      </>
    );
    expect(screen.getByRole('alert').textContent).toContain('broken');
    expect(screen.getByRole('status').textContent).toContain('careful');
  });
});

describe('ExplanationView', () => {
  it('explains that unrecognized errors need contract-specific context', () => {
    render(<ExplanationView explanation={{ recognized: false, message: 'No match.' } as never} />);
    expect(screen.getByRole('status').textContent).toContain('No match.');
  });

  it('renders causes and recommendations for a recognized error', () => {
    render(
      <ExplanationView
        explanation={
          {
            recognized: true,
            message: 'ok',
            diagnostic: {
              code: 'STORAGE_MISSING',
              title: 'Missing storage value',
              explanation: 'The key does not exist.',
              causes: ['Never written'],
              recommendations: ['Check the key'],
            },
          } as never
        }
      />
    );
    expect(screen.getByText('Missing storage value')).toBeTruthy();
    expect(screen.getByText('Never written')).toBeTruthy();
    expect(screen.getByText('Check the key')).toBeTruthy();
  });
});

describe('endpointError', () => {
  it('requires a URL on mainnet when requested', () => {
    expect(endpointError('', 'mainnet', true)).toMatch(/Mainnet/);
    expect(endpointError('', 'mainnet', false)).toBeNull();
    expect(endpointError('', 'testnet', true)).toBeNull();
  });

  it('rejects malformed URLs', () => {
    expect(endpointError('rpc', 'testnet', true)).toMatch(/URL/);
    expect(endpointError('https://rpc.example.com', 'mainnet', true)).toBeNull();
  });
});
