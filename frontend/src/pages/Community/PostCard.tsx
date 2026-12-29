import { useState, type FormEvent } from 'react';
import { BadgeCheck, Camera, Heart, Image as ImageIcon, MessageCircle, MoreHorizontal, Send, Share2, ShoppingCart, Smile, ThumbsUp } from 'lucide-react';
import { postsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { PetArt } from '@/components/ui';
import { cn, formatMoney, timeAgo } from '@/lib/format';
import { postCategories } from '@/lib/constants';
import type { Post, PollOption } from '@/types';

const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}K` : String(n));

/** 1 image = full width; 2 = side by side; 3+ = one large + up to two stacked, with a "+N" overlay for extras. */
function Gallery({ images }: { images: string[] }) {
  if (images.length === 1) return <img src={images[0]} alt="" className="block max-h-[28rem] w-full rounded-2xl object-cover" loading="lazy" />;
  if (images.length === 2) {
    return <div className="grid grid-cols-2 gap-1 overflow-hidden rounded-2xl">{images.map((src) => <img key={src} src={src} alt="" className="aspect-square w-full object-cover" loading="lazy" />)}</div>;
  }
  const extra = images.length - 3;
  return (
    <div className="grid grid-cols-3 grid-rows-2 gap-1 overflow-hidden rounded-2xl">
      <img src={images[0]} alt="" className="col-span-2 row-span-2 h-full w-full object-cover" loading="lazy" />
      <img src={images[1]} alt="" className="h-full w-full object-cover" loading="lazy" />
      <div className="relative">
        <img src={images[2]} alt="" className="h-full w-full object-cover" loading="lazy" />
        {extra > 0 && <span className="absolute inset-0 flex items-center justify-center bg-[#2a1f6b]/45 text-xl font-bold text-[#ffffff]">+{extra}</span>}
      </div>
    </div>
  );
}

function PollBlock({ post, onNeedLogin, onChange }: { post: Post; onNeedLogin: () => void; onChange: (poll: { options: PollOption[] }) => void }) {
  const user = useAuth((s) => s.user);
  const options = post.poll!.options;
  const total = options.reduce((n, o) => n + o.votes.length, 0);

  const vote = async (index: number) => {
    if (!user) return onNeedLogin();
    try {
      const res = await postsApi.vote(post._id, index);
      onChange(res.poll);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div className="space-y-2" role="group" aria-label="Thăm dò ý kiến">
      {options.map((o, i) => {
        const mine = !!user && o.votes.includes(user.id);
        const pct = total ? Math.round((o.votes.length / total) * 100) : 0;
        return (
          <button key={o._id} type="button" onClick={() => vote(i)} aria-pressed={mine} className={cn('relative w-full overflow-hidden rounded-xl border px-3 py-2 text-left text-[13px] font-semibold transition', mine ? 'border-[#a78bfa]' : 'border-[#e6dcff] hover:border-[#c9b6ff]')}>
            <span className="absolute inset-y-0 left-0 bg-[#e8dfff] transition-all" style={{ width: `${pct}%` }} />
            <span className="relative flex items-center justify-between gap-2"><span>{mine && '✔ '}{o.text}</span><span className="text-xs text-slate-500">{pct}% · {o.votes.length}</span></span>
          </button>
        );
      })}
      <p className="text-[11px] text-slate-500">{total} lượt bình chọn · bấm lại lựa chọn của bạn để bỏ chọn</p>
    </div>
  );
}

export const Avatar = ({ name, src, className }: { name: string; src?: string; className?: string }) =>
  src ? (
    <img src={src} alt="" className={cn('h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-white', className)} />
  ) : (
    <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 font-bold text-white', className)}>{name.charAt(0).toUpperCase()}</span>
  );

export function PostCard({ post: initial, onNeedLogin }: { post: Post; onNeedLogin: () => void }) {
  const user = useAuth((s) => s.user);
  const [post, setPost] = useState(initial);
  const [showComments, setShowComments] = useState(initial.comments.length > 0);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const liked = !!user && post.likes.includes(user.id);
  const cat = postCategories.find((c) => c.key === post.category);
  const trade = post.category === 'trade';
  const likeTotal = post.likes.length + post.extraLikes;
  const commentTotal = post.comments.length + post.extraComments;
  const meta = [timeAgo(post.createdAt), post.groupName || `${cat?.emoji ?? ''} ${cat?.label ?? ''}`].join(' · ');

  const like = async () => {
    if (!user) return onNeedLogin();
    setPost((p) => ({ ...p, likes: liked ? p.likes.filter((l) => l !== user.id) : [...p.likes, user.id] }));
    try {
      await postsApi.like(post._id);
    } catch {
      setPost(initial);
      toast.error('Không thể thích bài viết');
    }
  };

  const comment = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return onNeedLogin();
    if (!text.trim()) return;
    setSending(true);
    try {
      const c = await postsApi.comment(post._id, text.trim());
      setPost((p) => ({ ...p, comments: [...p.comments, c] }));
      setText('');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const share = async () => {
    try {
      await navigator.clipboard?.writeText(`${location.origin}/cong-dong#${post._id}`);
      const r = await postsApi.share(post._id);
      setPost((p) => ({ ...p, shares: r.shares }));
      toast.success('Đã sao chép liên kết bài viết');
    } catch {
      toast.error('Không thể chia sẻ');
    }
  };

  const action = 'flex items-center justify-center gap-1.5 rounded-xl py-2 text-[13px] font-semibold text-slate-600 transition hover:bg-brand-50';

  return (
    <article id={post._id} className="glass-light flex flex-col gap-3 rounded-3xl p-4">
      <header className="flex items-center gap-3">
        <Avatar name={post.author.name} src={post.author.avatar} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="flex items-center gap-1 text-[15px] font-bold">{post.author.name}{post.author.verified && <BadgeCheck className="h-4 w-4 fill-brand-600 text-white" />}</p>
          <p className="text-[11px] text-slate-500">{meta}</p>
        </div>
        <button aria-label="Tùy chọn" onClick={() => toast.info('Tùy chọn bài viết sắp ra mắt')} className="rounded-full p-1.5 text-slate-500 hover:bg-brand-50"><MoreHorizontal className="h-5 w-5" /></button>
      </header>

      <p className="whitespace-pre-line text-[13.5px] leading-relaxed">{post.content}</p>

      {post.video && <video src={post.video} controls preload="metadata" className="max-h-96 w-full rounded-2xl bg-black/5 object-contain" />}

      {post.images.length > 0 ? (
        <Gallery images={post.images} />
      ) : post.emoji && !post.video ? (
        <PetArt emoji={post.emoji} className="h-36 rounded-2xl" size="text-7xl" />
      ) : null}

      {post.poll && post.poll.options.length > 0 && <PollBlock post={post} onNeedLogin={onNeedLogin} onChange={(poll) => setPost((p) => ({ ...p, poll }))} />}

      {trade && (
        <div className="space-y-2">
          {post.petLabel && <p className="text-sm font-bold">{post.petLabel}</p>}
          {post.price !== undefined && <p className="text-sm">Giá: <b className="text-base text-pink-600">{formatMoney(post.price)}</b></p>}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.tags.map((t, i) => <span key={t} className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold', i === 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700')}>✔ {t}</span>)}
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><span className="flex -space-x-1"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500 text-white"><ThumbsUp className="h-3 w-3" /></span><span className="flex h-5 w-5 items-center justify-center rounded-full bg-pink-500 text-white"><Heart className="h-3 w-3 fill-white" /></span></span>{compact(likeTotal)}</span>
        <span>{commentTotal} bình luận · {post.shares + post.extraShares} lượt chia sẻ</span>
      </div>

      <div className="grid grid-cols-3 gap-1 border-y border-brand-100 py-1">
        <button onClick={like} aria-pressed={liked} className={cn(action, liked && 'text-pink-600')}><ThumbsUp className={cn('h-4 w-4', liked && 'fill-pink-500')} />Thích</button>
        <button onClick={() => setShowComments((v) => !v)} className={action}><MessageCircle className="h-4 w-4" />Bình luận</button>
        <button onClick={share} className={action}><Share2 className="h-4 w-4" />Chia sẻ</button>
      </div>

      {trade ? (
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => toast.success('Đã gửi yêu cầu đặt mua 🛒')} className="flex items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-white py-2 text-sm font-semibold shadow-sm hover:bg-brand-50"><ShoppingCart className="h-4 w-4" />Đặt mua</button>
          <button onClick={() => toast.info('Đã mở trò chuyện với người bán 💬')} className="btn-neon flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold"><MessageCircle className="h-4 w-4" />Nhắn tin</button>
        </div>
      ) : (
        post.category === 'cat' || post.category === 'dog' ? (
          <button onClick={() => toast.info('Đã mở trò chuyện với người bán 💬')} className="btn-neon -mt-1 flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold"><MessageCircle className="h-4 w-4" />Liên hệ người bán</button>
        ) : null
      )}

      {showComments && (
        <div className="space-y-2.5">
          {post.comments.map((c) => (
            <div key={c._id} className="flex gap-2.5">
              <Avatar name={c.author.name} src={c.author.avatar} className="h-8 w-8 text-xs" />
              <div className="min-w-0">
                <div className="rounded-2xl bg-brand-50 px-3 py-2 text-[13px]">
                  <p className="text-xs font-bold">{c.author.name}{c.author._id === post.author._id && <span className="ml-1.5 rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">Tác giả</span>}</p>
                  <p>{c.content}</p>
                </div>
                <p className="mt-0.5 pl-2 text-[10px] text-slate-500">{timeAgo(c.createdAt)} · <button className="font-semibold hover:underline">Thích</button> · <button className="font-semibold hover:underline">Trả lời</button></p>
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={comment} className="flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3 py-1.5">
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder={user ? 'Viết bình luận...' : 'Đăng nhập để bình luận'} aria-label="Viết bình luận" onFocus={() => !user && onNeedLogin()} className="min-w-0 flex-1 bg-transparent text-[13px] outline-none" />
        <Smile className="h-4 w-4 shrink-0 text-slate-400" /><Camera className="h-4 w-4 shrink-0 text-slate-400" /><ImageIcon className="h-4 w-4 shrink-0 text-slate-400" />
        <button type="submit" disabled={sending} aria-label="Gửi" className="text-brand-600 disabled:opacity-50"><Send className="h-4 w-4" /></button>
      </form>
    </article>
  );
}
