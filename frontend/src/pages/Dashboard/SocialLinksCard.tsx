import { useEffect, useState, type FormEvent } from 'react';
import { Save, Share2 } from 'lucide-react';
import { settingsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { toast } from '@/store/toast';
import { useApi } from '@/hooks/useApi';
import { Button, GlassCard, Input } from '@/components/ui';
import { socialIcons } from '@/lib/assets';
import type { SocialKey } from '@/types';

type Links = Record<SocialKey, string>;
const empty: Links = { facebook: '', instagram: '', tiktok: '', youtube: '', zalo: '', discord: '' };
const isValid = (s: string) => s === '' || /^https?:\/\/\S+$/i.test(s);

/** Admin-only editor for the social links shown on the public Contact page. */
export function SocialLinksCard() {
  const { data, loading, error, reload } = useApi(() => settingsApi.get(), []);
  const [form, setForm] = useState<Links>(empty);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm({ ...empty, ...data.social });
  }, [data]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()])) as Links;
    const bad = socialIcons.find((s) => !isValid(trimmed[s.key]));
    if (bad) return toast.error(`Link ${bad.name} phải bắt đầu bằng http:// hoặc https://`);
    setSaving(true);
    try {
      await settingsApi.updateSocial(trimmed);
      toast.success('Đã lưu liên kết mạng xã hội');
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <GlassCard variant="strong" className="mx-auto max-w-4xl">
      <h2 className="mb-1 flex items-center gap-2 text-lg font-bold"><Share2 className="h-5 w-5 text-brand-600" /> Liên kết mạng xã hội</h2>
      <p className="mb-4 text-sm text-slate-500">Dán link trang của bạn; biểu tượng tương ứng ở mục “Kết nối với DichVuPet” (trang Liên hệ) sẽ mở link này. Để trống nếu chưa có.</p>
      {error ? (
        <p role="alert" className="text-sm text-rose-500">{errorMessage(error)} <button type="button" onClick={reload} className="font-semibold underline">Thử lại</button></p>
      ) : (
        <form onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {socialIcons.map((s) => (
            <div key={s.key} className="flex items-end gap-3">
              <img src={s.src} alt="" className="mb-1 h-10 w-10 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <Input label={s.name} type="url" inputMode="url" placeholder={`https://${s.key}.com/...`} disabled={loading} value={form[s.key]} onChange={(e) => setForm({ ...form, [s.key]: e.target.value })} />
              </div>
            </div>
          ))}
          <div className="md:col-span-2"><Button type="submit" loading={saving} disabled={loading} icon={<Save className="h-4 w-4" />}>Lưu liên kết</Button></div>
        </form>
      )}
    </GlassCard>
  );
}
