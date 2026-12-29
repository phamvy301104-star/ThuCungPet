import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PetArt } from '@/components/ui';
import { TiltCard } from '@/components/animations';
import { formatMoney } from '@/lib/format';
import type { Service } from '@/types';

interface Props {
  service: Service;
  imageOverride?: string;
  /** Renders the booking action button instead of the arrow link. */
  onBook?: (s: Service) => void;
}

export function ServiceCard({ service, imageOverride, onBook }: Props) {
  const navigate = useNavigate();
  return (
    <TiltCard className="h-full rounded-3xl" max={7}>
      <article className="glass-light flex h-full flex-col overflow-hidden rounded-3xl">
        <Link to={`/dich-vu/${service._id}`} className="contents" aria-label={`Xem chi tiết ${service.name}`}>
          <div className="aspect-[2.2/1] overflow-hidden">
            <PetArt emoji={service.icon} image={imageOverride ?? service.image} alt={service.name} className="h-full transition-transform duration-500 hover:scale-105" size="text-6xl" />
          </div>
          <div className="flex flex-1 flex-col gap-1 p-3.5">
            <h3 className="flex items-center gap-1.5 font-bold"><span className="text-brand-600">{service.icon}</span>{service.name}</h3>
            <p className="line-clamp-2 text-xs text-slate-500">{service.description}</p>
            <div className="mt-auto flex items-center justify-between pt-3">
              <p className="text-xs text-slate-500">Từ <b className="text-sm text-brand-700">{formatMoney(service.price)}</b></p>
              {onBook ? (
                <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); onBook(service); }} className="btn-neon rounded-xl px-3.5 py-1.5 text-xs font-semibold">Đặt lịch</button>
              ) : (
                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(`/dich-vu?dich-vu=${service._id}`); }}
                  aria-label={`Đặt lịch ${service.name}`}
                  className="btn-neon flex h-8 w-8 items-center justify-center rounded-lg"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </Link>
      </article>
    </TiltCard>
  );
}
