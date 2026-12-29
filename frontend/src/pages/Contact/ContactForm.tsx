import { useState, type FormEvent } from 'react';
import { MessageSquareText, Send } from 'lucide-react';
import { contactApi } from '@/services';
import { errorMessage } from '@/services/api';
import { toast } from '@/store/toast';
import { Button, GlassCard, Input, Select, Textarea } from '@/components/ui';

const subjects = ['Đặt lịch dịch vụ', 'Mua bán thú cưng', 'Sản phẩm & đơn hàng', 'Hợp tác', 'Góp ý khác'];
const empty = { name: '', phone: '', email: '', subject: '', message: '' };
type Form = typeof empty;

export function ContactForm() {
  const [form, setForm] = useState<Form>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [loading, setLoading] = useState(false);
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e: typeof errors = {};
    if (form.name.trim().length < 2) e.name = 'Nhập họ và tên';
    if (!/^[0-9+\s().-]{8,}$/.test(form.phone.trim())) e.phone = 'Số điện thoại không hợp lệ';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Email không hợp lệ';
    if (!form.subject) e.subject = 'Chọn chủ đề';
    if (form.message.trim().length < 5) e.message = 'Nội dung quá ngắn';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const r = await contactApi.send({ ...form, email: form.email || undefined });
      toast.success(r.message);
      setForm(empty);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard variant="light">
      <h2 className="mb-4 flex items-center gap-2 text-base font-bold"><MessageSquareText className="h-5 w-5 text-brand-600" /> Gửi liên hệ cho chúng tôi</h2>
      <form onSubmit={submit} noValidate className="grid gap-3.5 sm:grid-cols-2">
        <Input label="Họ và tên" required placeholder="Nhập họ và tên" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
        <Input label="Số điện thoại" required placeholder="Nhập số điện thoại" value={form.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />
        <Input label="Email" placeholder="Nhập email của bạn" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
        <Select label="Chủ đề" required value={form.subject} onChange={set('subject')} error={errors.subject}>
          <option value="">Chọn chủ đề</option>{subjects.map((s) => <option key={s}>{s}</option>)}
        </Select>
        <Textarea wrapClassName="sm:col-span-2" label="Nội dung" required maxLength={500} placeholder="Nhập nội dung liên hệ, câu hỏi hoặc yêu cầu hỗ trợ..." value={form.message} onChange={set('message')} error={errors.message} hint={<span className="float-right">{form.message.length} / 500</span>} />
        <Button type="submit" size="lg" loading={loading} icon={<Send className="h-4 w-4" />} className="sm:col-span-2">Gửi yêu cầu</Button>
      </form>
    </GlassCard>
  );
}
