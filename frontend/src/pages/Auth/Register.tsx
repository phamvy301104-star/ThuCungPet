import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, GlassCard, Input } from '@/components/ui';
import { useAuth } from '@/store/auth';
import { errorMessage } from '@/services/api';
import { toast } from '@/store/toast';
import { GoogleSignIn } from './GoogleSignIn';

export default function Register() {
  const register = useAuth((s) => s.register);
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register({ ...form, phone: form.phone || undefined });
      toast.success('Tạo tài khoản thành công 🎉');
      navigate('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard variant="strong" className="space-y-5">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold">Tạo tài khoản</h1>
        <p className="text-sm text-brand-100/80">Tham gia cộng đồng yêu thú cưng</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Họ và tên" required value={form.name} onChange={set('name')} placeholder="Nguyễn Văn A" autoComplete="name" />
        <Input label="Email" type="email" required value={form.email} onChange={set('email')} placeholder="ban@email.com" autoComplete="email" />
        <Input label="Số điện thoại" value={form.phone} onChange={set('phone')} placeholder="09xx xxx xxx" autoComplete="tel" />
        <Input label="Mật khẩu" type="password" required minLength={6} value={form.password} onChange={set('password')} placeholder="Tối thiểu 6 ký tự" autoComplete="new-password" />
        {error && <p className="rounded-xl bg-rose-500/20 px-3 py-2 text-sm text-rose-100" role="alert">{error}</p>}
        <Button type="submit" loading={loading} className="w-full" size="lg">Đăng ký</Button>
      </form>
      <GoogleSignIn mode="signup" onSuccess={() => navigate('/', { replace: true })} />
      <p className="text-center text-sm">Đã có tài khoản? <Link to="/dang-nhap" className="font-semibold text-brand-300 underline">Đăng nhập</Link></p>
    </GlassCard>
  );
}
