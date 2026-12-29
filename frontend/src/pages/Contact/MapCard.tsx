import { BadgeCheck, ExternalLink, MapPin } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import { img } from '@/lib/assets';

export function MapCard() {
  return (
    <GlassCard variant="light" className="space-y-3">
      <h2 className="flex items-center gap-2 text-base font-bold"><MapPin className="h-5 w-5 text-brand-600" /> Vị trí cửa hàng</h2>
      <img src={img('contact/map.jpg')} alt="Bản đồ vị trí cửa hàng DichVuPet" className="aspect-[2.3/1] w-full rounded-2xl object-cover" loading="lazy" />
      <div className="flex items-center gap-3 rounded-2xl bg-brand-50 p-2.5">
        <img src={img('contact/store.jpg')} alt="Cửa hàng DichVuPet" className="h-16 w-24 shrink-0 rounded-xl object-cover" loading="lazy" />
        <div className="text-sm leading-tight">
          <p className="flex items-center gap-1 font-bold">DichVuPet – Cửa hàng chính <BadgeCheck className="h-4 w-4 fill-brand-600 text-white" /></p>
          <p className="mt-0.5 text-xs text-slate-500">123 Đinh Bộ Lĩnh, P.25, Q. Bình Thạnh, TP. Hồ Chí Minh</p>
        </div>
      </div>
      <a href="https://www.google.com/maps/search/?api=1&query=123+Dinh+Bo+Linh+Binh+Thanh+TP+HCM" target="_blank" rel="noreferrer" className="btn-neon flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold">Chỉ đường trên Google Maps <ExternalLink className="h-3.5 w-3.5" /></a>
    </GlassCard>
  );
}
