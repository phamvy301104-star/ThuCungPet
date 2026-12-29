import { Clock, Headphones, ShieldCheck, Truck, PawPrint } from 'lucide-react';
import { Reveal, RevealGroup, RevealItem } from '@/components/animations';
import { img } from '@/lib/assets';

const reasons = [
  { icon: Headphones, title: 'Đội ngũ chuyên nghiệp', hint: 'Giàu kinh nghiệm, yêu thú cưng' },
  { icon: ShieldCheck, title: 'An toàn & Tin cậy', hint: 'Quy trình chuẩn, minh bạch' },
  { icon: Truck, title: 'Giao hàng nhanh', hint: 'Toàn quốc, đóng gói cẩn thận' },
  { icon: Clock, title: 'Hỗ trợ 24/7', hint: 'Luôn sẵn sàng khi bạn cần' },
];

export function WhyChoose() {
  return (
    <Reveal>
      <div className="glass relative overflow-hidden rounded-[2rem] py-5 pl-5 pr-6 sm:pl-28">
        <img src={img('home/footer-cat.png')} alt="" aria-hidden className="absolute -bottom-1 left-1 hidden h-24 w-24 rounded-2xl object-cover sm:block" loading="lazy" />
        <div className="grid items-center gap-5 lg:grid-cols-[auto_1fr]">
          <h2 className="flex items-center gap-3 text-xl font-bold sm:text-2xl"><PawPrint className="h-7 w-7 text-brand-200" /> Tại sao chọn DichVuPet?</h2>
          <RevealGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {reasons.map((r) => (
              <RevealItem key={r.title} className="flex items-center gap-3">
                <r.icon className="h-8 w-8 shrink-0 text-brand-100" strokeWidth={1.5} />
                <div className="leading-tight">
                  <p className="text-sm font-bold">{r.title}</p>
                  <p className="text-xs text-white/75">{r.hint}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </div>
    </Reveal>
  );
}
