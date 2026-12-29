import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Loader2 } from 'lucide-react';
import { ordersApi, settingsApi } from '@/services';
import { toast } from '@/store/toast';
import { useApi } from '@/hooks/useApi';
import { formatMoney } from '@/lib/format';
import type { BankAccount, Order } from '@/types';

const POLL_MS = 4000;

export const qrUrl = (bank: BankAccount, amount: number, memo: string) =>
  `https://img.vietqr.io/image/${bank.bankCode}-${bank.accountNo}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(memo)}&accountName=${encodeURIComponent(bank.accountName)}`;

function CopyRow({ label, value }: { label: string; value: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch {
      toast.error('Không sao chép được, hãy chép thủ công');
    }
  };
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="flex min-w-0 items-center gap-2">
        <b className="truncate font-mono">{value}</b>
        <button type="button" onClick={copy} aria-label={`Sao chép ${label}`} className="rounded-full p-1.5 text-brand-600 hover:bg-white/40">
          {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
      </span>
    </div>
  );
}

/** Shows the VietQR code for an unpaid bank-transfer order and polls until the transfer is confirmed. */
export function BankTransferPanel({ order, onPaid }: { order: Order; onPaid: (o: Order) => void }) {
  const { data, loading, error, reload } = useApi(() => settingsApi.get(), []);
  const onPaidRef = useRef(onPaid);
  onPaidRef.current = onPaid;

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const latest = await ordersApi.get(order._id);
        if (latest.paymentStatus === 'paid') onPaidRef.current(latest);
      } catch {
        /* transient network errors: keep polling */
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [order._id]);

  const bank = data?.bank;
  const memo = order.paymentRef ?? `PC${order._id.slice(-8).toUpperCase()}`;

  if (loading) return <div role="status" className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-brand-600" /></div>;
  if (error || !bank?.accountNo) {
    return (
      <p role="alert" className="rounded-2xl bg-rose-500/10 p-4 text-sm">
        Chưa tải được thông tin tài khoản nhận tiền. Đơn của bạn đã được tạo, vui lòng liên hệ cửa hàng hoặc <button type="button" onClick={reload} className="font-semibold underline">thử lại</button>.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <img src={qrUrl(bank, order.total, memo)} alt={`Mã QR chuyển khoản ${formatMoney(order.total)} tới ${bank.accountName}`} className="mx-auto w-full max-w-[280px] rounded-2xl bg-[#ffffff] p-2 shadow-[0_10px_30px_rgba(120,90,220,0.18)]" />
      <div className="space-y-2 rounded-2xl bg-[#ffffff]/60 p-4 text-left">
        <CopyRow label="Ngân hàng" value={bank.bankName || bank.bankCode} />
        <CopyRow label="Số tài khoản" value={bank.accountNo} />
        <CopyRow label="Chủ tài khoản" value={bank.accountName} />
        <CopyRow label="Số tiền" value={String(order.total)} />
        <CopyRow label="Nội dung CK" value={memo} />
      </div>
      <p className="flex items-center justify-center gap-2 text-xs text-slate-500" role="status">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Đang chờ nhận tiền… Trang sẽ tự cập nhật khi chuyển khoản thành công.
      </p>
      <p className="text-[11px] text-slate-500">Vui lòng giữ nguyên nội dung chuyển khoản để hệ thống nhận diện đơn hàng.</p>
    </div>
  );
}
