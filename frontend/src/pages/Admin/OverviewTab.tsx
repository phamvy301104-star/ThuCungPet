import { CalendarCheck, DollarSign, MessageSquare, Package, PawPrint, ShoppingBag, Users } from 'lucide-react';
import { adminApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { Counter } from '@/components/animations';
import { GlassCard, SectionTitle, Skeleton } from '@/components/ui';
import { ErrorNote } from '@/components/common/ErrorNote';
import { formatCompact } from '@/lib/format';

export function OverviewTab() {
  const { data, loading, error, reload } = useApi(() => adminApi.stats());
  if (error) return <ErrorNote onRetry={reload} />;
  if (loading || !data) return <Skeleton className="h-72" />;

  const cards = [
    { icon: DollarSign, label: 'Doanh thu', value: data.revenue, suffix: 'đ' },
    { icon: Package, label: 'Đơn hàng', value: data.orders },
    { icon: CalendarCheck, label: 'Lịch hẹn', value: data.bookings },
    { icon: Users, label: 'Người dùng', value: data.users },
    { icon: ShoppingBag, label: 'Sản phẩm', value: data.products },
    { icon: PawPrint, label: 'Tin bán thú cưng', value: data.pets },
    { icon: MessageSquare, label: 'Liên hệ chưa xử lý', value: data.pendingContacts },
  ];
  const max = Math.max(1, ...data.daily.map((d) => d.total));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <GlassCard key={c.label} variant="strong" className="flex items-center gap-3">
            <c.icon className="h-8 w-8 shrink-0 text-brand-200" />
            <div className="min-w-0 leading-tight"><Counter to={c.value} suffix={c.suffix} className="block truncate text-xl font-extrabold" /><p className="text-xs text-brand-100/80">{c.label}</p></div>
          </GlassCard>
        ))}
      </div>
      <GlassCard variant="strong">
        <SectionTitle onGlass title="Doanh thu 7 ngày gần nhất" />
        {data.daily.length === 0 ? <p className="py-8 text-center text-sm text-brand-100/70">Chưa có đơn hàng trong 7 ngày qua.</p> : (
          <div className="flex h-48 items-end gap-3" role="img" aria-label="Biểu đồ doanh thu 7 ngày">
            {data.daily.map((d) => (
              <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-[11px] font-semibold">{formatCompact(d.total)}</span>
                <div className="w-full rounded-t-xl bg-gradient-to-t from-brand-600 to-pink-400 transition-all" style={{ height: `${Math.max(6, (d.total / max) * 100)}%` }} />
                <span className="text-[10px] text-brand-100/70">{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
