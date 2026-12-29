import { useEffect, useState } from 'react';
import { Bone, HeartPulse, House, PawPrint, SprayCan, Shirt, UtensilsCrossed } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import { cn, formatMoney } from '@/lib/format';

const categories = [
  { key: 'food', label: 'Thức ăn & Dinh dưỡng', icon: UtensilsCrossed },
  { key: 'toys', label: 'Đồ chơi', icon: Bone },
  { key: 'bed', label: 'Chuồng & Giường', icon: House },
  { key: 'grooming', label: 'Vệ sinh & Chăm sóc', icon: SprayCan },
  { key: 'accessories', label: 'Phụ kiện & Thời trang', icon: Shirt },
  { key: 'health', label: 'Sức khỏe & Dược phẩm', icon: HeartPulse },
];

interface Props {
  category: string;
  onCategory: (c: string) => void;
  counts: Record<string, number>;
  total: number;
  brands: { name: string; count: number }[];
  selectedBrands: string[];
  onBrands: (b: string[]) => void;
  priceRange: [number, number];
  onPrice: (r: [number, number]) => void;
}

export const MIN_PRICE = 50_000;
export const MAX_PRICE = 2_000_000;

export function FilterSidebar({ category, onCategory, counts, total, brands, selectedBrands, onBrands, priceRange, onPrice }: Props) {
  const [local, setLocal] = useState(priceRange);
  useEffect(() => setLocal(priceRange), [priceRange]);
  const commit = () => onPrice([Math.min(local[0], local[1]), Math.max(local[0], local[1])]);

  return (
    <div className="space-y-4">
      <GlassCard className="space-y-2 !p-4" variant="strong">
        <h2 className="text-sm font-bold">Danh mục sản phẩm</h2>
        <nav className="grid gap-0.5" aria-label="Danh mục sản phẩm">
          <button onClick={() => onCategory('')} className={cn('flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-semibold transition', !category ? 'btn-neon' : 'hover:bg-white/15')}>
            <span className="flex items-center gap-2"><PawPrint className="h-4 w-4" /> Tất cả sản phẩm</span><span className="text-xs opacity-90">{total.toLocaleString('vi-VN')}</span>
          </button>
          {categories.map((c) => (
            <button key={c.key} onClick={() => onCategory(c.key)} className={cn('flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition', category === c.key ? 'btn-neon' : 'hover:bg-white/15')}>
              <span className="flex items-center gap-2"><c.icon className="h-4 w-4 text-brand-100" />{c.label}</span><span className="text-xs opacity-90">{(counts[c.key] ?? 0).toLocaleString('vi-VN')}</span>
            </button>
          ))}
        </nav>
      </GlassCard>

      <GlassCard className="space-y-4 !p-4" variant="strong">
        <h2 className="text-sm font-bold">Bộ lọc nâng cao</h2>
        <div className="space-y-2">
          <p className="text-xs font-semibold text-white/90">Khoảng giá</p>
          <input type="range" min={MIN_PRICE} max={MAX_PRICE} step={50_000} value={local[1]} aria-label="Giá tối đa" onChange={(e) => setLocal([local[0], Number(e.target.value)])} onPointerUp={commit} onKeyUp={commit} className="w-full accent-white" />
          <div className="flex items-center gap-2 text-xs">
            <input type="number" aria-label="Giá từ" min={0} step={10000} className="field px-2.5 py-1.5 text-xs" value={local[0]} onChange={(e) => setLocal([Number(e.target.value), local[1]])} onBlur={commit} />
            <span>–</span>
            <input type="number" aria-label="Giá đến" min={0} step={10000} className="field px-2.5 py-1.5 text-xs" value={local[1]} onChange={(e) => setLocal([local[0], Number(e.target.value)])} onBlur={commit} />
          </div>
          <p className="text-[11px] text-white/75">{formatMoney(local[0])} – {formatMoney(local[1])}</p>
        </div>
        <fieldset className="space-y-1">
          <legend className="mb-1 text-xs font-semibold text-white/90">Thương hiệu</legend>
          {brands.map((b) => (
            <label key={b.name} className="flex cursor-pointer items-center justify-between rounded-lg px-1 py-1 text-[13px] hover:bg-white/10">
              <span className="flex items-center gap-2">
                <input type="checkbox" className="h-4 w-4 accent-brand-500" checked={selectedBrands.includes(b.name)}
                  onChange={(e) => onBrands(e.target.checked ? [...selectedBrands, b.name] : selectedBrands.filter((x) => x !== b.name))} />
                {b.name}
              </span>
              <span className="text-[11px] text-white/70">({b.count})</span>
            </label>
          ))}
        </fieldset>
      </GlassCard>
    </div>
  );
}
