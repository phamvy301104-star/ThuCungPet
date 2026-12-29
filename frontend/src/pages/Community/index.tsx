import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { postsApi } from '@/services';
import { Button, Chip, EmptyState, Skeleton } from '@/components/ui';
import { ErrorNote } from '@/components/common/ErrorNote';
import { Reveal } from '@/components/animations';
import { toast } from '@/store/toast';
import { postCategories } from '@/lib/constants';
import { PostCard } from './PostCard';
import { PostComposer } from './Composer';
import { CommunityRail, CommunitySidebar } from './Rails';
import type { Post } from '@/types';

export default function Community() {
  const navigate = useNavigate();
  const [category, setCategory] = useState('all');
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const chips = useRef<HTMLDivElement>(null);

  const load = useCallback(async (cat: string, p: number) => {
    setLoading(true);
    setError(false);
    try {
      const res = await postsApi.list({ category: cat, page: p, limit: 6 });
      setPosts((prev) => (p === 1 ? res.items : [...prev, ...res.items]));
      setPages(res.pages);
      setPage(p);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(category, 1);
  }, [category, load]);

  const needLogin = () => {
    toast.info('Vui lòng đăng nhập để tương tác');
    navigate('/dang-nhap', { state: { from: '/cong-dong' } });
  };

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[250px_1fr] xl:grid-cols-[250px_1fr_320px]">
      <aside className="hidden lg:sticky lg:top-24 lg:block"><CommunitySidebar /></aside>

      <section className="min-w-0 space-y-3.5">
        <Reveal><PostComposer onNeedLogin={needLogin} onCreated={(p) => { if (p.status === 'approved') setPosts((prev) => [p, ...prev]); }} /></Reveal>
        <div className="flex items-center gap-2">
          <div ref={chips} className="-my-2 flex min-w-0 flex-1 gap-2 overflow-x-auto py-2" role="tablist" aria-label="Chủ đề">
            {postCategories.map((c) => <Chip key={c.key} active={category === c.key} onClick={() => setCategory(c.key)}><span>{c.emoji}</span>{c.label}</Chip>)}
          </div>
          <button aria-label="Cuộn tiếp" onClick={() => chips.current?.scrollBy({ left: 200, behavior: 'smooth' })} className="glass flex h-9 w-9 shrink-0 items-center justify-center rounded-full"><ChevronRight className="h-4 w-4" /></button>
        </div>

        {error ? <ErrorNote onRetry={() => load(category, 1)} />
          : loading && posts.length === 0 ? <div className="grid gap-4 xl:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-96" />)}</div>
          : posts.length === 0 ? <EmptyState title="Chưa có bài viết" hint="Hãy là người đầu tiên chia sẻ trong chủ đề này!" />
          : (
            <div className="grid items-start gap-4 xl:grid-cols-2">
              {posts.map((p) => <Reveal key={p._id}><PostCard post={p} onNeedLogin={needLogin} /></Reveal>)}
            </div>
          )}

        {page < pages && <div className="flex justify-center"><Button variant="glass" loading={loading} onClick={() => load(category, page + 1)}>Xem thêm bài viết</Button></div>}
      </section>

      <aside className="space-y-4 lg:col-span-2 xl:sticky xl:top-24 xl:col-span-1"><CommunityRail /></aside>
    </div>
  );
}
