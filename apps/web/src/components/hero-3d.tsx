'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

// three.js is large, so load it only in the browser and after first paint.
const HeroScene = dynamic(() => import('./hero-scene'), { ssr: false });

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** 3D hero visual. Renders nothing (the CSS aurora remains) when WebGL is unavailable. */
export function Hero3D({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(supportsWebGL());
  }, []);

  if (!enabled) return null;

  return (
    <div className={className} aria-hidden="true">
      <HeroScene reduceMotion={Boolean(reduce)} />
    </div>
  );
}
