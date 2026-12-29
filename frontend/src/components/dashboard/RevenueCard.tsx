import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { dashboardApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { GlassCard, SectionTitle, Skeleton } from '@/components/ui';
import { ErrorNote } from '@/components/common/ErrorNote';
import { cn } from '@/lib/format';
import { RevenueLineChart } from './RevenueLineChart';

export function RevenueCard() {
  const [range, setRange] = useState<'6m' | '7d'>('6m');
  const { data, loading, error, reload } = useApi(() => dashboardApi.revenueChart(range), [range]);

  return (
    <GlassCard variant="strong">
      <SectionTitle
        onGlass
        icon={<BarChart3 className="h-5 w-5" />}
        title={`Doanh thu ${range === '6m' ? '6 tháng' : '7 ngày'} gần nhất`}
        action={
          <div className="flex gap-1 rounded-full bg-white/10 p-1 text-xs font-semibold">
            {(['7d', '6m'] as const).map((r) => (
              <button key={r} type="button" onClick={() => setRange(r)} className={cn('rounded-full px-3 py-1 transition', range === r ? 'bg-[#ffffff] text-brand-700 shadow-sm' : 'text-white/80 hover:text-white')}>
                {r === '6m' ? '6 tháng' : '7 ngày'}
              </button>
            ))}
          </div>
        }
      />
      {error ? <ErrorNote onRetry={reload} /> : loading || !data ? <Skeleton className="h-56" /> : <RevenueLineChart data={data.data} />}
    </GlassCard>
  );
}
