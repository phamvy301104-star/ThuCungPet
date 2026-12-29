import { useState } from 'react';
import { CalendarCheck, Heart, Package, Star, X } from 'lucide-react';
import { bookingsApi, dashboardApi, ordersApi, petsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { Badge, Button, Chip, EmptyState, GlassCard, PetArt, Skeleton } from '@/components/ui';
import { Counter, Reveal, RevealGroup, RevealItem } from '@/components/animations';
import { TodayScheduleCard } from '@/components/dashboard';
import { bookingStatusLabel, bookingStatusTone, orderStatusLabel, orderStatusTone, paymentLabel } from '@/lib/constants';
import { formatDate, formatMoney } from '@/lib/format';
import type { CustomerDashboardOverview } from '@/types';

type Tab = 'bookings' | 'orders' | 'favorites';

export default function CustomerHome() {
  const user = useAuth((s) => s.user)!;
  const [tab, setTab] = useState<Tab>('bookings');
  const overview = useApi(() => dashboardApi.overview() as Promise<CustomerDashboardOverview>);
  const bookings = useApi(() => bookingsApi.mine());
  const orders = useApi(() => ordersApi.mine());
  const favs = useApi(() => petsApi.favorites());

  const cancel = async (id: string) => {
    try {
      await bookingsApi.cancel(id);
      toast.success('Đã hủy lịch hẹn');
      bookings.reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const stats = [
    { icon: Star, label: 'Điểm tích lũy', value: overview.data?.points ?? user.points },
    { icon: CalendarCheck, label: 'Lịch hẹn', value: overview.data?.bookings ?? bookings.data?.length ?? 0 },
    { icon: Package, label: 'Đơn hàng', value: overview.data?.orders ?? orders.data?.length ?? 0 },
    { icon: Heart, label: 'Yêu thích', value: overview.data?.favorites ?? favs.data?.length ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <Reveal><h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Xin chào, {user.name} 👋</h1></Reveal>
      <RevealGroup className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <RevealItem key={s.label}><GlassCard variant="strong" className="flex items-center gap-3"><s.icon className="h-8 w-8 text-brand-200" /><div className="leading-tight"><Counter to={s.value} className="text-2xl font-extrabold" /><p className="text-xs text-brand-100/80">{s.label}</p></div></GlassCard></RevealItem>
        ))}
      </RevealGroup>

      <TodayScheduleCard title="Lịch dịch vụ của tôi hôm nay" viewAllTo="/dich-vu" />

      <div className="flex gap-2">
        <Chip active={tab === 'bookings'} onClick={() => setTab('bookings')}>Lịch hẹn</Chip>
        <Chip active={tab === 'orders'} onClick={() => setTab('orders')}>Đơn hàng</Chip>
        <Chip active={tab === 'favorites'} onClick={() => setTab('favorites')}>Thú cưng yêu thích</Chip>
      </div>

      {tab === 'bookings' && (bookings.loading ? <Skeleton className="h-40" /> : !bookings.data?.length ? <EmptyState title="Chưa có lịch hẹn" hint="Đặt lịch chăm sóc đầu tiên để nhận ưu đãi." /> : (
        <div className="grid gap-3">
          {bookings.data.map((b) => (
            <GlassCard key={b._id} className="flex flex-wrap items-center gap-4">
              <span className="text-4xl">{b.service.icon}</span>
              <div className="min-w-0 flex-1 leading-tight"><p className="font-bold">{b.service.name}{b.petName && ` – ${b.petName}`}</p><p className="text-sm text-brand-100/80">{formatDate(b.date)} · {b.timeSlot}</p></div>
              <Badge tone={bookingStatusTone[b.status]}>{bookingStatusLabel[b.status]}</Badge>
              {(b.status === 'pending' || b.status === 'confirmed') && <Button size="sm" variant="glass" icon={<X className="h-4 w-4" />} onClick={() => cancel(b._id)}>Hủy</Button>}
            </GlassCard>
          ))}
        </div>
      ))}

      {tab === 'orders' && (orders.loading ? <Skeleton className="h-40" /> : !orders.data?.length ? <EmptyState emoji="📦" title="Chưa có đơn hàng" hint="Mua sắm sản phẩm cho bé cưng ngay nào!" /> : (
        <div className="grid gap-3">
          {orders.data.map((o) => (
            <GlassCard key={o._id} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">Đơn #{o._id.slice(-8).toUpperCase()} <span className="text-xs font-normal text-brand-100/70">· {formatDate(o.createdAt)}</span></p><Badge tone={orderStatusTone[o.status]}>{orderStatusLabel[o.status]}</Badge></div>
              <p className="text-sm text-brand-100/85">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</p>
              <div className="flex justify-between text-sm"><span className="text-brand-100/70">{paymentLabel[o.paymentMethod]} · {o.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}</span><b className="text-pink-300">{formatMoney(o.total)}</b></div>
            </GlassCard>
          ))}
        </div>
      ))}

      {tab === 'favorites' && (favs.loading ? <Skeleton className="h-40" /> : !favs.data?.length ? <EmptyState emoji="💜" title="Chưa có thú cưng yêu thích" /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {favs.data.map((p) => (
            <div key={p._id} className="glass-light overflow-hidden rounded-3xl"><PetArt emoji={p.emoji} image={p.image} className="h-28" size="text-6xl" /><div className="p-3 text-sm"><p className="font-bold">{p.name}</p><p className="font-bold text-pink-600">{formatMoney(p.price)}</p></div></div>
          ))}
        </div>
      ))}
    </div>
  );
}
