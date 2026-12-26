import Link from 'next/link';
import type { ReactNode } from 'react';

/** Shared page frame for every tool: breadcrumb, title and a narrow content column. */
export function ToolPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="relative isolate overflow-hidden">
      <div className="aurora opacity-40" />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
        <div>
          <Link href="/tools" className="text-sm text-muted-foreground transition-colors hover:text-primary">
            &larr; All tools
          </Link>
          <h1 className="text-gradient mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-1 text-muted-foreground">{description}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
