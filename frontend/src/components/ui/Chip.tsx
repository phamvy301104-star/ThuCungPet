import { cn } from '@/lib/format';
import type { ReactNode } from 'react';

export function Chip({ active, onClick, children, className }: { active?: boolean; onClick?: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-all',
        active ? 'btn-neon border-transparent' : 'glass border-white/20 text-brand-50 hover:bg-white/20',
        className,
      )}
    >
      {children}
    </button>
  );
}
