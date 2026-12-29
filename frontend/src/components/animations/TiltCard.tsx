import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { useCanHover, usePrefersReducedMotion } from '@/hooks/useMedia';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  max?: number;
  glare?: boolean;
}

export function TiltCard({ children, className = '', max = 9, glare = true }: TiltCardProps) {
  const px = useMotionValue(0.5);
  const [hover, setHover] = useState(false);
  const py = useMotionValue(0.5);
  const spx = useSpring(px, { stiffness: 200, damping: 20 });
  const spy = useSpring(py, { stiffness: 200, damping: 20 });
  const rotateY = useTransform(spx, [0, 1], [-max, max]);
  const rotateX = useTransform(spy, [0, 1], [max, -max]);
  const gx = useTransform(spx, [0, 1], [0, 100]);
  const gy = useTransform(spy, [0, 1], [0, 100]);
  const glareBg = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.35), transparent 55%)`;
  const reduced = usePrefersReducedMotion();
  const canHover = useCanHover();

  if (reduced || !canHover) return <div className={className}>{children}</div>;

  return (
    <div style={{ perspective: 900 }} className="h-full">
      <motion.div
        className={`relative h-full ${className}`}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d', willChange: 'transform' }}
        whileHover={{ scale: 1.025 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        onPointerEnter={() => setHover(true)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          setHover(false);
          px.set(0.5);
          py.set(0.5);
        }}
      >
        {children}
        {glare && <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300" style={{ background: glareBg, opacity: hover ? 1 : 0 }} />}
      </motion.div>
    </div>
  );
}
