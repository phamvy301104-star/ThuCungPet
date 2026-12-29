import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Heart, MapPin, MessageCircle, PawPrint } from 'lucide-react';
import { petsApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { Badge, Button, GlassCard, PetArt, Skeleton } from '@/components/ui';
import { Reveal } from '@/components/animations';
import { ErrorNote } from '@/components/common/ErrorNote';
import { speciesOptions } from '@/lib/constants';
import { cn, formatAge, formatMoney, genderLabel } from '@/lib/format';

export default function PetDetail() {
  const { id } = useParams();
  const { data: pet, loading, error, reload } = useApi(() => petsApi.get(id!), [id]);
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const [favorited, setFavorited] = useState(false);

  if (error) return <ErrorNote onRetry={reload} />;
  if (loading || !pet) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Skeleton className="aspect-square" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const speciesLabel = speciesOptions.find((s) => s.key === pet.species)?.label ?? pet.species;

  const needLogin = () => {
    toast.info('Vui lòng đăng nhập để tiếp tục');
    navigate('/dang-nhap', { state: { from: `/thu-cung/${pet._id}` } });
  };

  const toggleFavorite = async () => {
    if (!user) return needLogin();
    try {
      const r = await petsApi.favorite(pet._id);
      setFavorited(r.favorited);
      toast.success(r.favorited ? 'Đã thêm vào yêu thích 💜' : 'Đã bỏ yêu thích');
    } catch {
      toast.error('Không thể cập nhật yêu thích');
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/thu-cung" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-800 hover:underline"><ArrowLeft className="h-4 w-4" />Quay lại danh sách thú cưng</Link>
      <Reveal>
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <GlassCard variant="light" padded={false} className="overflow-hidden">
            <PetArt emoji={pet.emoji} image={pet.image} alt={pet.name} className="aspect-square" size="text-9xl" />
          </GlassCard>
          <GlassCard variant="strong" className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="violet">{speciesLabel}</Badge>
              {pet.featured && <Badge tone="pink">Nổi bật</Badge>}
              {pet.verified && <Badge tone="green">Đã xác minh</Badge>}
            </div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">{pet.name}</h1>
            <p className="text-sm text-white/85">{pet.breed && `${pet.breed} · `}{formatAge(pet.ageMonths)} · {genderLabel[pet.gender]}</p>
            <p className="flex items-center gap-1.5 text-sm text-white/85"><MapPin className="h-4 w-4" />{pet.location}</p>
            <p className="text-3xl font-black text-pink-300">{formatMoney(pet.price)}</p>
            <p className="text-sm leading-relaxed text-white/85">{pet.description || 'Chưa có mô tả chi tiết.'}</p>

            <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3">
              {pet.sellerAvatar ? (
                <img src={pet.sellerAvatar} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
              ) : (
                <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white', 'bg-gradient-to-br from-brand-400 to-brand-600')}><PawPrint className="h-5 w-5" fill="currentColor" /></span>
              )}
              <div className="min-w-0 leading-tight">
                <p className="flex items-center gap-1 truncate text-sm font-bold">{pet.sellerName}{pet.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-brand-300" />}</p>
                <p className="text-xs text-white/70"><span className="text-amber-300">★</span> <b>{pet.sellerRating.toFixed(1)}</b> ({pet.sellerReviews} đánh giá) · {pet.sellerType === 'shop' ? 'Shop uy tín' : 'Người bán cá nhân'}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button icon={<MessageCircle className="h-4 w-4" />} onClick={() => toast.info(`Đã gửi yêu cầu liên hệ tới ${pet.sellerName} 💬`)}>Liên hệ người bán</Button>
              <Button variant="glass" icon={<Heart className={favorited ? 'h-4 w-4 fill-pink-400 text-pink-400' : 'h-4 w-4'} />} onClick={toggleFavorite}>Yêu thích</Button>
            </div>
          </GlassCard>
        </div>
      </Reveal>
    </div>
  );
}
