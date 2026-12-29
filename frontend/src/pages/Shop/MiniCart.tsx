import { Minus, Plus, ShoppingCart, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GlassCard, PetArt } from '@/components/ui';
import { cartSavings, cartSubtotal, useCart } from '@/store/cart';
import { formatMoney } from '@/lib/format';

export function MiniCart() {
  const { lines, setQuantity, remove } = useCart();
  const subtotal = cartSubtotal(lines);
  const savings = cartSavings(lines);
  const qty = lines.reduce((n, l) => n + l.quantity, 0);

  return (
    <GlassCard variant="strong" className="space-y-3 !p-4">
      <h2 className="flex items-center gap-2 text-sm font-bold"><ShoppingCart className="h-5 w-5 text-brand-100" /> Giỏ hàng của bạn ({qty})</h2>
      {lines.length === 0 ? (
        <p className="py-5 text-center text-xs text-white/85">Giỏ hàng đang trống 🛒<br />Hãy thêm sản phẩm bạn yêu thích!</p>
      ) : (
        <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {lines.map(({ product, quantity }) => (
            <li key={product._id} className="flex gap-2.5 rounded-xl bg-white/12 p-2">
              <PetArt emoji={product.emoji} image={product.image} className="h-14 w-14 shrink-0 rounded-lg" size="text-3xl" />
              <div className="min-w-0 flex-1 text-[11px] leading-tight">
                <p className="line-clamp-2 font-semibold">{product.name}</p>
                <div className="mt-1.5 flex items-center justify-between">
                  <div className="flex items-center overflow-hidden rounded-md border border-white/30">
                    <button aria-label="Giảm" onClick={() => setQuantity(product._id, quantity - 1)} className="px-1.5 py-0.5 hover:bg-white/25"><Minus className="h-3 w-3" /></button>
                    <span className="w-5 text-center font-bold">{quantity}</span>
                    <button aria-label="Tăng" onClick={() => setQuantity(product._id, quantity + 1)} className="px-1.5 py-0.5 hover:bg-white/25"><Plus className="h-3 w-3" /></button>
                  </div>
                  <b className="text-pink-200">{formatMoney(product.price * quantity)}</b>
                </div>
              </div>
              <button aria-label="Xóa" onClick={() => remove(product._id)} className="self-start opacity-60 hover:opacity-100"><X className="h-3.5 w-3.5" /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="space-y-1 border-t border-white/20 pt-3 text-xs">
        <div className="flex justify-between"><span className="text-white/80">Tạm tính</span><span>{formatMoney(subtotal + savings)}</span></div>
        <div className="flex justify-between"><span className="text-white/80">Giảm giá</span><span className="font-semibold text-emerald-200">-{formatMoney(savings)}</span></div>
        <div className="flex justify-between text-sm font-extrabold"><span>Tổng thanh toán</span><span className="text-pink-200">{formatMoney(subtotal)}</span></div>
      </div>
      <Link to="/gio-hang" className="btn-neon block rounded-full py-2.5 text-center text-sm font-semibold">Thanh toán ngay →</Link>
      <Link to="/gio-hang" className="glass flex items-center justify-center gap-2 rounded-full py-2 text-xs font-semibold hover:bg-white/25"><ShoppingCart className="h-4 w-4" /> Xem giỏ hàng</Link>
    </GlassCard>
  );
}
