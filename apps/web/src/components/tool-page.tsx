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
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <Link href="/tools" className="text-sm text-muted-foreground hover:underline">
          &larr; All tools
        </Link>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}
