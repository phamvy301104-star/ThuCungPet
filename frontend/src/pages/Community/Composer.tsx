import { useRef, useState, type FormEvent } from 'react';
import { BarChart3, Image as ImageIcon, Loader2, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { postsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { Button, GlassCard } from '@/components/ui';
import { uploadMedia } from '@/lib/upload';
import { postCategories } from '@/lib/constants';
import { cn } from '@/lib/format';
import { img } from '@/lib/assets';
import type { Post, PostCategory, PostKind } from '@/types';

type Mode = 'media' | 'pet' | 'product' | 'poll';

const modes: { key: Mode; label: string; icon: typeof Tag }[] = [
  { key: 'media', label: 'Ảnh / Video', icon: ImageIcon },
  { key: 'pet', label: 'Bán thú cưng', icon: Tag },
  { key: 'product', label: 'Bán sản phẩm', icon: ShoppingBag },
  { key: 'poll', label: 'Thăm dò ý kiến', icon: BarChart3 },
];

const petTags = ['Đã tiêm phòng', 'Có sổ sức khỏe', 'Đã tẩy giun', 'Giao tận nơi'];
const MAX_IMAGES = 6;
const topicOptions = postCategories.filter((c) => c.key !== 'all' && c.key !== 'trade') as { key: PostCategory; label: string; emoji: string }[];

export function PostComposer({ onCreated, onNeedLogin }: { onCreated: (p: Post) => void; onNeedLogin: () => void }) {
  const user = useAuth((s) => s.user);
  const fileInput = useRef<HTMLInputElement>(null);
  const [content, setContent] = useState('');
  const [mode, setMode] = useState<Mode | null>(null);
  const [category, setCategory] = useState<PostCategory>('experience');
  const [images, setImages] = useState<string[]>([]);
  const [video, setVideo] = useState('');
  const [label, setLabel] = useState('');
  const [price, setPrice] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [options, setOptions] = useState(['', '']);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  const trade = mode === 'pet' || mode === 'product';
  const showMedia = mode === 'media' || trade || images.length > 0 || !!video;

  const reset = () => {
    setContent(''); setMode(null); setImages([]); setVideo(''); setLabel(''); setPrice(''); setTags([]); setOptions(['', '']); setCategory('experience');
  };

  const choose = (key: Mode) => {
    if (!user) return onNeedLogin();
    const next = mode === key ? null : key;
    setMode(next);
    if (next === 'media') setTimeout(() => fileInput.current?.click(), 0);
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (file.type.startsWith('video/')) {
          if (video) { toast.info('Mỗi bài chỉ đính kèm được 1 video'); continue; }
          setVideo((await uploadMedia(file, { allowVideo: true })).url);
        } else {
          if (images.length >= MAX_IMAGES) { toast.info(`Tối đa ${MAX_IMAGES} ảnh mỗi bài`); break; }
          const res = await uploadMedia(file, { allowVideo: true });
          setImages((prev) => (prev.length >= MAX_IMAGES ? prev : [...prev, res.url]));
        }
      }
    } catch (e) {
      toast.error(errorMessage(e, '') || (e instanceof Error ? e.message : 'Không tải được tệp'));
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return onNeedLogin();
    const text = content.trim();
    if (!text) return toast.info(mode === 'poll' ? 'Nhập câu hỏi cho thăm dò' : 'Hãy nhập nội dung bài viết');
    const pollOptions = options.map((o) => o.trim()).filter(Boolean);
    if (mode === 'poll' && pollOptions.length < 2) return toast.info('Thăm dò cần ít nhất 2 lựa chọn');
    if (trade && (!label.trim() || !price)) return toast.info(mode === 'pet' ? 'Nhập tên thú cưng và giá bán' : 'Nhập tên sản phẩm và giá bán');

    const kind: PostKind = mode === 'media' || !mode ? 'post' : mode;
    setLoading(true);
    try {
      const post = await postsApi.create({
        content: text,
        kind,
        category: trade ? 'trade' : category,
        images: images.length ? images : undefined,
        video: video || undefined,
        ...(trade ? { petLabel: label.trim(), price: Number(price), tags: mode === 'pet' && tags.length ? tags : undefined } : {}),
        ...(mode === 'poll' ? { pollOptions } : {}),
      });
      onCreated(post);
      reset();
      toast.success(post.status === 'approved' ? 'Đã đăng bài viết 🎉' : 'Đã gửi bài viết, đang chờ quản trị viên duyệt ⏳');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const field = 'field rounded-full py-2 text-sm';

  return (
    <GlassCard variant="strong" className="space-y-3 !p-3.5">
      <form onSubmit={submit} className="space-y-3">
        <div className="flex items-center gap-3">
          <img src={user?.avatar || img('community/av-composer.jpg')} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-white/70" />
          <input value={content} onChange={(e) => setContent(e.target.value)} onFocus={() => !user && onNeedLogin()} maxLength={3000} aria-label="Nội dung bài viết" placeholder={mode === 'poll' ? 'Đặt câu hỏi cho cộng đồng...' : 'Bạn đang nghĩ gì về thú cưng?'} className="field rounded-full py-2.5" />
          {(content.trim() || mode) && <Button type="submit" size="sm" loading={loading} disabled={uploading}>Đăng</Button>}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {modes.map((m) => (
            <button key={m.key} type="button" onClick={() => choose(m.key)} aria-pressed={mode === m.key}
              className={cn('flex items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold transition', mode === m.key ? 'btn-neon' : 'hover:bg-white/15')}>
              <m.icon className="h-5 w-5 text-brand-100" />{m.label}
            </button>
          ))}
        </div>
        <input ref={fileInput} type="file" multiple accept="image/*,video/mp4,video/webm" className="sr-only" aria-label="Chọn ảnh hoặc video" onChange={(e) => onFiles(e.target.files)} />

        {trade && (
          <div className="grid gap-2 sm:grid-cols-2">
            <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={120} placeholder={mode === 'pet' ? 'Tên / giống thú cưng (VD: Corgi đực)' : 'Tên sản phẩm'} aria-label="Tên" className={field} />
            <input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Giá bán (đ)" aria-label="Giá bán" className={field} />
          </div>
        )}

        {mode === 'pet' && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Thông tin kèm theo">
            {petTags.map((t) => {
              const on = tags.includes(t);
              return <button key={t} type="button" aria-pressed={on} onClick={() => setTags((p) => (on ? p.filter((x) => x !== t) : [...p, t]))} className={cn('rounded-full border px-3 py-1 text-xs font-semibold transition', on ? 'btn-neon border-transparent' : 'glass border-white/20')}>✔ {t}</button>;
            })}
          </div>
        )}

        {mode === 'poll' && (
          <div className="space-y-2">
            {options.map((o, i) => (
              <div key={i} className="flex items-center gap-2">
                <input value={o} onChange={(e) => setOptions((p) => p.map((x, j) => (j === i ? e.target.value : x)))} maxLength={120} placeholder={`Lựa chọn ${i + 1}`} aria-label={`Lựa chọn ${i + 1}`} className={field} />
                {options.length > 2 && <button type="button" onClick={() => setOptions((p) => p.filter((_, j) => j !== i))} aria-label="Xóa lựa chọn" className="rounded-full p-2 hover:bg-white/15"><Trash2 className="h-4 w-4" /></button>}
              </div>
            ))}
            {options.length < 6 && <button type="button" onClick={() => setOptions((p) => [...p, ''])} className="flex items-center gap-1.5 text-xs font-semibold text-brand-200 hover:underline"><Plus className="h-4 w-4" />Thêm lựa chọn</button>}
          </div>
        )}

        {showMedia && (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {images.map((src) => (
                <div key={src} className="relative h-20 w-20 overflow-hidden rounded-xl">
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setImages((p) => p.filter((x) => x !== src))} aria-label="Xóa ảnh" className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#ffffffe6] text-rose-600 shadow"><X className="h-3 w-3" /></button>
                </div>
              ))}
              {video && (
                <div className="relative h-20 w-28 overflow-hidden rounded-xl bg-[#efe7ff]">
                  <video src={video} className="h-full w-full object-cover" muted />
                  <button type="button" onClick={() => setVideo('')} aria-label="Xóa video" className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#ffffffe6] text-rose-600 shadow"><X className="h-3 w-3" /></button>
                </div>
              )}
              {uploading && <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-white/40"><Loader2 className="h-5 w-5 animate-spin text-[#8b6cf6]" /></div>}
              {!uploading && (images.length < MAX_IMAGES || !video) && (
                <button type="button" onClick={() => fileInput.current?.click()} className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#d9c8ff] text-[11px] font-semibold text-brand-200 hover:bg-white/30">
                  <Plus className="h-5 w-5" />Thêm
                </button>
              )}
            </div>
            <p className="text-[11px] text-brand-100/70">Tối đa {MAX_IMAGES} ảnh (JPG, PNG, WEBP, GIF) và 1 video MP4/WebM dưới 25MB.</p>
          </div>
        )}

        {!trade && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Chủ đề bài viết">
            <span className="text-xs font-semibold text-brand-100/80">Chủ đề:</span>
            {topicOptions.map((c) => (
              <button key={c.key} type="button" aria-pressed={category === c.key} onClick={() => setCategory(c.key)} className={cn('rounded-full border px-2.5 py-1 text-[11px] font-semibold transition', category === c.key ? 'btn-neon border-transparent' : 'glass border-white/20')}>{c.emoji} {c.label}</button>
            ))}
          </div>
        )}
      </form>
    </GlassCard>
  );
}
