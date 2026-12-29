import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { EmptyState, LinkButton, SectionTitle } from '@/components/ui';
import { Floating, Reveal } from '@/components/animations';
import { useCart } from '@/store/cart';
import { toast } from '@/store/toast';
import { formatMoney, formatDate } from '@/lib/format';
import { paymentLabel } from '@/lib/constants';
import { BankTransferPanel } from './BankTransferPanel';
import { CartLineItem } from './CartLineItem';
import { CheckoutForm } from './CheckoutForm';
import type { Order } from '@/types';

export default function Cart() {
  const lines = useCart((s) => s.lines);
  const [order, setOrder] = useState<Order | null>(null);

  if (order) {
    const awaitingTransfer = order.paymentMethod === 'bank' && order.paymentStatus === 'unpaid';
    return (
      <div className="glass-strong mx-auto max-w-xl space-y-4 rounded-[2rem] p-8 text-center">
        <Floating duration={4} className="text-7xl"><span>{awaitingTransfer ? '📲' : '🎉'}</span></Floating>
        <h1 className="text-2xl font-extrabold">{awaitingTransfer ? 'Quét mã để thanh toán' : 'Đặt hàng thành công!'}</h1>
        <p className="text-sm text-white/90">Mã đơn <b>#{order._id.slice(-8).toUpperCase()}</b> · {formatDate(order.createdAt)}</p>
        <div className="space-y-1 rounded-2xl bg-white/15 p-4 text-sm">
          <p>Tổng thanh toán: <b className="text-pink-200">{formatMoney(order.total)}</b></p>
          <p>Thanh toán: {paymentLabel[order.paymentMethod]} · {order.paymentStatus === 'paid' ? 'Đã thanh toán ✅' : order.paymentMethod === 'bank' ? 'Chờ chuyển khoản' : 'Thanh toán khi nhận hàng'}</p>
        </div>
        {awaitingTransfer && <BankTransferPanel order={order} onPaid={(paid) => { setOrder(paid); toast.success('Đã nhận được tiền, cảm ơn bạn! 💜'); }} />}
        <div className="flex justify-center gap-3"><LinkButton to="/tong-quan">Xem đơn hàng</LinkButton><LinkButton to="/cua-hang" variant="glass">Tiếp tục mua sắm</LinkButton></div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SectionTitle icon={<ShoppingCart />} title="Giỏ hàng của bạn" />
      {lines.length === 0 ? (
        <EmptyState emoji="🛒" title="Giỏ hàng đang trống" hint="Khám phá hàng trăm sản phẩm dành cho thú cưng của bạn." action={<LinkButton to="/cua-hang">Đến cửa hàng</LinkButton>} />
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_400px]">
          <div role="list" className="space-y-3">{lines.map((l, i) => <Reveal key={l.product._id} delay={i * 0.04}><CartLineItem line={l} /></Reveal>)}</div>
          <div className="lg:sticky lg:top-24"><CheckoutForm onDone={setOrder} /></div>
        </div>
      )}
    </div>
  );
}
