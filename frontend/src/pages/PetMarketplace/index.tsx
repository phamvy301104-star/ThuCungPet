import { useCallback, useEffect, useMemo, useState } from 'react';
import { Clock, ClipboardList, Heart, LayoutGrid, Map as MapIcon, MapPin, PawPrint, Plus, Search, Star, Store, Navigation } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { petsApi, type PetQuery } from '@/services';
import { useApi } from '@/hooks/useApi';
import { useDebounced } from '@/hooks/useDebounced';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { Chip, EmptyState, GlassCard, Pagination, Skeleton } from '@/components/ui';
import { RevealGroup, RevealItem } from '@/components/animations';
import { ErrorNote } from '@/components/common/ErrorNote';
import { speciesOptions } from '@/lib/constants';
import { cn } from '@/lib/format';
import { MarketHero, NewbieCard } from './MarketHero';
import { PetCard } from './PetCard';
import { PostPetModal } from './PostPetModal';
import type { PetListing } from '@/types';

type View = 'all' | 'post' | 'near' | 'featured' | 'favorites' | 'mine' | 'history';

const views: { key: View; label: string; icon: typeof LayoutGrid }[] = [
  { key: 'all', label: 'Mua bán thú cưng', icon: Store },
  { key: 'post', label: 'Đăng bán thú cưng', icon: Plus },
  { key: 'mine', label: 'Tin đăng của tôi', icon: ClipboardList },
  { key: 'near', label: 'Thú cưng gần bạn', icon: MapPin },
  { key: 'featured', label: 'Thú cưng nổi bật', icon: Star },
  { key: 'favorites', label: 'Yêu thích', icon: Heart },
  { key: 'history', label: 'Lịch sử giao dịch', icon: Clock },
];

const priceRanges: Record<string, [number?, number?]> = {
  '': [], lt5: [undefined, 5_000_000], '5-10': [5_000_000, 10_000_000], '10-15': [10_000_000, 15_000_000], gt15: [15_000_000, undefined],
};
const breeds = ['Poodle', 'Corgi', 'Golden Retriever', 'Samoyed', 'British Shorthair', 'Maine Coon', 'Holland Lop', 'Lovebird'];
const selectCls = 'field appearance-none rounded-xl py-2 pl-3 pr-8 text-xs font-semibold';

