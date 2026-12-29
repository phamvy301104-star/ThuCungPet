import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, Clock } from 'lucide-react';
import { servicesApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { Badge, GlassCard, LinkButton, PetArt, Skeleton } from '@/components/ui';
import { Reveal } from '@/components/animations';
import { ErrorNote } from '@/components/common/ErrorNote';
import { petTypeOptions, serviceCategories } from '@/lib/constants';
import { formatMoney } from '@/lib/format';

export default function ServiceDetail() {
  const { id } = useParams();
  const { data: service, loading, error, reload } = useApi(() => servicesApi.get(id!), [id]);

  if (error) return <ErrorNote onRetry={reload} />;
  if (loading || !service) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Skeleton className="aspect-[4/3]" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const categoryLabel = serviceCategories.find((c) => c.key === service.category)?.label;

  return (
    <div className="space-y-6">
      <Link to="/dich-vu" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-800 hover:underline"><ArrowLeft className="h-4 w-4" />Quay lại danh sách dịch vụ</Link>
      <Reveal>
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <GlassCard variant="light" padded={false} className="overflow-hidden">
            <PetArt emoji={service.icon} image={service.image} alt={service.name} className="aspect-[4/3]" size="text-9xl" />
          </GlassCard>
          <GlassCard variant="strong" className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {categoryLabel && <Badge tone="violet">{categoryLabel}</Badge>}
              <Badge tone={service.active ? 'green' : 'red'}>{service.active ? 'Đang nhận đặt lịch' : 'Tạm ngưng'}</Badge>
            </div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold sm:text-3xl"><span>{service.icon}</span>{service.name}</h1>
            <p className="text-sm leading-relaxed text-white/85">{service.description || 'Chưa có mô tả chi tiết cho dịch vụ này.'}</p>
            <div className="flex flex-wrap gap-4 text-sm">
              <p><b className="text-2xl font-black text-pink-300">{formatMoney(service.price)}</b></p>
              <p className="flex items-center gap-1.5 text-white/85"><Clock className="h-4 w-4" />{service.durationMin} phút</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-white/70">Áp dụng cho</p>
              <div className="flex flex-wrap gap-2">
                {service.petTypes.map((p) => {
                  const opt = petTypeOptions.find((o) => o.key === p);
                  return <Badge key={p} tone="glass">{opt?.emoji} {opt?.label ?? p}</Badge>;
                })}
              </div>
            </div>
            <LinkButton to={`/dich-vu?dich-vu=${service._id}`} icon={<CalendarCheck className="h-4 w-4" />} className="mt-2 w-full sm:w-auto">
              Đặt lịch ngay
            </LinkButton>
          </GlassCard>
        </div>
      </Reveal>
    </div>
  );
}
