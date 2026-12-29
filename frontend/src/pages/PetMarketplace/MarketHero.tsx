import { BadgeCheck, Heart, PawPrint, Plus, ShieldCheck, Users, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import { GlassCard } from '@/components/ui';
import { img } from '@/lib/assets';

export function MarketHero({ total, likes, onPost }: { total: number; likes: number; onPost: () => void }) {
  const stats = [
    { icon: Users, v: `${total.toLocaleString('vi-VN')}+`, l: 'Đang rao bán' },
    { icon: Heart, v: `${likes.toLocaleString('vi-VN')}+`, l: 'Lượt yêu thích' },
    { icon: ShieldCheck, v: '100%', l: 'Kiểm duyệt tin' },
    { icon: Zap, v: 'An toàn', l: 'Giao dịch bảo vệ' },
  ];
  return (
    <div className="glass-strong relative overflow-hidden rounded-[2rem]">
      <img src={img('pets/hero.jpg')} alt="Chú chó golden và chú mèo" className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-60 [mask-image:linear-gradient(to_right,transparent,black_18%)] md:w-[40%] md:opacity-100" fetchPriority="high" />
      <div className="relative grid gap-3 p-5 sm:p-6 md:max-w-[68%]">
        <p className="text-xs text-white/80"><Link to="/" className="hover:underline">⌂</Link> / Thú cưng</p>
        <div className="flex items-center gap-4">
          <span className="glass-strong flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl"><PawPrint className="h-9 w-9" fill="currentColor" /></span>
          <div className="space-y-1">
            <h1 className="text-3xl font-black sm:text-4xl"><span className="neon-text">Sàn mua bán thú cưng</span></h1>
            <p className="text-sm text-white/90">Mua bán, nhận nuôi và tìm kiếm thú cưng uy tín, an toàn cùng DichVuPet.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="glass flex items-center gap-2 rounded-xl px-2.5 py-2">
              <s.icon className="h-5 w-5 shrink-0 text-brand-100" />
              <div className="leading-tight"><p className="text-sm font-bold">{s.v}</p><p className="text-[10px] text-white/75">{s.l}</p></div>
            </div>
          ))}
        </div>
      </div>
      <div className="relative px-5 pb-5 md:absolute md:bottom-5 md:right-5 md:p-0"><Button size="lg" icon={<Plus className="h-5 w-5" />} onClick={onPost}>Đăng bán thú cưng</Button></div>
    </div>
  );
}

export function NewbieCard() {
  return (
    <GlassCard className="relative overflow-hidden pr-20">
      <p className="font-bold">Con sen mới?</p>
      <p className="mt-1 text-xs text-white/85">Khám phá cẩm nang nuôi thú cưng từ A–Z</p>
      <Link to="/cong-dong" className="btn-neon mt-3 inline-block rounded-full px-4 py-1.5 text-xs font-semibold">Xem ngay →</Link>
      <img src={img('pets/mascot.png')} alt="" aria-hidden className="absolute -bottom-1 right-0 h-24 w-20 object-cover object-top [mask-image:linear-gradient(to_left,black_60%,transparent)]" loading="lazy" />
    </GlassCard>
  );
}
