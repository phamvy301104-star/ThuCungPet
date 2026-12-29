import { BarChart3, CalendarCheck, ShoppingBag, Users } from 'lucide-react';
import { dashboardApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { GlassCard, Skeleton } from '@/components/ui';
import { Reveal, RevealGroup, RevealItem } from '@/components/animations';
import { ErrorNote } from '@/components/common/ErrorNote';
import { img } from '@/lib/assets';
import {
  ActivityFeedCard, AiInsightsCard, PetsSummaryCard, ProductStatsCard, RecentOrdersCard,
  RevenueCard, ServiceDistributionCard, StatCard, TodayScheduleCard,
} from '@/components/dashboard';
import type { AdminDashboardOverview } from '@/types';

export default function AdminHome() {
  const user = useAuth((s) => s.user)!;
  const { data, loading, error, reload } = useApi(() => dashboardApi.overview() as Promise<AdminDashboardOverview>);

  return (
    <div className="space-y-6">
      <Reveal>
        <GlassCard variant="strong" className="relative overflow-hidden">
          <img
            src={img('home/hero.jpg')}
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-full opacity-50 [mask-image:linear-gradient(to_right,transparent,black_38%)] md:w-[55%] md:opacity-90"
          />
          <div className="relative z-10 max-w-lg space-y-1.5 p-6 sm:p-8">
            <h1 className="text-2xl font-extrabold sm:text-3xl">Xin chào, {user.name}! 👋</h1>
            <p className="text-sm text-white/85">Chào mừng bạn trở lại với PetCare Dashboard</p>
          </div>
        </GlassCard>
      </Reveal>

      {error ? <ErrorNote onRetry={reload} /> : loading || !data ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : (
        <RevealGroup className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <RevealItem><StatCard icon={ShoppingBag} label="Tổng đơn hàng" value={data.orders.total} growth={data.orders.growth} to="/tong-quan/don-hang" /></RevealItem>
          <RevealItem><StatCard icon={CalendarCheck} label="Lịch dịch vụ" value={data.bookings.total} growth={data.bookings.growth} to="/tong-quan/lich-dich-vu" /></RevealItem>
          <RevealItem><StatCard icon={Users} label="Khách hàng" value={data.customers.total} growth={data.customers.growth} to="/tong-quan/khach-hang" /></RevealItem>
          <RevealItem><StatCard icon={BarChart3} label="Doanh thu" value={data.revenue.total} suffix="đ" growth={data.revenue.growth} to="/tong-quan/doanh-thu" compact /></RevealItem>
        </RevealGroup>
      )}

      <div className="grid gap-6 lg:grid-cols-[2fr_1.1fr_1fr]">
        <RevenueCard />
        <ServiceDistributionCard />
        <PetsSummaryCard viewAllTo="/tong-quan/thu-cung" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr_1fr]">
        <RecentOrdersCard viewAllTo="/tong-quan/don-hang" />
        <TodayScheduleCard title={`Lịch dịch vụ hôm nay${data ? ` (${data.todayBookings})` : ''}`} viewAllTo="/tong-quan/lich-dich-vu" />
        <AiInsightsCard />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ProductStatsCard viewAllTo="/tong-quan/san-pham" />
        <ActivityFeedCard />
      </div>
    </div>
  );
}
