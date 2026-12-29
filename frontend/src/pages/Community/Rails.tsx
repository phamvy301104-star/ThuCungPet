import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, Compass, Hash, Home, MapPin, PawPrint, Search, Store, UserCheck, Users } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import { formatMoney } from '@/lib/format';
import { img } from '@/lib/assets';
import { toast } from '@/store/toast';

const nav = [
  { icon: Home, label: 'Bảng tin', to: '/cong-dong' },
  { icon: Compass, label: 'Khám phá', to: '/thu-cung' },
  { icon: UserCheck, label: 'Đang theo dõi', to: '/cong-dong' },
  { icon: Users, label: 'Nhóm cộng đồng', to: '/cong-dong' },
  { icon: Store, label: 'Mua bán thú cưng', to: '/thu-cung' },
  { icon: Bookmark, label: 'Bài viết đã lưu', to: '/cong-dong' },
];
const topics = [['#ChóCảnh', '12.4k'], ['#MèoCưng', '18.7k'], ['#MuaBánThúCưng', '9.3k'], ['#ChămSócThúCưng', '6.8k'], ['#KinhNghiệmNuôi', '5.1k']];

export function CommunitySidebar() {
  return (
    <GlassCard variant="strong" className="relative space-y-4 overflow-hidden !pb-44">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/25"><PawPrint className="h-6 w-6" fill="currentColor" /></span>
        <div className="leading-tight"><p className="text-[15px] font-bold">Cộng đồng DichVuPet</p><p className="text-[10px] text-white/80">Kết nối những người yêu thú cưng</p></div>
      </div>
      <nav className="grid gap-1" aria-label="Điều hướng cộng đồng">
        {nav.map((n, i) => (
          <Link key={n.label} to={n.to} className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition ${i === 0 ? 'btn-neon' : 'hover:bg-white/15'}`}><n.icon className="h-4 w-4" />{n.label}</Link>
        ))}
      </nav>
      <div className="space-y-2.5">
        <h2 className="text-sm font-bold">Chủ đề nổi bật</h2>
        {topics.map(([t, n]) => (
          <div key={t} className="flex items-center gap-2.5 text-xs"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20"><Hash className="h-3 w-3" /></span><span className="font-semibold">{t}</span><span className="ml-auto text-[10px] text-white/70">{n} bài viết</span></div>
        ))}
      </div>
      <img src={img('community/sidebar-cat.png')} alt="" aria-hidden className="absolute bottom-0 left-0 h-48 w-36 object-cover object-top [mask-image:linear-gradient(to_top,black_70%,transparent)]" loading="lazy" />
    </GlassCard>
  );
}

const groups = [
  { src: img('community/g-corgi.jpg'), name: 'Corgi Việt Nam', members: '126.3K' },
  { src: img('community/g-cat.jpg'), name: 'Hội Mèo Anh Lông Ngắn', members: '98.7K' },
  { src: img('community/g-trade.jpg'), name: 'Mua Bán Thú Cưng TPHCM', members: '152.4K' },
];
const featured = [
  { src: img('community/l-poodle.jpg'), name: 'Poodle', price: 12000000, place: 'TPHCM' },
  { src: img('community/l-ragdoll.jpg'), name: 'Mèo Ragdoll', price: 14000000, place: 'Hà Nội' },
  { src: img('community/l-golden.jpg'), name: 'Golden', price: 15000000, place: 'Đà Nẵng' },
];

export function CommunityRail() {
  const navigate = useNavigate();
  const [joined, setJoined] = useState<string[]>([]);
  const [filter, setFilter] = useState({ species: '', area: '', price: '' });
  const sel = 'field appearance-none rounded-lg py-1.5 pl-2.5 pr-6 text-xs font-semibold';

  const search = () => {
    const p = new URLSearchParams();
    if (filter.species) p.set('loai', filter.species);
    navigate(`/thu-cung?${p.toString()}`);
  };

  return (
    <div className="space-y-4">
      <GlassCard variant="strong" className="space-y-3 !p-4">
        <h2 className="flex items-center gap-2 text-sm font-bold"><Search className="h-4 w-4" /> Tìm kiếm nâng cao</h2>
        <div className="grid grid-cols-3 gap-2">
          <label className="text-[10px] font-semibold text-white/80">Loại
            <select value={filter.species} onChange={(e) => setFilter({ ...filter, species: e.target.value })} className={sel}><option value="">Chó & Mèo</option><option value="dog">Chó</option><option value="cat">Mèo</option></select>
          </label>
          <label className="text-[10px] font-semibold text-white/80">Khu vực
            <select value={filter.area} onChange={(e) => setFilter({ ...filter, area: e.target.value })} className={sel}><option value="">Toàn quốc</option><option>Hồ Chí Minh</option><option>Hà Nội</option></select>
          </label>
          <label className="text-[10px] font-semibold text-white/80">Khoảng giá
            <select value={filter.price} onChange={(e) => setFilter({ ...filter, price: e.target.value })} className={sel}><option value="">Tất cả</option><option value="lt5">&lt; 5tr</option><option value="gt15">&gt; 15tr</option></select>
          </label>
        </div>
        <button onClick={search} className="btn-neon w-full rounded-full py-2 text-sm font-semibold">Tìm kiếm</button>
      </GlassCard>

      <GlassCard className="space-y-3 !p-4">
        <div className="flex items-center justify-between"><h2 className="text-sm font-bold">Gợi ý cho bạn</h2><button onClick={() => toast.info('Danh sách nhóm sắp ra mắt')} className="text-[11px] font-semibold text-white/80 hover:underline">Xem tất cả</button></div>
        {groups.map((g) => {
          const on = joined.includes(g.name);
          return (
            <div key={g.name} className="flex items-center gap-3">
              <img src={g.src} alt="" className="h-10 w-11 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1 leading-tight"><p className="truncate text-[13px] font-bold">{g.name}</p><p className="text-[10px] text-white/75">{g.members} thành viên</p></div>
              <button onClick={() => setJoined((j) => (on ? j.filter((x) => x !== g.name) : [...j, g.name]))} aria-pressed={on} className={`rounded-full border border-white/40 px-3 py-1 text-[11px] font-semibold transition ${on ? 'bg-[#ffffff] text-brand-700' : 'hover:bg-white/20'}`}>{on ? 'Đã tham gia' : '+ Tham gia'}</button>
            </div>
          );
        })}
      </GlassCard>

      <GlassCard className="space-y-3 !p-4">
        <div className="flex items-center justify-between"><h2 className="text-sm font-bold">Bài đăng thú cưng nổi bật</h2><Link to="/thu-cung" className="text-[11px] font-semibold text-white/80 hover:underline">Xem tất cả</Link></div>
        <div className="grid grid-cols-3 gap-2">
          {featured.map((p) => (
            <Link to="/thu-cung" key={p.name} className="glass-light overflow-hidden rounded-xl transition hover:-translate-y-0.5">
              <img src={p.src} alt={p.name} className="aspect-[1.4/1] w-full object-cover" loading="lazy" />
              <div className="p-1.5 text-[11px] leading-tight"><p className="truncate font-bold">{p.name}</p><p className="font-extrabold text-pink-600">{formatMoney(p.price)}</p><p className="flex items-center gap-0.5 text-[10px] text-slate-500"><MapPin className="h-2.5 w-2.5" />{p.place}</p></div>
            </Link>
          ))}
        </div>
      </GlassCard>

      <GlassCard variant="strong" className="relative overflow-hidden !p-4 pr-28">
        <img src={img('community/footer-pets.png')} alt="" aria-hidden className="absolute inset-y-0 right-0 h-full w-28 object-cover [mask-image:linear-gradient(to_right,transparent,black_35%)]" loading="lazy" />
        <p className="relative text-sm font-bold">Đăng bán thú cưng ngay!</p>
        <p className="relative mt-1 text-[11px] text-white/85">Tiếp cận hàng ngàn người yêu thú cưng trên toàn quốc.</p>
        <Link to="/thu-cung" className="btn-neon relative mt-3 inline-block rounded-full px-4 py-1.5 text-xs font-semibold">Đăng tin ngay →</Link>
      </GlassCard>
    </div>
  );
}
