'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const SCRIPT = [
  {
    command: 'stellar-dev explain "Error(Storage, MissingValue)"',
    output: [
      '[STORAGE_MISSING_VALUE] Storage Entry Not Found',
      'The contract attempted to read a storage entry that does not exist.',
      '1. Check if the key exists before reading',
      '2. Verify the storage key is correct',
    ],
  },
  {
    command: 'stellar-dev contract CDLZFC3S...GCYSC --network testnet',
    output: [
      'Contract Found',
      'Executable: Stellar Asset Contract (no WASM)',
      'Live until ledger: 9564414',
    ],
  },
  {
    command: 'stellar-dev rpc health --network testnet',
    output: ['Status: HEALTHY', 'Latest Ledger: 6456832', 'RPC endpoint is operational'],
  },
] as const;

const TYPE_MS = 28;
const LINE_MS = 260;
const HOLD_MS = 2600;

/** A looping terminal that types a command and reveals its output. */
export function TerminalDemo() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState(0);
  const [lines, setLines] = useState(0);

  const current = SCRIPT[step % SCRIPT.length]!;

  useEffect(() => {
    if (reduce) return;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(() => !cancelled && fn(), ms));

    setTyped(0);
    setLines(0);
    for (let index = 1; index <= current.command.length; index++) {
      later(() => setTyped(index), index * TYPE_MS);
    }
    const typedAt = current.command.length * TYPE_MS + 200;
    current.output.forEach((_, index) => later(() => setLines(index + 1), typedAt + (index + 1) * LINE_MS));
    later(() => setStep((value) => value + 1), typedAt + current.output.length * LINE_MS + HOLD_MS);

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [step, current, reduce]);

  const command = reduce ? current.command : current.command.slice(0, typed);
  const visibleLines = reduce ? current.output.length : lines;
  const typing = !reduce && typed < current.command.length;

  return (
    <div
      className="overflow-hidden rounded-xl border border-border bg-[#0b0d1a] shadow-2xl shadow-black/30"
      role="img"
      aria-label="Terminal demo running Stellar DevKit commands"
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-red-400/80" />
        <span className="h-3 w-3 rounded-full bg-yellow-400/80" />
        <span className="h-3 w-3 rounded-full bg-green-400/80" />
        <span className="ml-3 font-mono text-xs text-white/50">stellar-dev</span>
      </div>
      <div className="min-h-[9.5rem] overflow-x-auto p-4 font-mono text-[12px] leading-6 sm:min-h-[11.5rem] sm:text-[13px] text-white/90">
        <p>
          <span className="text-cyan-300">$</span>{' '}
          <span className={typing ? 'cursor-blink' : ''}>{command}</span>
        </p>
        {current.output.slice(0, visibleLines).map((line, index) => (
          <p key={`${step}-${index}`} className={index === 0 ? 'text-emerald-300' : 'text-white/70'}>
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}
