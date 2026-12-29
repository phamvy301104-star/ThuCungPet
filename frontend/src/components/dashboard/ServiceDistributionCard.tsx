import { PieChart } from 'lucide-react';
import { dashboardApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { GlassCard, SectionTitle, Skeleton } from '@/components/ui';
import { ErrorNote } from '@/components/common/ErrorNote';
import { serviceCategories } from '@/lib/constants';
import { DonutChart } from './DonutChart';

const labelFor = (key: string) => serviceCategories.find((c) => c.key === key)?.label ?? key;

export function ServiceDistributionCard() {
  const { data, loading, error, reload } = useApi(() => dashboardApi.serviceDistribution());
  return (
    <GlassCard variant="strong">
      <SectionTitle onGlass icon={<PieChart className="h-5 w-5" />} title="Tỷ lệ dịch vụ" />
      {error ? <ErrorNote onRetry={reload} /> : loading || !data ? <Skeleton className="h-40" /> : (
        <DonutChart items={data.items} total={data.total} totalLabel="Lịch dịch vụ" labelFor={labelFor} />
      )}
    </GlassCard>
  );
}
