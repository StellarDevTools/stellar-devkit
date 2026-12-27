'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="ml-1 rounded-md border border-border px-2.5 py-2 text-sm sm:py-1.5 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Render a stable label until mounted to avoid a hydration mismatch. */}
      <span aria-hidden="true">{mounted ? (isDark ? 'Light' : 'Dark') : 'Theme'}</span>
    </button>
  );
}
