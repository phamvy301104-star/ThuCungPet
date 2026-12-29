import { Link } from 'react-router-dom';
import { CalendarCheck } from 'lucide-react';
import { dashboardApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { Badge, EmptyState, GlassCard, SectionTitle, Skeleton } from '@/components/ui';
import { ErrorNote } from '@/components/common/ErrorNote';
import { bookingStatusLabel, bookingStatusTone } from '@/lib/constants';

export function TodayScheduleCard({ title = 'Lịch dịch vụ hôm nay', viewAllTo }: { title?: string; viewAllTo?: string }) {
  const { data, loading, error, reload } = useApi(() => dashboardApi.todaySchedule());
  return (
    <GlassCard variant="strong">
      <SectionTitle onGlass icon={<CalendarCheck className="h-5 w-5" />} title={title} action={viewAllTo && <Link to={viewAllTo} className="text-xs font-semibold text-brand-200 hover:underline">Xem lịch →</Link>} />
      {error ? <ErrorNote onRetry={reload} /> : loading ? <Skeleton className="h-56" /> : !data?.length ? (
        <EmptyState emoji="📅" title="Không có lịch hẹn hôm nay" />
      ) : (
        <ul className="space-y-3">
          {data.map((b) => (
            <li key={b._id} className="flex items-center gap-3 rounded-2xl bg-white/10 p-3">
              <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-xl bg-white/15 text-center text-xs font-bold">{b.timeSlot}</span>
              <span className="text-2xl">{b.service.icon}</span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate font-semibold">{b.service.name}{b.petName && ` · ${b.petName}`}</p>
                <p className="truncate text-xs text-brand-100/75">{b.user?.name}</p>
              </div>
              <Badge tone={bookingStatusTone[b.status]}>{bookingStatusLabel[b.status]}</Badge>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
