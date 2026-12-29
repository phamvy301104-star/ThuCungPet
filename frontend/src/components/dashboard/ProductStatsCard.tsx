import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { dashboardApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { GlassCard, SectionTitle, Skeleton } from '@/components/ui';
import { ErrorNote } from '@/components/common/ErrorNote';
import { productCategories } from '@/lib/constants';
import { DonutChart } from './DonutChart';

const labelFor = (key: string) => productCategories.find((c) => c.key === key)?.label ?? key;

export function ProductStatsCard({ viewAllTo }: { viewAllTo?: string }) {
  const { data, loading, error, reload } = useApi(() => dashboardApi.productStats());
  return (
    <GlassCard variant="strong">
      <SectionTitle onGlass icon={<Package className="h-5 w-5" />} title="Thống kê sản phẩm" action={viewAllTo && <Link to={viewAllTo} className="text-xs font-semibold text-brand-200 hover:underline">Quản lý →</Link>} />
      {error ? <ErrorNote onRetry={reload} /> : loading || !data ? <Skeleton className="h-40" /> : (
        <div className="space-y-4">
          <DonutChart items={data.categories} total={data.total} totalLabel="Sản phẩm" labelFor={labelFor} />
          {data.lowStock.length > 0 && (
            <div className="rounded-2xl bg-amber-400/15 p-3 text-xs text-amber-100">
              <p className="mb-1.5 font-bold">⚠️ Sắp hết hàng</p>
              <ul className="space-y-1">
                {data.lowStock.map((p) => <li key={p._id} className="flex justify-between gap-2"><span className="truncate">{p.emoji} {p.name}</span><b className="shrink-0">{p.stock} còn lại</b></li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}
