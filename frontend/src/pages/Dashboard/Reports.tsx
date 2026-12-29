import { MessageSquare, PackageX } from 'lucide-react';
import { dashboardApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { Reveal } from '@/components/animations';
import { Badge, GlassCard, SectionTitle, Skeleton } from '@/components/ui';
import { ErrorNote } from '@/components/common/ErrorNote';
import { bookingStatusLabel, bookingStatusTone, orderStatusLabel, orderStatusTone } from '@/lib/constants';
import type { BookingStatus, OrderStatus } from '@/types';

export default function DashboardReports() {
  const { data, loading, error, reload } = useApi(() => dashboardApi.reports());

  return (
    <div className="space-y-6">
      <Reveal><h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Báo cáo hệ thống</h1></Reveal>
      {error ? <ErrorNote onRetry={reload} /> : loading || !data ? <Skeleton className="h-72" /> : (
        <div className="grid gap-6 lg:grid-cols-2">
          <GlassCard variant="strong">
            <SectionTitle onGlass title="Trạng thái đơn hàng" />
            <ul className="space-y-2.5">
              {Object.entries(data.orderStatus).map(([k, v]) => (
                <li key={k} className="flex items-center justify-between text-sm">
                  <Badge tone={orderStatusTone[k as OrderStatus]}>{orderStatusLabel[k as OrderStatus]}</Badge><b>{v}</b>
                </li>
              ))}
            </ul>
          </GlassCard>
          <GlassCard variant="strong">
            <SectionTitle onGlass title="Trạng thái lịch dịch vụ" />
            <ul className="space-y-2.5">
              {Object.entries(data.bookingStatus).map(([k, v]) => (
                <li key={k} className="flex items-center justify-between text-sm">
                  <Badge tone={bookingStatusTone[k as BookingStatus]}>{bookingStatusLabel[k as BookingStatus]}</Badge><b>{v}</b>
                </li>
              ))}
            </ul>
          </GlassCard>
          <GlassCard variant="strong" className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15"><MessageSquare className="h-6 w-6 text-brand-200" /></span>
            <div><p className="text-2xl font-extrabold">{data.pendingContacts}</p><p className="text-xs text-brand-100/80">Liên hệ chưa xử lý</p></div>
          </GlassCard>
          <GlassCard variant="strong" className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15"><PackageX className="h-6 w-6 text-brand-200" /></span>
            <div><p className="text-2xl font-extrabold">{data.lowStockCount}</p><p className="text-xs text-brand-100/80">Sản phẩm sắp hết hàng</p></div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
