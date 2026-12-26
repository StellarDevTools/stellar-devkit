'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { ThemeToggle } from './theme-toggle';

const GITHUB_URL = 'https://github.com/StellarDevTools/stellar-devkit';

export function SiteHeader() {
  const pathname = usePathname();
  const onTools = pathname.startsWith('/tools');

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-20 border-b border-border/60 bg-background/70 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span
            aria-hidden="true"
            className="inline-block h-5 w-5 rounded-md bg-gradient-to-br from-[hsl(var(--glow-a))] to-[hsl(var(--glow-b))]"
          />
          Stellar DevKit
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          <Link
            href="/tools"
            aria-current={onTools ? 'page' : undefined}
            className="relative rounded-md px-3 py-1.5 transition-colors hover:text-primary"
          >
            {onTools && (
              <motion.span
                layoutId="nav-pill"
                className="absolute inset-0 -z-10 rounded-md bg-secondary"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            Tools
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md px-3 py-1.5 transition-colors hover:text-primary"
          >
            GitHub
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </motion.header>
  );
}
