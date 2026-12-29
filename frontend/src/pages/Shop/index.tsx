import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Truck, ShieldCheck, Repeat, Gift, ChevronDown, PawPrint, Store } from 'lucide-react';
import { productsApi, type ProductQuery } from '@/services';
import { useApi } from '@/hooks/useApi';
import { useDebounced } from '@/hooks/useDebounced';
import { Chip, EmptyState, Pagination, SectionTitle, Skeleton } from '@/components/ui';
import { RevealGroup, RevealItem } from '@/components/animations';
import { ProductCard } from '@/components/common/ProductCard';
import { ErrorNote } from '@/components/common/ErrorNote';
import { productCategories } from '@/lib/constants';
import { img, shopIcons } from '@/lib/assets';
import { cn } from '@/lib/format';
import { FilterSidebar, MAX_PRICE, MIN_PRICE } from './FilterSidebar';
import { MiniCart } from './MiniCart';

const petFilters = [{ k: '', l: 'Tất cả' }, { k: 'dog', l: 'Cho chó' }, { k: 'cat', l: 'Cho mèo' }, { k: 'other', l: 'Thú cưng khác' }];
const perks = [{ i: Truck, t: 'Giao hàng nhanh', h: 'Toàn quốc' }, { i: ShieldCheck, t: 'Hàng chính hãng', h: '100%' }, { i: Repeat, t: 'Đổi trả dễ dàng', h: 'Trong 7 ngày' }, { i: Gift, t: 'Ưu đãi thành viên', h: 'Giảm đến 30%' }];
const tileLabels: Record<string, string> = { food: 'Thức ăn', toys: 'Đồ chơi', bed: 'Giường & Nệm', grooming: 'Vệ sinh & Grooming', accessories: 'Phụ kiện', health: 'Sức khỏe' };

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get('nhom') ?? '';
  const search = params.get('q') ?? '';
  const [pet, setPet] = useState('');
  const [sort, setSort] = useState('popular');
  const [brands, setBrands] = useState<string[]>([]);
  const [price, setPrice] = useState<[number, number]>([MIN_PRICE, MAX_PRICE]);
  const [saleOnly, setSaleOnly] = useState(false);
  const [page, setPage] = useState(1);
  const dq = useDebounced(search);

  useEffect(() => setPage(1), [category, dq, pet, sort, brands, price, saleOnly]);

  const setCategory = (c: string) => {
    const next = new URLSearchParams(params);
    if (c) next.set('nhom', c); else next.delete('nhom');
    setParams(next);
  };

  const query: ProductQuery = useMemo(() => ({
    q: dq || undefined, category: category || undefined, pet: pet || undefined, brand: brands.length ? brands.join(',') : undefined,
    minPrice: price[0] > MIN_PRICE ? price[0] : undefined, maxPrice: price[1] < MAX_PRICE ? price[1] : undefined, sale: saleOnly || undefined, sort, page, limit: 10,
  }), [dq, category, pet, brands, price, saleOnly, sort, page]);

  const products = useApi(() => productsApi.list(query), [JSON.stringify(query)]);
  const facets = useApi(() => productsApi.facets());
  const counts = Object.fromEntries((facets.data?.categories ?? []).map((c) => [c.key, c.count]));
  const gridCols = 'grid grid-cols-2 gap-3.5 md:grid-cols-3 2xl:grid-cols-4';

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[250px_1fr] xl:grid-cols-[250px_1fr_270px]">
      <div className="glass-strong relative overflow-hidden rounded-[2rem] lg:col-span-2">
        <img src={img('shop/hero.jpg')} alt="Chó và mèo nằm cạnh nhau" className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-60 [mask-image:linear-gradient(to_right,transparent,black_18%)] md:w-[58%] md:opacity-100" fetchPriority="high" />
        <div className="relative space-y-3 p-6 sm:p-8 md:max-w-[56%]">
          <span className="glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold"><Store className="h-3.5 w-3.5" /> Cửa hàng DichVuPet</span>
          <h1 className="text-3xl font-black sm:text-4xl"><span className="neon-text">Sản phẩm cho thú cưng</span></h1>
          <p className="max-w-sm text-sm text-white/90">Thức ăn, đồ chơi, phụ kiện, chăm sóc và nhiều hơn nữa cho chó, mèo và các thú cưng khác.</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {perks.map((p) => (
              <div key={p.t} className="glass flex items-center gap-2 rounded-xl px-2.5 py-2"><p.i className="h-5 w-5 shrink-0 text-brand-100" /><div className="text-[10px] leading-tight"><p className="font-bold">{p.t}</p><p className="opacity-75">{p.h}</p></div></div>
            ))}
          </div>
        </div>
      </div>



      <aside className="lg:sticky lg:top-24">
        <FilterSidebar category={category} onCategory={setCategory} counts={counts} total={facets.data?.total ?? 0} brands={facets.data?.brands ?? []} selectedBrands={brands} onBrands={setBrands} priceRange={price} onPrice={setPrice} />
      </aside>

      <section className="min-w-0 space-y-4">
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {productCategories.map((c) => (
            <button key={c.key} onClick={() => setCategory(category === c.key ? '' : c.key)} aria-pressed={category === c.key}
              className={cn('glass flex flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[10px] font-semibold leading-tight transition hover:-translate-y-0.5 sm:text-[11px]', category === c.key && 'ring-2 ring-white')}>
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#b9a2ff] to-[#8b6cf6]"><img src={shopIcons[c.key]} alt="" className="h-8 w-9 object-contain mix-blend-lighten" /></span>{tileLabels[c.key]}
            </button>
          ))}
          <button onClick={() => setSaleOnly((v) => !v)} aria-pressed={saleOnly} className={cn('glass flex flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[10px] font-semibold leading-tight transition hover:-translate-y-0.5 sm:text-[11px]', saleOnly && 'ring-2 ring-white')}>
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#b9a2ff] to-[#8b6cf6]"><img src={shopIcons.promo} alt="" className="h-8 w-9 object-contain mix-blend-lighten" /></span>Khuyến mãi
          </button>
        </div>

        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <SectionTitle icon={<PawPrint />} title="Sản phẩm nổi bật" />
            <div className="-mt-4 flex flex-1 flex-wrap items-center justify-end gap-2">
              {petFilters.map((f) => <Chip key={f.k} active={pet === f.k} onClick={() => setPet(f.k)} className="px-3.5 py-1.5 text-xs">{f.l}</Chip>)}
              <label className="glass relative flex items-center rounded-full">
                <span className="sr-only">Sắp xếp</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="cursor-pointer appearance-none rounded-full bg-transparent py-1.5 pl-3.5 pr-8 text-xs font-semibold outline-none [&>option]:text-ink-900">
                  <option value="popular">Sắp xếp: Phổ biến</option><option value="rating">Đánh giá cao</option><option value="priceAsc">Giá tăng dần</option><option value="priceDesc">Giá giảm dần</option><option value="newest">Mới nhất</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5" />
              </label>
            </div>
          </div>

          {products.error ? <ErrorNote onRetry={products.reload} />
            : products.loading ? <div className={gridCols}>{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-60" />)}</div>
            : products.data && products.data.items.length === 0 ? <EmptyState title="Không có sản phẩm phù hợp" hint="Thử bỏ bớt bộ lọc hoặc đổi từ khóa." />
            : (
              <RevealGroup key={JSON.stringify(query)} className={gridCols} stagger={0.04}>
                {products.data?.items.map((p) => <RevealItem key={p._id} className="h-full"><ProductCard product={p} /></RevealItem>)}
              </RevealGroup>
            )}
        </div>
        {products.data && <div className="flex justify-center"><Pagination page={products.data.page} pages={products.data.pages} onChange={setPage} /></div>}
      </section>

      <aside className="space-y-4 lg:col-span-2 xl:sticky xl:top-24 xl:col-span-1 xl:col-start-3 xl:row-span-3 xl:row-start-1">
        <MiniCart />
        <div className="glass-strong relative overflow-hidden rounded-3xl p-4 pr-24">
          <img src={img('shop/gift.jpg')} alt="" aria-hidden className="absolute inset-y-0 right-0 h-full w-28 object-cover [mask-image:linear-gradient(to_right,transparent,black_35%)]" loading="lazy" />
          <p className="relative text-sm font-semibold">Ưu đãi hôm nay</p>
          <p className="relative text-sm">Giảm đến</p>
          <p className="neon-text relative text-5xl font-black leading-tight">30%</p>
          <button onClick={() => setSaleOnly(true)} className="btn-neon relative mt-2 rounded-full px-5 py-2 text-xs font-semibold">Mua ngay →</button>
        </div>
      </aside>
    </div>
  );
}