export default function PetMarketplace() {
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [view, setView] = useState<View>(params.get('xem') === 'favorites' ? 'favorites' : 'all');
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [species, setSpecies] = useState('all');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [price, setPrice] = useState('');
  const [source, setSource] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [postOpen, setPostOpen] = useState(false);
  const q = useDebounced(search);

  const query: PetQuery = useMemo(() => {
    const [minPrice, maxPrice] = priceRanges[price];
    return {
      q: q || undefined, location: location || undefined, species: species === 'all' ? undefined : species, breed: breed || undefined, maxAge: age ? Number(age) : undefined,
      gender: gender || undefined, minPrice, maxPrice, sort, page, limit: 8,
      featured: view === 'featured' || undefined, sellerType: source || undefined,
    };
  }, [q, location, species, breed, age, gender, price, source, sort, page, view]);

  useEffect(() => setPage(1), [q, location, species, breed, age, gender, price, source, sort, view]);

  const pets = useApi(() => petsApi.list(query), [JSON.stringify(query)]);
  const favs = useApi(() => (user ? petsApi.favorites() : Promise.resolve([] as PetListing[])), [user?.id]);
  const mine = useApi(() => (user ? petsApi.mine() : Promise.resolve([] as PetListing[])), [user?.id]);
  const favIds = useMemo(() => new Set((favs.data ?? []).map((p) => p._id)), [favs.data]);

  const needLogin = useCallback(() => {
    toast.info('Vui lòng đăng nhập để tiếp tục');
    navigate('/dang-nhap', { state: { from: '/thu-cung' } });
  }, [navigate]);

  const toggleFav = useCallback(async (id: string) => {
    if (!user) return needLogin();
    try {
      const r = await petsApi.favorite(id);
      toast.success(r.favorited ? 'Đã thêm vào yêu thích 💜' : 'Đã bỏ yêu thích');
      favs.reload();
    } catch {
      toast.error('Không thể cập nhật yêu thích');
    }
  }, [user, needLogin, favs]);

  const contact = (p: PetListing) => toast.info(`Đã gửi yêu cầu liên hệ tới ${p.sellerName} 💬`);
  const openPost = () => (user ? setPostOpen(true) : needLogin());

  const pick = (v: View) => {
    if (v === 'post') return openPost();
    if (v === 'mine' && !user) return needLogin();
    if (v === 'history') return user ? navigate('/tong-quan') : needLogin();
    if (v === 'near') {
      setLocation(user?.address?.includes('Hà Nội') ? 'Hà Nội' : 'Hồ Chí Minh');
      return setView('all');
    }
    setView(v);
  };

  const list = view === 'favorites' ? (favs.data ?? []) : view === 'mine' ? (mine.data ?? []) : pets.data?.items ?? [];
  const localView = view === 'favorites' || view === 'mine';
  const stats = pets.data?.stats;
  const speciesCount = (key: string) => (key === 'all' ? stats?.total : stats?.species[key]);

  return (
    <div className="space-y-5">
      <MarketHero total={stats?.total ?? 0} likes={stats?.likes ?? 0} onPost={openPost} />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[210px_1fr]">
        <aside className="space-y-4 lg:sticky lg:top-24">
          <GlassCard padded={false} className="p-3">
            <p className="mb-2 flex items-center gap-2 px-2 pt-1 font-bold"><PawPrint className="h-5 w-5" fill="currentColor" /> Thú cưng</p>
            <nav className="grid gap-1" aria-label="Danh mục thú cưng">
              {views.map((v) => (
                <button key={v.key} onClick={() => pick(v.key)} aria-current={view === v.key}
                  className={cn('flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold transition', view === v.key ? 'btn-neon' : 'hover:bg-white/15')}>
                  <v.icon className="h-4 w-4" /> {v.label}
                </button>
              ))}
            </nav>
          </GlassCard>
          <NewbieCard />
        </aside>

        <section className="min-w-0 space-y-4">
          <GlassCard className="space-y-3" variant="strong">
            <div className="grid gap-2.5 md:grid-cols-[1fr_190px_auto]">
              <label className="relative block">
                <span className="sr-only">Tìm thú cưng</span>
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-100" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm theo giống, tên, mô tả (ví dụ: Poodle, Mèo Anh, Corgi...)" className="field rounded-full py-2.5 pl-10 text-sm" />
              </label>
              <label className="relative block">
                <span className="sr-only">Khu vực</span>
                <Navigation className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-100" />
                <select value={location} onChange={(e) => setLocation(e.target.value)} className={cn(selectCls, 'w-full rounded-full py-2.5 pl-9')}>
                  <option value="">Toàn quốc</option><option>Hồ Chí Minh</option><option>Hà Nội</option><option>Đà Nẵng</option><option>Cần Thơ</option>
                </select>
              </label>
              <button className="btn-neon rounded-full px-6 py-2.5 text-sm font-semibold" onClick={() => setPage(1)}>Tìm kiếm</button>
            </div>

            <div className="grid grid-cols-2 items-center gap-2 sm:grid-cols-3 xl:grid-cols-[repeat(6,1fr)_auto]">
              <select aria-label="Loại thú cưng" value={species} onChange={(e) => setSpecies(e.target.value)} className={selectCls}>
                <option value="all">Loại thú cưng</option>{speciesOptions.filter((s) => s.key !== 'all').map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
              <select aria-label="Giống" value={breed} onChange={(e) => setBreed(e.target.value)} className={selectCls}>
                <option value="">Giống</option>{breeds.map((b) => <option key={b}>{b}</option>)}
              </select>
              <select aria-label="Độ tuổi" value={age} onChange={(e) => setAge(e.target.value)} className={selectCls}>
                <option value="">Độ tuổi</option><option value="2">Đến 2 tháng</option><option value="3">Đến 3 tháng</option><option value="6">Đến 6 tháng</option><option value="12">Đến 1 tuổi</option>
              </select>
              <select aria-label="Khoảng giá" value={price} onChange={(e) => setPrice(e.target.value)} className={selectCls}>
                <option value="">Khoảng giá</option><option value="lt5">Dưới 5 triệu</option><option value="5-10">5 – 10 triệu</option><option value="10-15">10 – 15 triệu</option><option value="gt15">Trên 15 triệu</option>
              </select>
              <select aria-label="Giới tính" value={gender} onChange={(e) => setGender(e.target.value)} className={selectCls}>
                <option value="">Giới tính</option><option value="male">Đực</option><option value="female">Cái</option>
              </select>
              <select aria-label="Nguồn bán" value={source} onChange={(e) => setSource(e.target.value)} className={selectCls}>
                <option value="">Nguồn bán</option><option value="shop">Shop uy tín</option><option value="personal">Cá nhân</option>
              </select>
              <div className="col-span-2 flex items-center gap-2 sm:col-span-3 xl:col-span-1">
                <select aria-label="Sắp xếp" value={sort} onChange={(e) => setSort(e.target.value)} className={cn(selectCls, 'flex-1')}>
                  <option value="newest">Sắp xếp: Mới nhất</option><option value="priceAsc">Giá tăng dần</option><option value="priceDesc">Giá giảm dần</option>
                </select>
                <button aria-label="Dạng lưới" aria-pressed className="btn-neon flex h-9 w-9 items-center justify-center rounded-lg"><LayoutGrid className="h-4 w-4" /></button>
                <button aria-label="Dạng bản đồ" onClick={() => toast.info('Chế độ bản đồ sắp ra mắt 🗺️')} className="glass flex h-9 w-9 items-center justify-center rounded-lg"><MapIcon className="h-4 w-4" /></button>
              </div>
            </div>
          </GlassCard>

          <div className="-mx-1 -my-2 flex gap-2 overflow-x-auto px-1 py-2">
            {speciesOptions.map((s) => {
              const n = speciesCount(s.key);
              return (
                <Chip key={s.key} active={species === s.key} onClick={() => setSpecies(s.key)}>
                  <span>{s.emoji}</span>{s.label}{n !== undefined ? ` (${n.toLocaleString('vi-VN')})` : ''}
                </Chip>
              );
            })}
          </div>

          {pets.error && !localView ? (
            <ErrorNote onRetry={pets.reload} />
          ) : pets.loading && !localView ? (
            <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-60" />)}</div>
          ) : list.length === 0 ? (
            <EmptyState title="Không tìm thấy thú cưng phù hợp" hint={view === 'favorites' ? 'Hãy bấm ❤ ở thú cưng bạn thích để lưu lại.' : view === 'mine' ? 'Bạn chưa đăng tin bán nào. Bấm "Đăng bán thú cưng" để bắt đầu.' : 'Thử đổi bộ lọc hoặc từ khóa tìm kiếm.'} />
          ) : (
            <RevealGroup key={JSON.stringify(query) + view} className="grid grid-cols-2 gap-3.5 xl:grid-cols-4" stagger={0.05}>
              {list.map((p) => (
                <RevealItem key={p._id} className="h-full"><PetCard pet={p} favorited={favIds.has(p._id)} onFavorite={toggleFav} onContact={contact} showApproval={view === 'mine'} /></RevealItem>
              ))}
            </RevealGroup>
          )}

          {!localView && pets.data && (
            <div className="flex flex-col items-center justify-between gap-2 text-xs text-ink-800 sm:flex-row">
              <p>Hiển thị {pets.data.items.length ? `1 – ${pets.data.items.length}` : 0} trong {pets.data.total.toLocaleString('vi-VN')} kết quả</p>
              <Pagination page={pets.data.page} pages={pets.data.pages} onChange={setPage} />
              <span className="hidden w-32 sm:block" />
            </div>
          )}
        </section>
      </div>
      <PostPetModal open={postOpen} onClose={() => setPostOpen(false)} onCreated={() => { pets.reload(); mine.reload(); }} />
    </div>
  );
}
