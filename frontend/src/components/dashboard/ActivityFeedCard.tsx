import { Activity, CalendarCheck, MessageSquare, Package } from 'lucide-react';
import { dashboardApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { EmptyState, GlassCard, SectionTitle, Skeleton } from '@/components/ui';
import { ErrorNote } from '@/components/common/ErrorNote';
import { timeAgo } from '@/lib/format';

const icons = { order: Package, booking: CalendarCheck, contact: MessageSquare } as const;

export function ActivityFeedCard() {
  const { data, loading, error, reload } = useApi(() => dashboardApi.activity());
  return (
    <GlassCard variant="strong">
      <SectionTitle onGlass icon={<Activity className="h-5 w-5" />} title="Hoạt động hệ thống" />
      {error ? <ErrorNote onRetry={reload} /> : loading ? <Skeleton className="h-56" /> : !data?.length ? (
        <EmptyState emoji="🕊️" title="Chưa có hoạt động nào" />
      ) : (
        <ul className="space-y-3">
          {data.map((a, i) => {
            const Icon = icons[a.type];
            return (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15"><Icon className="h-4 w-4 text-brand-200" /></span>
                <div className="min-w-0 flex-1 leading-snug"><p className="truncate">{a.message}</p><p className="text-xs text-brand-100/60">{timeAgo(a.createdAt)}</p></div>
              </li>
            );
          })}
        </ul>
      )}
    </GlassCard>
  );
}
