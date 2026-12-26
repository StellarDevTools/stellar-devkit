import type { Metadata } from 'next';
import Link from 'next/link';
import { TOOLS } from '@/lib/tools';

export const metadata: Metadata = { title: 'Tools' };

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Tools</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Diagnostic and inspection tools for Stellar and Soroban. All of them are read-only.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => (
          <li key={tool.title}>
            {tool.cli ? (
              <div className="h-full rounded-lg border border-dashed border-border p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold">{tool.title}</h2>
                  <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                    CLI only
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{tool.description}</p>
                <code className="mt-3 block rounded bg-secondary px-2 py-1 font-mono text-xs">
                  {tool.cli}
                </code>
              </div>
            ) : (
              <Link
                href={tool.href}
                className="block h-full rounded-lg border border-border p-5 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <h2 className="text-lg font-semibold">{tool.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{tool.description}</p>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
