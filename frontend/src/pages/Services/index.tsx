import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PawPrint } from 'lucide-react';
import { servicesApi, bookingsApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { Chip, SectionTitle, Skeleton } from '@/components/ui';
import { RevealGroup, RevealItem } from '@/components/animations';
import { ServiceCard } from '@/components/common/ServiceCard';
import { ErrorNote } from '@/components/common/ErrorNote';
import { BookingPanel } from './BookingPanel';
import { PromoStrip, ServicesHero, UpcomingBookings } from './Parts';
import type { Service } from '@/types';

const petChips = [
  { key: 'all', label: 'Tất cả', icon: '🐾' },
  { key: 'dog', label: 'Chó', icon: '🐶' },
  { key: 'cat', label: 'Mèo', icon: '🐱' },
  { key: 'other', label: 'Thú cưng khác', icon: '🐰' },
];

export default function Services() {
  const [params, setParams] = useSearchParams();
  const group = params.get('nhom');
  const pet = params.get('pet') ?? 'all';
  const [selectedId, setSelectedId] = useState(params.get('dich-vu') ?? '');
  const user = useAuth((s) => s.user);
  const services = useApi(() => servicesApi.list());
  const bookings = useApi(() => (user ? bookingsApi.mine() : Promise.resolve([])), [user?.id]);

  const onSelect = useCallback((id: string) => setSelectedId(id), []);
  const scrollToPanel = () => document.getElementById('dat-lich')?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  useEffect(() => {
    if (params.get('dich-vu')) scrollToPanel();
  }, [params]);

  const visible = (services.data ?? []).filter((s) => (!group || s.category === group) && (pet === 'all' || s.petTypes.includes(pet as never)));
  const setPet = (key: string) => {
    const next = new URLSearchParams(params);
    if (key === 'all') next.delete('pet'); else next.set('pet', key);
    setParams(next);
  };

  const book = (s: Service) => {
    setSelectedId(s._id);
    scrollToPanel();
  };

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-6">
        <ServicesHero onCta={scrollToPanel} />
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionTitle icon={<PawPrint />} title="Các dịch vụ chăm sóc thú cưng" />
            <div className="-mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Lọc theo thú cưng">
              {petChips.map((c) => (
                <Chip key={c.key} active={pet === c.key} onClick={() => setPet(c.key)} className="px-3 py-1.5 text-xs"><span>{c.icon}</span>{c.label}</Chip>
              ))}
            </div>
          </div>
          {services.error ? (
            <ErrorNote onRetry={services.reload} />
          ) : (
            <RevealGroup key={`${group}-${pet}`} className="grid grid-cols-2 gap-3.5 xl:grid-cols-4" stagger={0.06}>
              {services.loading
                ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-56" />)
                : visible.map((s) => <RevealItem key={s._id} className="h-full"><ServiceCard service={s} onBook={book} /></RevealItem>)}
            </RevealGroup>
          )}
        </section>
        <PromoStrip />
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        <BookingPanel services={services.data ?? []} selectedId={selectedId} onSelect={onSelect} onBooked={bookings.reload} />
        <UpcomingBookings bookings={bookings.data} loading={bookings.loading} />
      </aside>
    </div>
  );
}
