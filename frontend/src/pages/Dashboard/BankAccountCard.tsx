import { useEffect, useState, type FormEvent } from 'react';
import { Landmark, Save } from 'lucide-react';
import { settingsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { toast } from '@/store/toast';
import { useApi } from '@/hooks/useApi';
import { Button, GlassCard, Input } from '@/components/ui';
import type { BankAccount } from '@/types';

const empty: BankAccount = { bankCode: '', bankName: '', accountNo: '', accountName: '' };

/** Admin-only editor for the account that receives bank-transfer (VietQR) payments at checkout. */
export function BankAccountCard() {
  const { data, loading, error, reload } = useApi(() => settingsApi.get(), []);
  const [form, setForm] = useState<BankAccount>(empty);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm(data.bank);
  }, [data]);

  const set = (k: keyof BankAccount) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsApi.updateBank({ ...form, accountNo: form.accountNo.replace(/\s/g, ''), accountName: form.accountName.trim().toUpperCase() });
      toast.success('Đã lưu tài khoản nhận tiền');
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <GlassCard variant="strong" className="mx-auto max-w-4xl">
      <h2 className="mb-1 flex items-center gap-2 text-lg font-bold"><Landmark className="h-5 w-5 text-brand-600" /> Tài khoản nhận chuyển khoản</h2>
      <p className="mb-4 text-sm text-slate-500">Khách chọn “Chuyển khoản QR” sẽ thấy mã VietQR của tài khoản này. Mã ngân hàng theo chuẩn VietQR (VietinBank: ICB, Vietcombank: VCB, MB: MB, Techcombank: TCB, BIDV: BIDV…).</p>
      {error ? (
        <p role="alert" className="text-sm text-rose-500">{errorMessage(error)} <button type="button" onClick={reload} className="font-semibold underline">Thử lại</button></p>
      ) : (
        <form onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input label="Mã ngân hàng (VietQR)" required placeholder="ICB" disabled={loading} value={form.bankCode} onChange={set('bankCode')} />
          <Input label="Tên ngân hàng hiển thị" placeholder="VietinBank" disabled={loading} value={form.bankName} onChange={set('bankName')} />
          <Input label="Số tài khoản" required inputMode="numeric" pattern="[0-9 ]{6,24}" disabled={loading} value={form.accountNo} onChange={set('accountNo')} />
          <Input label="Tên chủ tài khoản" required disabled={loading} value={form.accountName} onChange={set('accountName')} />
          <div className="md:col-span-2"><Button type="submit" loading={saving} disabled={loading} icon={<Save className="h-4 w-4" />}>Lưu tài khoản</Button></div>
        </form>
      )}
    </GlassCard>
  );
}
