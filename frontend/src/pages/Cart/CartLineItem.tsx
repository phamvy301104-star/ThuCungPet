import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart, type CartLine } from '@/store/cart';
import { formatMoney } from '@/lib/format';

export function CartLineItem({ line }: { line: CartLine }) {
  const { setQuantity, remove } = useCart();
  const { product, quantity } = line;
  return (
    <div role="listitem" className="glass flex items-center gap-4 rounded-3xl p-4">
      <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-100 to-pink-100 text-5xl">{product.emoji}</span>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="line-clamp-2 font-semibold leading-tight">{product.name}</p>
        <p className="text-xs text-brand-100/70">{product.brand}</p>
        <p className="font-bold text-pink-300">{formatMoney(product.price)} {product.oldPrice && <span className="text-xs font-normal text-brand-100/60 line-through">{formatMoney(product.oldPrice)}</span>}</p>
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="flex items-center gap-1 rounded-full bg-white/10 p-1">
          <button aria-label="Giảm số lượng" onClick={() => setQuantity(product._id, quantity - 1)} className="rounded-full p-1.5 hover:bg-white/20"><Minus className="h-4 w-4" /></button>
          <span className="w-8 text-center font-bold" aria-live="polite">{quantity}</span>
          <button aria-label="Tăng số lượng" onClick={() => setQuantity(product._id, quantity + 1)} className="rounded-full p-1.5 hover:bg-white/20"><Plus className="h-4 w-4" /></button>
        </div>
        <p className="text-sm font-extrabold">{formatMoney(product.price * quantity)}</p>
        <button aria-label={`Xóa ${product.name}`} onClick={() => remove(product._id)} className="text-rose-300 hover:text-rose-200"><Trash2 className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
