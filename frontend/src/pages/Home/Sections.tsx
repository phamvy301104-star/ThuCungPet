import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, PawPrint, ShoppingBag } from 'lucide-react';
import { servicesApi, productsApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { Reveal, RevealGroup, RevealItem } from '@/components/animations';
import { SectionTitle, Skeleton } from '@/components/ui';
import { ServiceCard } from '@/components/common/ServiceCard';
import { ProductCard } from '@/components/common/ProductCard';
import { ErrorNote } from '@/components/common/ErrorNote';
import { homeServiceImage, img } from '@/lib/assets';

const seeAll = (to: string) => (
  <Link to={to} className="glass flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold hover:bg-white/25">
    Xem tất cả <ArrowRight className="h-3.5 w-3.5" />
  </Link>
);

const homeOrder = Object.keys(homeServiceImage);

export function FeaturedServices() {
  const { data, loading, error, reload } = useApi(() => servicesApi.list());
  const list = (data ?? []).filter((s) => homeOrder.includes(s.slug)).sort((a, b) => homeOrder.indexOf(a.slug) - homeOrder.indexOf(b.slug));
  return (
    <section>
      <SectionTitle icon={<PawPrint />} title="Dịch vụ nổi bật" action={seeAll('/dich-vu')} />
      {error ? (
        <ErrorNote onRetry={reload} />
      ) : (
        <RevealGroup className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-52" />)
            : list.map((s) => <RevealItem key={s._id} className="h-full"><ServiceCard service={s} imageOverride={homeServiceImage[s.slug]} /></RevealItem>)}
        </RevealGroup>
      )}
    </section>
  );
}

export function BestSellers() {
  const { data, loading, error, reload } = useApi(() => productsApi.list({ featured: true, limit: 4, sort: 'popular' }));
  return (
    <section>
      <SectionTitle icon={<ShoppingBag />} title="Sản phẩm bán chạy" action={seeAll('/cua-hang')} />
      {error ? (
        <ErrorNote onRetry={reload} />
      ) : (
        <div className="relative">
          <RevealGroup className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {loading
              ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-60" />)
              : data?.items.map((p) => <RevealItem key={p._id} className="h-full"><ProductCard product={p} /></RevealItem>)}
          </RevealGroup>
          <Link to="/cua-hang" aria-label="Xem thêm sản phẩm" className="glass-strong absolute -right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full xl:flex"><ChevronRight className="h-5 w-5" /></Link>
        </div>
      )}
    </section>
  );
}

export function PromoBanner() {
  return (
    <Reveal className="h-full">
      <div className="glass-strong relative flex h-full min-h-56 flex-col justify-between overflow-hidden rounded-[1.8rem] p-5">
        <img src={img('home/promo-corgi.jpg')} alt="" aria-hidden className="absolute inset-y-0 right-0 h-full w-[68%] object-cover [mask-image:linear-gradient(to_right,transparent,black_45%)]" loading="lazy" />
        <div className="relative space-y-1">
          <span className="inline-block rounded-full bg-[#ffffffcc] px-3 py-1 text-[11px] font-bold text-brand-700">🐾 Ưu đãi đặc biệt</span>
          <h3 className="pt-1 text-xl font-bold">Giảm đến</h3>
          <p className="neon-text text-6xl font-black leading-none">30%</p>
          <p className="max-w-[11rem] text-xs text-white/90">Cho dịch vụ chăm sóc & Spa</p>
        </div>
        <Link to="/dich-vu" className="btn-neon relative mt-3 inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold">Đặt lịch ngay <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
    </Reveal>
  );
}
