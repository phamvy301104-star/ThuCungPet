import { Link } from 'react-router-dom';
import { CalendarCheck, Clock, Gift, Leaf, Play, ShieldCheck, Sparkles, Tag, Users } from 'lucide-react';
import { Magnetic, Reveal } from '@/components/animations';
import { GlassCard, Badge, Skeleton } from '@/components/ui';
import { bookingStatusLabel, bookingStatusTone } from '@/lib/constants';
import { formatDate } from '@/lib/format';
import { img } from '@/lib/assets';
import { useAuth } from '@/store/auth';
import type { Booking } from '@/types';

const perks = [
  { icon: ShieldCheck, t: 'An toàn & Vệ sinh', h: 'Dụng cụ khử trùng 100%' },
  { icon: Leaf, t: 'Sản phẩm cao cấp', h: 'Dịu nhẹ, thân thiện da' },
  { icon: Users, t: 'Nhân viên chuyên nghiệp', h: 'Giàu kinh nghiệm, yêu thú cưng' },
  { icon: Clock, t: 'Đặt lịch linh hoạt', h: 'Nhanh chóng, dễ dàng' },
];

export function ServicesHero({ onCta }: { onCta: () => void }) {
  return (
    <div className="space-y-4">
      <div className="glass-strong relative overflow-hidden rounded-[2rem]">
        <img src={img('services/hero.jpg')} alt="Chó và mèo trong bồn tắm bọt" className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-60 [mask-image:linear-gradient(to_right,transparent,black_16%)] md:w-[62%] md:opacity-100" fetchPriority="high" />
        <div className="relative space-y-4 p-6 sm:p-9 md:max-w-[50%]">
          <span className="glass inline-flex rounded-full px-4 py-1.5 text-sm">🐾 Dịch vụ chăm sóc & vệ sinh thú cưng</span>
          <h1 className="text-4xl font-black leading-tight sm:text-5xl"><span className="neon-text">Grooming & Hygiene</span></h1>
          <p className="text-lg font-semibold">Tắm sạch – Cắt tỉa đẹp – Chăm sóc toàn diện</p>
          <p className="max-w-xs text-sm text-white/90">Dịch vụ chuyên nghiệp, an toàn và thoải mái cho chó, mèo và các thú cưng khác.</p>
          <div className="flex flex-wrap gap-3">
            <Magnetic><button onClick={onCta} className="btn-neon inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"><CalendarCheck className="h-4 w-4" /> Đặt lịch ngay</button></Magnetic>
            <Magnetic><button onClick={onCta} className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"><Play className="h-4 w-4" /> Xem quy trình</button></Magnetic>
          </div>
        </div>
      </div>
      <Reveal>
        <div className="glass grid gap-4 rounded-3xl p-4 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map((p) => (
            <div key={p.t} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20"><p.icon className="h-5 w-5 text-brand-100" /></span>
              <div className="leading-tight"><p className="text-sm font-bold">{p.t}</p><p className="text-[11px] text-white/75">{p.h}</p></div>
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  );
}

export function UpcomingBookings({ bookings, loading }: { bookings: Booking[] | null; loading: boolean }) {
  const user = useAuth((s) => s.user);
  const upcoming = (bookings ?? []).filter((b) => b.status !== 'cancelled' && b.status !== 'completed').sort((a, b) => +new Date(a.date) - +new Date(b.date)).slice(0, 3);
  return (
    <GlassCard className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold"><CalendarCheck className="h-5 w-5 text-brand-200" /> Lịch hẹn sắp tới</h2>
        {user && <Link to="/tong-quan" className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold hover:bg-white/25">Xem tất cả</Link>}
      </div>
      {!user ? <p className="text-sm text-white/85"><Link to="/dang-nhap" className="font-semibold underline">Đăng nhập</Link> để xem lịch hẹn của bạn.</p>
        : loading ? <Skeleton className="h-16" />
        : upcoming.length === 0 ? <p className="text-sm text-white/85">Chưa có lịch hẹn nào. Đặt lịch đầu tiên ngay nhé!</p>
        : upcoming.map((b) => (
          <div key={b._id} className="flex items-center gap-3 rounded-2xl bg-white/15 p-2.5">
            <img src={b.petType === 'cat' ? img('services/pet-cat.jpg') : img('services/booking-corgi.jpg')} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-bold">{b.service.name}</p>
              <p className="truncate text-[11px] text-white/75">{b.petName || 'Thú cưng'}</p>
              <p className="text-[11px] text-white/75">{formatDate(b.date).split(', ').pop()} - {b.timeSlot}</p>
            </div>
            <Badge tone={bookingStatusTone[b.status]}>{bookingStatusLabel[b.status]}</Badge>
          </div>
        ))}
    </GlassCard>
  );
}

const promos = [
  { icon: Tag, t: 'Giảm 10%', h: 'Cho lần đặt lịch đầu tiên' },
  { icon: Users, t: 'Giảm 20%', h: 'Khi đặt từ 2 dịch vụ' },
  { icon: Sparkles, t: 'Tích điểm', h: 'Đổi quà chăm sóc thú cưng' },
];

export function PromoStrip() {
  return (
    <Reveal>
      <div className="glass-strong relative grid items-center gap-4 overflow-hidden rounded-[2rem] p-4 pr-28 lg:grid-cols-[1.1fr_2fr]">
        <img src={img('services/promo-corgi.jpg')} alt="" aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-40 object-cover [mask-image:linear-gradient(to_right,transparent,black_40%)] sm:block" loading="lazy" />
        <div className="flex items-center gap-3">
          <Gift className="h-10 w-10 shrink-0 text-brand-100" strokeWidth={1.5} />
          <div className="leading-tight"><h3 className="font-bold">Ưu đãi chăm sóc thú cưng</h3><p className="text-xs text-white/80">Đặt lịch online – Nhận ngay ưu đãi hấp dẫn!</p></div>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {promos.map((p) => (
            <div key={p.t} className="flex items-center gap-2.5 rounded-2xl bg-white/15 px-3 py-2.5 leading-tight"><p.icon className="h-5 w-5 shrink-0 text-brand-100" /><div><p className="text-sm font-bold">{p.t}</p><p className="text-[11px] text-white/80">{p.h}</p></div></div>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
