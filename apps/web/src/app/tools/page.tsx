import type { Metadata } from 'next';
import Link from 'next/link';
import { TOOLS } from '@/lib/tools';
import { Stagger, StaggerItem, TiltCard } from '@/components/motion';
import { ToolIcon } from '@/components/tool-icon';

export const metadata: Metadata = { title: 'Tools' };

export default function ToolsPage() {
  return (
    <div className="relative isolate overflow-hidden">
      <div className="aurora opacity-50" />
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-12">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">
            Developer <span className="text-gradient">tools</span>
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Diagnostic and inspection tools for Stellar and Soroban. All of them are read-only.
          </p>
        </div>

        <Stagger as="ul" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => (
            <StaggerItem as="li" key={tool.title}>
              {tool.cli ? (
                <div className="h-full rounded-xl border border-dashed border-border bg-card/40 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold">{tool.title}</h2>
                    <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                      CLI only
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{tool.description}</p>
                  <code className="mt-3 block rounded bg-secondary px-2 py-1 font-mono text-xs">{tool.cli}</code>
                </div>
              ) : (
                <Link
                  href={tool.href}
                  className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <TiltCard className="p-5">
                    <span className="mb-3 inline-flex rounded-lg bg-primary/15 p-2 text-primary">
                      <ToolIcon href={tool.href} />
                    </span>
                    <h2 className="text-lg font-semibold">{tool.title}</h2>
                    <p className="mt-2 text-sm text-muted-foreground">{tool.description}</p>
                  </TiltCard>
                </Link>
              )}
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </div>
  );
}
