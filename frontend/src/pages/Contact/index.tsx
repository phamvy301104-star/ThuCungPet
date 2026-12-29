import { Clock, Headphones, Mail, MapPin, Share2, User } from 'lucide-react';
import { Reveal, RevealGroup, RevealItem, TiltCard } from '@/components/animations';
import { toast } from '@/store/toast';
import { useApi } from '@/hooks/useApi';
import { settingsApi } from '@/services';
import { img, socialIcons } from '@/lib/assets';
import { ContactForm } from './ContactForm';
import { MapCard } from './MapCard';

const infoCards = [
  { icon: Headphones, title: 'Hotline hỗ trợ', main: '1900 6686', sub: '(08:00 – 22:00)' },
  { icon: Mail, title: 'Email liên hệ', main: 'support@dichvupet.vn', sub: 'Phản hồi trong 2 giờ' },
  { icon: MapPin, title: 'Địa chỉ cửa hàng', main: '123 Đinh Bộ Lĩnh, P.25, Q. Bình Thạnh, TP.HCM', sub: '' },
  { icon: Clock, title: 'Giờ hoạt động', main: 'Thứ 2 – Chủ nhật', sub: '08:00 – 21:00' },
];

export default function Contact() {
  const { data: settings } = useApi(() => settingsApi.get(), []);
  const social = settings?.social;
  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[300px_1fr]">
      <div className="relative space-y-4 lg:row-span-2">
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm"><User className="h-4 w-4 text-brand-100" /> Liên hệ với DichVuPet</span>
        <h1 className="title-ink text-3xl font-black leading-tight sm:text-4xl">Chúng tôi luôn sẵn sàng hỗ trợ bạn</h1>
        <p className="text-sm text-ink-800">Mọi thắc mắc về dịch vụ, sản phẩm, đặt lịch hoặc hợp tác, hãy liên hệ DichVuPet ngay hôm nay!</p>
        <img src={img('contact/hero.jpg')} alt="Chó golden và mèo đeo thẻ phát sáng" className="mx-auto hidden w-full max-w-[300px] rounded-[2rem] object-cover shadow-[0_20px_50px_rgba(70,40,160,0.35)] lg:block" loading="lazy" />
      </div>

      <div className="min-w-0 space-y-5">
        <RevealGroup className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
          {infoCards.map((c) => (
            <RevealItem key={c.title} className="h-full">
              <TiltCard className="h-full rounded-3xl" max={7}>
                <div className="glass-light h-full space-y-1 rounded-3xl p-4">
                  <c.icon className="h-6 w-6 text-brand-600" strokeWidth={1.6} />
                  <p className="text-xs font-semibold text-slate-600">{c.title}</p>
                  <p className="break-words text-[15px] font-extrabold leading-snug">{c.main}</p>
                  {c.sub && <p className="text-[11px] text-slate-500">{c.sub}</p>}
                </div>
              </TiltCard>
            </RevealItem>
          ))}
        </RevealGroup>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
          <Reveal direction="right"><MapCard /></Reveal>
          <Reveal direction="left"><ContactForm /></Reveal>
        </div>
      </div>

      <Reveal className="lg:col-span-2">
        <div className="glass flex flex-col items-center gap-4 rounded-[2rem] p-4 md:flex-row md:justify-between">
          <div className="flex items-center gap-4"><Share2 className="h-8 w-8 text-brand-100" /><div className="leading-tight"><p className="font-bold">Kết nối với DichVuPet</p><p className="text-xs text-white/80">Theo dõi chúng tôi trên các nền tảng để cập nhật ưu đãi, kiến thức chăm sóc thú cưng và sự kiện mới nhất!</p></div></div>
          <div className="flex gap-2.5">
            {socialIcons.map((s) => {
              const href = social?.[s.key];
              const cls = 'block h-12 w-12 overflow-hidden rounded-2xl transition hover:-translate-y-1 hover:scale-110';
              const icon = <img src={s.src} alt="" className="h-full w-full object-cover" loading="lazy" />;
              return href ? (
                <a key={s.key} href={href} target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name} className={cls}>{icon}</a>
              ) : (
                <button key={s.key} type="button" onClick={() => toast.info(`${s.name} chưa được cập nhật`)} aria-label={`${s.name} (chưa có liên kết)`} className={`${cls} opacity-60`}>{icon}</button>
              );
            })}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
