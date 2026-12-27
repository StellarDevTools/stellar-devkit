'use client';

import { useId } from 'react';
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

const controlClass =
  'w-full rounded-md border bg-background px-3 py-2 text-base text-foreground sm:text-sm ' +
  'placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 ' +
  'focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60';

interface FieldFrameProps {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
}

function FieldFrame({ id, label, hint, error, children }: FieldFrameProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, hint?: string, error?: string | null) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

interface CommonFieldProps {
  label: string;
  hint?: string;
  error?: string | null;
  mono?: boolean;
}

export function TextField({
  label,
  hint,
  error,
  mono,
  className = '',
  ...props
}: CommonFieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        type="text"
        autoComplete="off"
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${controlClass} ${error ? 'border-red-500' : 'border-border'} ${mono ? 'font-mono' : ''} ${className}`}
        {...props}
      />
    </FieldFrame>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  mono,
  className = '',
  ...props
}: CommonFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${controlClass} resize-y ${error ? 'border-red-500' : 'border-border'} ${mono ? 'font-mono' : ''} ${className}`}
        {...props}
      />
    </FieldFrame>
  );
}

export function SelectField({
  label,
  hint,
  error,
  className = '',
  children,
  ...props
}: Omit<CommonFieldProps, 'mono'> & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${controlClass} ${error ? 'border-red-500' : 'border-border'} ${className}`}
        {...props}
      >
        {children}
      </select>
    </FieldFrame>
  );
}

export type Network = 'testnet' | 'mainnet' | 'futurenet';

export function NetworkSelect({
  value,
  onChange,
  disabled,
  allowMainnet = true,
}: {
  value: Network;
  onChange: (network: Network) => void;
  disabled?: boolean;
  allowMainnet?: boolean;
}) {
  return (
    <SelectField
      label="Network"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as Network)}
    >
      <option value="testnet">Testnet</option>
      <option value="futurenet">Futurenet</option>
      {allowMainnet && <option value="mainnet">Mainnet</option>}
    </SelectField>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:opacity-90',
  secondary: 'border border-border bg-background hover:bg-secondary',
  ghost: 'hover:bg-secondary',
};

export function Button({
  variant = 'primary',
  loading,
  className = '',
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={
        'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium sm:min-h-0 ' +
        'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ' +
        `focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]} ${className}`
      }
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
    />
  );
}

/** A row of "Try an example" buttons shown under a form. */
export function ExampleButtons({
  examples,
}: {
  examples: Array<{ label: string; onSelect: () => void | Promise<void> }>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted-foreground">Try an example:</span>
      {examples.map((example) => (
        <button
          key={example.label}
          type="button"
          onClick={() => void example.onSelect()}
          className="rounded-full border border-border px-3 py-2 text-xs hover:bg-secondary sm:py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {example.label}
        </button>
      ))}
    </div>
  );
}
