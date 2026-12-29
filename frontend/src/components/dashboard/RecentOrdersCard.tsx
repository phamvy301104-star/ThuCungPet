import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { dashboardApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { Badge, EmptyState, GlassCard, SectionTitle, Skeleton } from '@/components/ui';
import { ErrorNote } from '@/components/common/ErrorNote';
import { orderStatusLabel, orderStatusTone } from '@/lib/constants';
import { formatMoney } from '@/lib/format';
import { img } from '@/lib/assets';

export function RecentOrdersCard({ title = 'Đơn hàng gần đây', viewAllTo, limit = 6 }: { title?: string; viewAllTo?: string; limit?: number }) {
  const { data, loading, error, reload } = useApi(() => dashboardApi.recentOrders(limit));
  return (
    <GlassCard variant="strong" padded={false} className="overflow-hidden">
      <div className="p-5 pb-0 sm:p-6 sm:pb-0">
        <SectionTitle onGlass icon={<Package className="h-5 w-5" />} title={title} action={viewAllTo && <Link to={viewAllTo} className="text-xs font-semibold text-brand-200 hover:underline">Xem tất cả →</Link>} />
      </div>
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        {error ? <ErrorNote onRetry={reload} /> : loading ? <Skeleton className="h-56" /> : !data?.length ? (
          <EmptyState emoji="📦" title="Chưa có đơn hàng" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/15 text-xs uppercase tracking-wide text-brand-200">
                  <th scope="col" className="py-2 pr-3 font-semibold">#</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Khách hàng</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Sản phẩm</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Tổng tiền</th>
                  <th scope="col" className="py-2 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {data.map((o) => (
                  <tr key={o._id} className="border-b border-white/10 last:border-0">
                    <td className="py-2.5 pr-3 font-mono text-xs">#{o._id.slice(-6).toUpperCase()}</td>
                    <td className="py-2.5 pr-3">
                      <span className="flex items-center gap-2">
                        <img src={o.user?.avatar || img('community/av-composer.jpg')} alt="" className="h-7 w-7 rounded-full object-cover" />
                        <span className="truncate">{o.user?.name ?? '—'}</span>
                      </span>
                    </td>
                    <td className="max-w-56 truncate py-2.5 pr-3 text-xs">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</td>
                    <td className="py-2.5 pr-3 font-bold">{formatMoney(o.total)}</td>
                    <td className="py-2.5"><Badge tone={orderStatusTone[o.status]}>{orderStatusLabel[o.status]}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </GlassCard>
  );
}
