import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { Rating, PetArt } from '@/components/ui';
import { TiltCard } from '@/components/animations';
import { formatMoney } from '@/lib/format';
import { useCart } from '@/store/cart';
import { toast } from '@/store/toast';
import type { Product } from '@/types';

export function ProductCard({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const [liked, setLiked] = useState(false);

  return (
    <TiltCard className="h-full rounded-3xl" max={7}>
      <article className="glass-light relative flex h-full flex-col overflow-hidden rounded-3xl">
        <Link to={`/cua-hang/${product._id}`} className="contents" aria-label={`Xem chi tiết ${product.name}`}>
          <div className="relative overflow-hidden">
            <PetArt emoji={product.emoji} image={product.image} alt={product.name} className="aspect-[1.5/1]" size="text-6xl" />
          </div>
          <div className="flex flex-1 flex-col gap-1 p-3">
            <h3 className="line-clamp-2 min-h-9 text-[13px] font-bold leading-[18px]">{product.name}</h3>
            <p className="flex items-baseline gap-2">
              <span className="text-[15px] font-extrabold text-pink-600">{formatMoney(product.price)}</span>
              {product.oldPrice && <span className="text-[11px] text-slate-400 line-through">{formatMoney(product.oldPrice)}</span>}
            </p>
            <div className="mt-auto flex items-center justify-between pt-1">
              <Rating value={product.rating} count={product.reviews} />
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  add(product);
                  toast.success('Đã thêm vào giỏ hàng 🛒');
                }}
                aria-label={`Thêm ${product.name} vào giỏ`}
                className="btn-neon flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform hover:scale-110 active:scale-95"
              >
                <ShoppingCart className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Link>
        {/* The design bakes the heart into the photo; this button sits exactly on top of it. */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setLiked((v) => !v);
            toast.success(liked ? 'Đã bỏ yêu thích' : 'Đã thêm vào yêu thích 💜');
          }}
          aria-pressed={liked}
          aria-label={liked ? 'Bỏ yêu thích' : 'Yêu thích'}
          className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full"
        >
          {liked && <Heart className="h-4 w-4 fill-pink-500 text-pink-500" />}
        </button>
      </article>
    </TiltCard>
  );
}
