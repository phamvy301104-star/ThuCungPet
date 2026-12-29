import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/format';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'glass' | 'strong' | 'light';
  padded?: boolean;
}

export function GlassCard({ variant = 'glass', padded = true, className, children, ...rest }: GlassCardProps) {
  const v = { glass: 'glass', strong: 'glass-strong', light: 'glass-light' }[variant];
  return (
    <div className={cn(v, 'rounded-3xl', padded && 'p-5 sm:p-6', className)} {...rest}>
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'glass', className }: { children: ReactNode; tone?: 'glass' | 'pink' | 'green' | 'amber' | 'red' | 'blue' | 'violet'; className?: string }) {
  const tones = {
    glass: 'bg-[#ffffffb3] text-[#54428f] border-[#e6dcff]',
    pink: 'bg-pink-50 text-pink-600 border-pink-500/30',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-500/30',
    amber: 'bg-amber-50 text-amber-700 border-amber-500/30',
    red: 'bg-rose-50 text-rose-700 border-rose-500/30',
    blue: 'bg-sky-50 text-sky-700 border-sky-500/30',
    violet: 'bg-[#efe7ff] text-[#5f27c4] border-[#d9c8ff]',
  };
  return <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold backdrop-blur', tones[tone], className)}>{children}</span>;
}

export function SectionTitle({ icon, title, action, onGlass }: { icon?: ReactNode; title: string; action?: ReactNode; onGlass?: boolean }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className={cn('flex items-center gap-2.5 text-xl font-bold sm:text-2xl', onGlass ? 'text-white' : 'text-ink-800')}>
        {icon && <span className={onGlass ? 'text-brand-300' : 'text-brand-600'}>{icon}</span>}
        {title}
      </h2>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-2xl', className)} />;
}

export function EmptyState({ emoji = '🐾', title, hint, action }: { emoji?: string; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="glass flex flex-col items-center gap-2 rounded-3xl px-6 py-14 text-center">
      <span className="text-5xl">{emoji}</span>
      <p className="text-lg font-semibold">{title}</p>
      {hint && <p className="max-w-md text-sm text-brand-100/80">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold">
      <span className="text-amber-400">★</span>
      {value.toFixed(1)}
      {count !== undefined && <span className="font-normal opacity-60">({count >= 1000 ? `${(count / 1000).toFixed(1)}k` : count})</span>}
    </span>
  );
}

/** Photo from the design (falls back to an emoji on a soft gradient when no image is set). */
export function PetArt({ emoji, image, alt = '', className, size = 'text-7xl', imgClassName }: { emoji: string; image?: string; alt?: string; className?: string; size?: string; imgClassName?: string }) {
  if (image) return <img src={image} alt={alt} loading="lazy" draggable={false} className={cn('block w-full object-cover', imgClassName, className)} />;
  return (
    <div className={cn('relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-brand-200 via-brand-100 to-pink-100', className)}>
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/60 blur-2xl" />
      <span className={cn('relative drop-shadow-[0_8px_12px_rgba(91,33,182,0.35)]', size)}>{emoji}</span>
    </div>
  );
}
