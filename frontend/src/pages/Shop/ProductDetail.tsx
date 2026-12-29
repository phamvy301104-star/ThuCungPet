import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Minus, Plus, ShoppingCart } from 'lucide-react';
import { productsApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { useCart } from '@/store/cart';
import { toast } from '@/store/toast';
import { Badge, Button, GlassCard, PetArt, Rating, Skeleton } from '@/components/ui';
import { Reveal } from '@/components/animations';
import { ErrorNote } from '@/components/common/ErrorNote';
import { productCategories } from '@/lib/constants';
import { formatMoney } from '@/lib/format';

export default function ProductDetail() {
  const { id } = useParams();
  const { data: product, loading, error, reload } = useApi(() => productsApi.get(id!), [id]);
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [liked, setLiked] = useState(false);

  if (error) return <ErrorNote onRetry={reload} />;
  if (loading || !product) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Skeleton className="aspect-square" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const categoryLabel = productCategories.find((c) => c.key === product.category)?.label;

  return (
    <div className="space-y-6">
      <Link to="/cua-hang" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-800 hover:underline"><ArrowLeft className="h-4 w-4" />Quay lại cửa hàng</Link>
      <Reveal>
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <GlassCard variant="light" padded={false} className="overflow-hidden">
            <PetArt emoji={product.emoji} image={product.image} alt={product.name} className="aspect-square" size="text-9xl" />
          </GlassCard>
          <GlassCard variant="strong" className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {categoryLabel && <Badge tone="violet">{categoryLabel}</Badge>}
              {product.featured && <Badge tone="pink">Nổi bật</Badge>}
            </div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">{product.name}</h1>
            {product.brand && <p className="text-sm text-brand-100/80">Thương hiệu: <b>{product.brand}</b></p>}
            <Rating value={product.rating} count={product.reviews} />
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-pink-300">{formatMoney(product.price)}</span>
              {product.oldPrice && <span className="text-lg text-white/50 line-through">{formatMoney(product.oldPrice)}</span>}
            </div>
            <p className="text-sm leading-relaxed text-white/85">{product.description || 'Chưa có mô tả chi tiết cho sản phẩm này.'}</p>
            <p className="text-sm font-semibold">{product.stock > 0 ? <span className="text-emerald-300">Còn {product.stock} sản phẩm trong kho</span> : <span className="text-rose-300">Tạm hết hàng</span>}</p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="glass flex items-center gap-3 rounded-full px-3 py-1.5">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Giảm số lượng" className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15"><Minus className="h-4 w-4" /></button>
                <span className="w-6 text-center font-bold">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(product.stock, q + 1))} aria-label="Tăng số lượng" className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15"><Plus className="h-4 w-4" /></button>
              </div>
              <Button icon={<ShoppingCart className="h-4 w-4" />} disabled={product.stock === 0} onClick={() => { add(product, qty); toast.success('Đã thêm vào giỏ hàng 🛒'); }}>
                Thêm vào giỏ
              </Button>
              <Button variant="glass" icon={<Heart className={liked ? 'h-4 w-4 fill-pink-400 text-pink-400' : 'h-4 w-4'} />} onClick={() => { setLiked((v) => !v); toast.success(liked ? 'Đã bỏ yêu thích' : 'Đã thêm vào yêu thích 💜'); }}>
                Yêu thích
              </Button>
            </div>
          </GlassCard>
        </div>
      </Reveal>
    </div>
  );
}
