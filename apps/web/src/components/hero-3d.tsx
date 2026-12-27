'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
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
  const [visible, setVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEnabled(supportsWebGL());
  }, []);

  // Stop rendering while the scene is scrolled out of view to save battery on phones.
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)));
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={ref} className={className} aria-hidden="true">
      <HeroScene reduceMotion={Boolean(reduce)} visible={visible} />
    </div>
  );
}
