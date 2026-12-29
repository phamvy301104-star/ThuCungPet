import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useCanHover, usePrefersReducedMotion } from '@/hooks/useMedia';

const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, label, [data-cursor="hover"]';

export function CursorGlow() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const gx = useSpring(x, { stiffness: 140, damping: 22, mass: 0.6 });
  const gy = useSpring(y, { stiffness: 140, damping: 22, mass: 0.6 });
  const rx = useSpring(x, { stiffness: 480, damping: 32 });
  const ry = useSpring(y, { stiffness: 480, damping: 32 });
  const [active, setActive] = useState(false);
  const canHover = useCanHover();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!canHover || reduced) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setActive(!!(e.target as Element | null)?.closest?.(INTERACTIVE));
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [canHover, reduced, x, y]);

  if (!canHover || reduced) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90]">
      <motion.div
        className="absolute h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ x: gx, y: gy, background: 'radial-gradient(circle, rgba(167,139,250,0.16), rgba(167,139,250,0.04) 50%, transparent 70%)' }}
      />
      <motion.div
        className="absolute -ml-3 -mt-3 h-6 w-6 rounded-full border border-brand-300/60"
        style={{ x: rx, y: ry }}
        animate={{ scale: active ? 1.8 : 1, backgroundColor: active ? 'rgba(167,139,250,0.18)' : 'rgba(167,139,250,0)' }}
        transition={{ duration: 0.18 }}
      />
    </div>
  );
}
