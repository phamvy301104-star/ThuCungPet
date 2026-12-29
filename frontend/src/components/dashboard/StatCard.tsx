import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import { Counter } from '@/components/animations';
import { cn, formatCompact } from '@/lib/format';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  suffix?: string;
  growth?: number;
  to?: string;
  /** Render as a compact, static figure (e.g. "21,5tr") instead of an animated full-precision counter — useful for large currency values. */
  compact?: boolean;
}

export function StatCard({ icon: Icon, label, value, suffix, growth, to, compact }: StatCardProps) {
  const body = (
    <GlassCard variant="strong" className="flex h-full items-center gap-3 p-4 transition-transform group-hover:-translate-y-0.5 sm:gap-4 sm:p-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#efe7ff] sm:h-12 sm:w-12"><Icon className="h-5 w-5 text-brand-300 sm:h-6 sm:w-6" /></span>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="text-xs font-medium leading-snug text-brand-100/80">{label}</p>
        {compact ? (
          <p className="block truncate text-lg font-extrabold sm:text-xl lg:text-2xl" title={`${value.toLocaleString('vi-VN')}${suffix ?? ''}`}>{formatCompact(value)}{suffix ? ` ${suffix}` : ''}</p>
        ) : (
          <Counter to={value} suffix={suffix} className="block truncate text-lg font-extrabold sm:text-xl lg:text-2xl" />
        )}
        {growth !== undefined && (
          <span className={cn('flex flex-wrap items-center gap-x-1 text-xs font-semibold', growth >= 0 ? 'text-emerald-600' : 'text-rose-500')}>
            {growth >= 0 ? <ArrowUpRight className="h-3 w-3 shrink-0" /> : <ArrowDownRight className="h-3 w-3 shrink-0" />}
            {Math.abs(growth)}%
            <span className="font-normal text-brand-100/80">so với tháng trước</span>
          </span>
        )}
      </div>
    </GlassCard>
  );
  return to ? <Link to={to} className="group block h-full">{body}</Link> : body;
}
