import { Reveal } from '@/components/animations';
import { RevenueCard, ServiceDistributionCard } from '@/components/dashboard';

export default function DashboardRevenue() {
  return (
    <div className="space-y-6">
      <Reveal><h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Thống kê tài chính</h1></Reveal>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <RevenueCard />
        <ServiceDistributionCard />
      </div>
    </div>
  );
}
