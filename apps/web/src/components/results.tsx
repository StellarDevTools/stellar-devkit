'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Button } from './form';

export function Card({
  title,
  action,
  children,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-xl border border-border bg-card/80 p-5 shadow-sm backdrop-blur"
    >
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="text-lg font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </motion.section>
  );
}

export function KeyValue({
  label,
  value,
  mono,
  copyable,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
  copyable?: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-border py-2 last:border-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd
        className={`flex items-start gap-2 break-all text-sm sm:text-right ${mono ? 'font-mono text-xs sm:text-sm' : ''}`}
      >
        <span>{value}</span>
        {copyable && <CopyButton text={copyable} label={`Copy ${label}`} compact />}
      </dd>
    </div>
  );
}

export function DefinitionList({ children }: { children: ReactNode }) {
  return <dl className="rounded-md bg-secondary/40 px-3">{children}</dl>;
}

type Tone = 'success' | 'warning' | 'danger' | 'neutral';

const toneClass: Record<Tone, string> = {
  success: 'border-green-600/40 bg-green-600/10 text-green-700 dark:text-green-300',
  warning: 'border-yellow-600/40 bg-yellow-600/10 text-yellow-800 dark:text-yellow-300',
  danger: 'border-red-600/40 bg-red-600/10 text-red-700 dark:text-red-300',
  neutral: 'border-border bg-secondary text-secondary-foreground',
};

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${toneClass[tone]}`}
    >
      {children}
    </span>
  );
}

export function Alert({
  tone = 'danger',
  title,
  children,
}: {
  tone?: Tone;
  title?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      role={tone === 'danger' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, ...(tone === 'danger' ? { x: [0, -6, 6, -3, 3, 0] } : {}) }}
      transition={{ duration: 0.45 }}
      className={`rounded-md border p-4 text-sm ${toneClass[tone]}`}
    >
      {title && <p className="mb-1 font-semibold">{title}</p>}
      <div className="break-words">{children}</div>
    </motion.div>
  );
}

export function CopyButton({
  text,
  label = 'Copy',
  compact,
}: {
  text: string;
  label?: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={copy}
        aria-label={label}
        className="shrink-0 rounded border border-border px-1.5 text-[10px] uppercase text-muted-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    );
  }

  return (
    <Button variant="secondary" onClick={copy} className="px-3 py-1 text-xs">
      {copied ? 'Copied' : label}
    </Button>
  );
}

/** Pretty-printed JSON with a copy button. BigInt values are rendered as strings. */
export function JsonViewer({ value, title }: { value: unknown; title?: string }) {
  const text = JSON.stringify(
    value,
    (_key, v: unknown) => (typeof v === 'bigint' ? v.toString() : v),
    2
  );
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        {title && <p className="text-sm font-medium">{title}</p>}
        <CopyButton text={text ?? ''} label="Copy JSON" />
      </div>
      <pre className="max-h-96 overflow-auto rounded-md bg-secondary p-3 font-mono text-xs">
        {text}
      </pre>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}
