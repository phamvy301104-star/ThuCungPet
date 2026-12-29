import { Link } from 'react-router-dom';
import { RevealGroup, RevealItem } from '@/components/animations';
import { homeIcons } from '@/lib/assets';

const items = [
  { icon: homeIcons.bath, label: 'Vệ sinh & Tắm sấy', to: '/dich-vu?nhom=bath' },
  { icon: homeIcons.trim, label: 'Cắt tỉa & Grooming', to: '/dich-vu?nhom=grooming' },
  { icon: homeIcons.health, label: 'Khám sức khỏe', to: '/dich-vu?nhom=health' },
  { icon: homeIcons.spa, label: 'Spa & Thư giãn', to: '/dich-vu?nhom=spa' },
  { icon: homeIcons.buy, label: 'Mua bán thú cưng', to: '/thu-cung' },
  { icon: homeIcons.shop, label: 'Cửa hàng sản phẩm', to: '/cua-hang' },
  { icon: homeIcons.comm, label: 'Cộng đồng', to: '/cong-dong' },
  { icon: homeIcons.ai, label: 'Trợ lý AI', to: '/ai-chat' },
];

export function CategoryStrip() {
  return (
    <RevealGroup className="grid grid-cols-4 gap-2.5 lg:grid-cols-8" stagger={0.05}>
      {items.map((it, i) => (
        <RevealItem key={it.label}>
          <Link to={it.to} className={`glass group flex h-full flex-col items-center justify-center gap-1.5 rounded-2xl px-1.5 py-3 text-center text-[11px] font-semibold leading-tight transition hover:-translate-y-1 hover:bg-white/25 sm:text-xs ${i === 0 ? 'ring-1 ring-white/70' : ''}`}>
            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#b9a2ff] to-[#8b6cf6]"><img src={it.icon} alt="" className="h-9 w-9 object-contain mix-blend-lighten transition-transform group-hover:scale-125" loading="lazy" /></span>
            {it.label}
          </Link>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
