'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from './theme-toggle';

const GITHUB_URL = 'https://github.com/StellarDevTools/stellar-devkit';

export function SiteHeader() {
  const pathname = usePathname();
  const onTools = pathname.startsWith('/tools');

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-semibold tracking-tight">
          Stellar DevKit
        </Link>
        <nav aria-label="Main" className="flex items-center gap-2 text-sm">
          <Link
            href="/tools"
            aria-current={onTools ? 'page' : undefined}
            className={`rounded-md px-3 py-1.5 hover:bg-secondary ${onTools ? 'bg-secondary font-medium' : ''}`}
          >
            Tools
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md px-3 py-1.5 hover:bg-secondary"
          >
            GitHub
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
