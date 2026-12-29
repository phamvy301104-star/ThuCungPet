import { Heart, MapPin, MessageCircle, BadgeCheck, PawPrint } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PetArt } from '@/components/ui';
import { TiltCard } from '@/components/animations';
import { cn, formatAge, formatMoney, genderLabel } from '@/lib/format';
import type { PetListing } from '@/types';

interface Props {
  pet: PetListing;
  favorited: boolean;
  onFavorite: (id: string) => void;
  onContact: (pet: PetListing) => void;
  /** Shows the moderation state (own listings view). */
  showApproval?: boolean;
}

const reviews = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : String(n));
const approvalLabel = { pending: ['Chờ duyệt', 'bg-amber-50 text-amber-700'], rejected: ['Bị từ chối', 'bg-rose-50 text-rose-700'], approved: ['Đang hiển thị', 'bg-emerald-50 text-emerald-700'] } as const;

export function PetCard({ pet, favorited, onFavorite, onContact, showApproval }: Props) {
  const [apLabel, apTone] = approvalLabel[pet.approval ?? 'approved'];
  return (
    <TiltCard className="h-full rounded-3xl" max={6}>
      <article className="glass-light relative flex h-full flex-col overflow-hidden rounded-3xl">
        {showApproval && <span className={cn('absolute left-2 top-2 z-10 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow', apTone)}>{apLabel}</span>}
        <Link to={`/thu-cung/${pet._id}`} className="contents" aria-label={`Xem chi tiết ${pet.name}`}>
          <div className="relative overflow-hidden">
            <PetArt emoji={pet.emoji} image={pet.image} alt={pet.name} className="aspect-[2.83/1]" size="text-7xl" />
          </div>
          <div className="flex flex-1 flex-col gap-0.5 px-3 pb-3 pt-2">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-bold leading-tight">{pet.name}</h3>
              <p className="shrink-0 text-sm font-extrabold text-pink-600">{formatMoney(pet.price)}</p>
            </div>
            <p className="text-[11px] text-slate-500">{formatAge(pet.ageMonths)} · {genderLabel[pet.gender]}</p>
            <p className="flex items-center gap-1 text-[11px] text-slate-500"><MapPin className="h-3 w-3" />{pet.location}</p>
            <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
              <div className="flex min-w-0 items-center gap-2">
                {pet.sellerAvatar ? (
                  <img src={pet.sellerAvatar} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
                ) : (
                  <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white', 'bg-gradient-to-br from-brand-400 to-brand-600')}><PawPrint className="h-4 w-4" fill="currentColor" /></span>
                )}
                <div className="min-w-0 leading-tight">
                  <p className="flex items-center gap-1 truncate text-xs font-bold">{pet.sellerName}{pet.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-brand-600" />}</p>
                  <p className="text-[10px] text-slate-500"><span className="text-amber-500">★</span> <b>{pet.sellerRating.toFixed(1)}</b> ({reviews(pet.sellerReviews)} đánh giá)</p>
                </div>
              </div>
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onContact(pet); }}
                aria-label={`Nhắn tin cho ${pet.sellerName}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700 transition hover:bg-brand-200"
              >
                <MessageCircle className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Link>
        {/* Badge and heart are baked into the design photo; this button overlays the heart. */}
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onFavorite(pet._id); }}
          aria-pressed={favorited}
          aria-label={favorited ? 'Bỏ yêu thích' : 'Yêu thích'}
          className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full"
        >
          {favorited && <Heart className="h-4 w-4 fill-pink-500 text-pink-500" />}
        </button>
      </article>
    </TiltCard>
  );
}
