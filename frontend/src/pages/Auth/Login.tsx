import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, GlassCard, Input } from '@/components/ui';
import { useAuth } from '@/store/auth';
import { errorMessage } from '@/services/api';
import { toast } from '@/store/toast';
import { GoogleSignIn } from './GoogleSignIn';

export default function Login() {
  const login = useAuth((s) => s.login);
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/';
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const u = await login(form.email, form.password);
      toast.success(`Chào mừng ${u.name} trở lại! 🐾`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard variant="strong" className="space-y-5">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold">Đăng nhập</h1>
        <p className="text-sm text-brand-100/80">Chào mừng bạn đến với DichVuPet</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="ban@email.com" />
        <Input label="Mật khẩu" type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••" />
        {error && <p className="rounded-xl bg-rose-500/20 px-3 py-2 text-sm text-rose-100" role="alert">{error}</p>}
        <Button type="submit" loading={loading} className="w-full" size="lg">Đăng nhập</Button>
      </form>
      <GoogleSignIn mode="signin" onSuccess={() => navigate(from, { replace: true })} />
      <div className="rounded-2xl bg-white/10 p-3 text-xs text-brand-100/80">
        <p className="mb-1 font-semibold">Tài khoản demo</p>
        <button type="button" className="block underline" onClick={() => setForm({ email: 'user@dichvupet.vn', password: 'User@123' })}>Người dùng: user@dichvupet.vn / User@123</button>
        <button type="button" className="block underline" onClick={() => setForm({ email: 'staff@dichvupet.vn', password: 'Staff@123' })}>Nhân viên: staff@dichvupet.vn / Staff@123</button>
        <button type="button" className="block underline" onClick={() => setForm({ email: 'admin@dichvupet.vn', password: 'Admin@123' })}>Quản trị: admin@dichvupet.vn / Admin@123</button>
      </div>
      <p className="text-center text-sm">Chưa có tài khoản? <Link to="/dang-ky" className="font-semibold text-brand-300 underline">Đăng ký ngay</Link></p>
    </GlassCard>
  );
}
