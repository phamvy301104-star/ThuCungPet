import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from '@/components/common/Logo';

const cols = [
  { title: 'Dịch vụ', items: [['Tắm & Vệ sinh', '/dich-vu'], ['Cắt tỉa & Grooming', '/dich-vu'], ['Khám sức khỏe', '/dich-vu'], ['Spa & Thư giãn', '/dich-vu']] },
  { title: 'Khám phá', items: [['Mua bán thú cưng', '/thu-cung'], ['Cửa hàng sản phẩm', '/cua-hang'], ['Cộng đồng', '/cong-dong'], ['Nhận diện thú cưng', '/nhan-dien']] },
  { title: 'Hỗ trợ', items: [['Trợ lý AI', '/ai-chat'], ['Liên hệ', '/lien-he'], ['Giỏ hàng', '/gio-hang'], ['Tài khoản', '/ho-so']] },
];

export function Footer() {
  return (
    <footer className="mx-3 mb-3 mt-16 sm:mx-5">
      <div className="glass mx-auto max-w-7xl rounded-[2rem] px-6 py-10 sm:px-10">
        <div className="grid gap-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="space-y-4">
            <Logo />
            <p className="max-w-xs text-sm text-brand-100/80">Nền tảng chăm sóc thú cưng toàn diện: dịch vụ, mua bán, cộng đồng và trợ lý AI trong một hệ sinh thái duy nhất.</p>
            <ul className="space-y-1.5 text-sm text-brand-100/90">
              <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-brand-300" /> 1900 6686</li>
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-brand-300" /> support@dichvupet.vn</li>
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-300" /> 123 Đinh Bộ Lĩnh, Bình Thạnh, TP.HCM</li>
            </ul>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-brand-200">{c.title}</h3>
              <ul className="space-y-2 text-sm">
                {c.items.map(([label, to]) => (
                  <li key={label}><Link to={to} className="text-brand-100/80 transition hover:text-white">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-8 border-t border-white/15 pt-5 text-center text-xs text-brand-100/60">© {new Date().getFullYear()} DichVuPet. Chăm sóc thú cưng bằng cả trái tim 💜</p>
      </div>
    </footer>
  );
}
