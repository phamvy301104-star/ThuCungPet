import { Counter, Reveal } from '@/components/animations';
import { Star, ShoppingBag, PawPrint, Users } from 'lucide-react';

const stats = [
  { icon: Users, to: 10000, suffix: '+', label: 'Khách hàng' },
  { icon: PawPrint, to: 5000, suffix: '+', label: 'Thú cưng được chăm sóc' },
  { icon: ShoppingBag, to: 1200, suffix: '+', label: 'Sản phẩm' },
  { icon: Star, to: 4.9, decimals: 1, suffix: '★', label: 'Đánh giá từ người dùng' },
];

export function StatsBar() {
  return (
    <Reveal>
      <div className="glass-strong grid grid-cols-2 gap-4 rounded-[1.6rem] px-5 py-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-3">
            <s.icon className="h-9 w-9 shrink-0 text-brand-100" strokeWidth={1.5} />
            <div className="leading-tight">
              <Counter to={s.to} decimals={s.decimals} suffix={s.suffix} className="text-xl font-extrabold sm:text-2xl" />
              <p className="text-xs text-white/80">{s.label}</p>
            </div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
