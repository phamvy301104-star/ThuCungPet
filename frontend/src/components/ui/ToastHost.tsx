import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToasts } from '@/store/toast';

const icons = {
  success: <CheckCircle2 className="h-5 w-5 text-emerald-300" />,
  error: <XCircle className="h-5 w-5 text-rose-300" />,
  info: <Info className="h-5 w-5 text-sky-300" />,
};

export function ToastHost() {
  const { toasts, dismiss } = useToasts();
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[min(92vw,22rem)] flex-col gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, x: 60, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.9 }}
            className="glass-strong pointer-events-auto flex items-start gap-3 rounded-2xl px-4 py-3 text-sm"
          >
            {icons[t.type]}
            <span className="flex-1 pt-0.5">{t.message}</span>
            <button onClick={() => dismiss(t.id)} aria-label="Đóng" className="opacity-60 hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
