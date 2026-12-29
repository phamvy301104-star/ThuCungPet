import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/format';

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  const window_: (number | '…')[] = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) window_.push(p);
    else if (window_[window_.length - 1] !== '…') window_.push('…');
  }
  const btn = 'flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-sm font-semibold transition';
  return (
    <nav className="flex items-center justify-center gap-1.5" aria-label="Phân trang">
      <button className={cn(btn, 'glass disabled:opacity-40')} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Trang trước">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {window_.map((p, i) =>
        p === '…' ? (
          <span key={`e${i}`} className="px-1 opacity-60">…</span>
        ) : (
          <button key={p} onClick={() => onChange(p)} className={cn(btn, p === page ? 'btn-neon' : 'glass hover:bg-white/20')} aria-current={p === page ? 'page' : undefined}>
            {p}
          </button>
        ),
      )}
      <button className={cn(btn, 'glass disabled:opacity-40')} disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Trang sau">
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
