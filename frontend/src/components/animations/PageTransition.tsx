import { AnimatePresence, motion } from 'framer-motion';
import { Suspense, useEffect } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { usePrefersReducedMotion } from '@/hooks/useMedia';
import { scrollToTop } from './SmoothScroll';

function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-brand-300" role="status" aria-label="Đang tải" />
    </div>
  );
}

/** Animates between routes; renders the matched child route itself via useOutlet. */
export function PageTransition() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    scrollToTop();
  }, [pathname]);

  const content = <Suspense fallback={<PageFallback />}>{outlet}</Suspense>;
  if (reduced) return content;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 24, filter: 'blur(10px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      >
        {content}
      </motion.div>
    </AnimatePresence>
  );
}
