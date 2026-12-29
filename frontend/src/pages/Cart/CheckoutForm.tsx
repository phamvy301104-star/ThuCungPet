import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, QrCode, Smartphone, Wallet } from 'lucide-react';
import { ordersApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useAuth } from '@/store/auth';
import { cartSubtotal, useCart } from '@/store/cart';
import { toast } from '@/store/toast';
import { Button, GlassCard, Input } from '@/components/ui';
import { cn, formatMoney } from '@/lib/format';
import { paymentLabel } from '@/lib/constants';
import type { Order, PaymentMethod } from '@/types';

const methods: { key: PaymentMethod; icon: typeof Banknote }[] = [
  { key: 'cod', icon: Banknote }, { key: 'bank', icon: QrCode }, { key: 'momo', icon: Smartphone }, { key: 'vnpay', icon: Wallet }, { key: 'card', icon: CreditCard },
];

export function CheckoutForm({ onDone }: { onDone: (o: Order) => void }) {
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const { lines, clear } = useCart();
  const subtotal = cartSubtotal(lines);
  const [form, setForm] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', address: user?.address ?? '' });
  const [method, setMethod] = useState<PaymentMethod>('cod');
  const [loading, setLoading] = useState(false);
  const loyalty = !!user && user.points >= 100;
  const discount = loyalty ? Math.round(subtotal * 0.05) : 0;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.info('Vui lòng đăng nhập để thanh toán');
      return navigate('/dang-nhap', { state: { from: '/gio-hang' } });
    }
    setLoading(true);
    try {
      const order = await ordersApi.create({ items: lines.map((l) => ({ product: l.product._id, quantity: l.quantity })), paymentMethod: method, shipping: form });
      clear();
      toast.success('Đặt hàng thành công 🎉');
      onDone(order);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard variant="strong" className="space-y-4">
      <h2 className="text-lg font-bold">Thanh toán</h2>
      <form onSubmit={submit} className="space-y-3">
        <Input label="Họ và tên" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
        <Input label="Số điện thoại" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" />
        <Input label="Địa chỉ giao hàng" required minLength={5} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} autoComplete="street-address" />
        <fieldset className="space-y-2">
          <legend className="mb-1 text-sm font-medium text-brand-100">Phương thức thanh toán</legend>
          <div className="grid grid-cols-2 gap-2">
            {methods.map((m) => (
              <label key={m.key} className={cn('flex cursor-pointer items-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-semibold transition', method === m.key ? 'border-brand-300 bg-white/25' : 'border-white/15 bg-white/10 hover:bg-white/20')}>
                <input type="radio" name="payment" className="sr-only" checked={method === m.key} onChange={() => setMethod(m.key)} />
                <m.icon className="h-4 w-4 shrink-0 text-brand-200" />{paymentLabel[m.key]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="space-y-1 border-t border-white/15 pt-3 text-sm">
          <div className="flex justify-between"><span className="text-brand-100/80">Tạm tính</span><span>{formatMoney(subtotal)}</span></div>
          {loyalty && <div className="flex justify-between"><span className="text-brand-100/80">Thành viên thân thiết (-5%)</span><span className="text-emerald-300">-{formatMoney(discount)}</span></div>}
          <div className="flex justify-between"><span className="text-brand-100/80">Phí giao hàng</span><span className="text-emerald-300">Miễn phí</span></div>
          <div className="flex justify-between text-lg font-extrabold"><span>Tổng cộng</span><span className="text-pink-300">{formatMoney(subtotal - discount)}</span></div>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={loading}>{user ? 'Đặt hàng' : 'Đăng nhập để đặt hàng'}</Button>
        <p className="text-center text-[11px] text-brand-100/60">{method === 'bank' ? 'Sau khi đặt hàng, bạn sẽ nhận mã QR để quét và chuyển khoản.' : 'MoMo, VNPay và thẻ đang chạy ở chế độ sandbox (không trừ tiền thật).'}</p>
      </form>
    </GlassCard>
  );
}
