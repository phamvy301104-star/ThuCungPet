import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, PawPrint } from 'lucide-react';
import { dashboardApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { GlassCard, SectionTitle, Skeleton } from '@/components/ui';
import { Counter } from '@/components/animations';
import { ErrorNote } from '@/components/common/ErrorNote';
import { cn } from '@/lib/format';

export function PetsSummaryCard({ title = 'Thú cưng đang quản lý', viewAllTo }: { title?: string; viewAllTo?: string }) {
  const { data, loading, error, reload } = useApi(() => dashboardApi.petsSummary());
  const shown = data?.recent.length ?? 0;
  const extra = Math.max(0, (data?.total ?? 0) - shown);

  return (
    <GlassCard variant="strong">
      <SectionTitle onGlass icon={<PawPrint className="h-5 w-5" />} title={title} action={viewAllTo && <Link to={viewAllTo} className="text-xs font-semibold text-brand-200 hover:underline">Xem tất cả →</Link>} />
      {error ? <ErrorNote onRetry={reload} /> : loading || !data ? <Skeleton className="h-28" /> : (
        <>
          <Counter to={data.total} className="block text-3xl font-extrabold" />
          {data.growth !== 0 && (
            <span className={cn('inline-flex items-center gap-1 text-xs font-semibold', data.growth >= 0 ? 'text-emerald-300' : 'text-rose-300')}>
              {data.growth >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}{Math.abs(data.growth)}% so với tháng trước
            </span>
          )}
          <div className="mt-4 flex items-center">
            {data.recent.map((p, i) => (
              <span key={p._id} className="-ml-3 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-300 to-pink-300 text-lg               ring-2 ring-white first:ml-0" style={{ zIndex: 10 - i }}>
                {p.image ? <img src={p.image} alt={p.name} className="h-full w-full object-cover" /> : p.emoji}
              </span>
            ))}
                          {extra > 0 && <span className="-ml-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#efe7ff] text-xs font-bold text-brand-700 ring-2 ring-white">+{extra}</span>}
          </div>
        </>
      )}
    </GlassCard>
  );
}
