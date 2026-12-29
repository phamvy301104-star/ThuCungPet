import { Suspense, lazy, useEffect, useState } from 'react';
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMedia';
import type { SceneVariant } from './Scene3D';

const Scene3D = lazy(() => import('./Scene3D'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Lazy, capability-gated 3D scene: skipped on small screens, reduced motion or without WebGL. */
export function Hero3D({ variant = 'paw', className = '' }: { variant?: SceneVariant; className?: string }) {
  const wide = useMediaQuery('(min-width: 768px)');
  const reduced = usePrefersReducedMotion();
  const [webgl, setWebgl] = useState(false);
  useEffect(() => setWebgl(hasWebGL()), []);

  if (!wide || reduced || !webgl) return null;
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      <Suspense fallback={null}>
        <Scene3D variant={variant} />
      </Suspense>
    </div>
  );
}
