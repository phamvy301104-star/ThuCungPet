import { useState, type FormEvent } from 'react';
import { Award, Mail, Save } from 'lucide-react';
import { authApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { Button, GlassCard, Input } from '@/components/ui';
import { Reveal } from '@/components/animations';
import { img } from '@/lib/assets';

const tier = (p: number) => (p >= 500 ? { name: 'Kim cương', next: null, emoji: '💎' } : p >= 100 ? { name: 'Vàng', next: 500, emoji: '🥇' } : { name: 'Thành viên', next: 100, emoji: '🐾' });

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', address: user?.address ?? '' });
  const [loading, setLoading] = useState(false);
  if (!user) return null;
  const t = tier(user.points);
  const progress = t.next ? Math.min(100, (user.points / t.next) * 100) : 100;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      setUser(await authApi.update(form));
      toast.success('Đã cập nhật hồ sơ');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-[300px_1fr]">
      <Reveal direction="right">
        <GlassCard variant="strong" className="space-y-4 text-center">
          <img src={user.avatar || img('community/av-composer.jpg')} alt="" className="mx-auto h-24 w-24 rounded-full object-cover shadow-[0_0_30px_rgba(255,255,255,0.5)] ring-4 ring-white/70" />
          <div><h1 className="text-xl font-extrabold">{user.name}</h1><p className="flex items-center justify-center gap-1.5 text-sm text-white/85"><Mail className="h-4 w-4" />{user.email}</p></div>
          <div className="space-y-2 rounded-2xl bg-white/15 p-4 text-left">
            <p className="flex items-center gap-2 text-sm font-bold"><Award className="h-4 w-4 text-amber-300" /> {t.emoji} Hạng {t.name}</p>
            <div className="h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-gradient-to-r from-brand-300 to-pink-400 transition-all" style={{ width: `${progress}%` }} /></div>
            <p className="text-xs text-white/85">{user.points} điểm{t.next ? ` · còn ${t.next - user.points} điểm để lên hạng tiếp` : ' · hạng cao nhất'}</p>
            <p className="text-[11px] text-white/65">Từ 100 điểm: giảm 5% mọi đơn hàng.</p>
          </div>
          {user.role === 'admin' && <p className="rounded-full bg-brand-500/40 px-3 py-1 text-xs font-bold">Quản trị viên</p>}
          {user.role === 'staff' && <p className="rounded-full bg-sky-500/40 px-3 py-1 text-xs font-bold">Nhân viên</p>}
        </GlassCard>
      </Reveal>
      <Reveal direction="left">
        <GlassCard variant="strong">
          <h2 className="mb-4 text-lg font-bold">Thông tin cá nhân</h2>
          <form onSubmit={submit} className="space-y-4">
            <Input label="Họ và tên" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Email" value={user.email} disabled readOnly hint="Email không thể thay đổi" />
            <Input label="Số điện thoại" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label="Địa chỉ" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <Button type="submit" loading={loading} icon={<Save className="h-4 w-4" />}>Lưu thay đổi</Button>
          </form>
        </GlassCard>
      </Reveal>
    </div>
  );
}
