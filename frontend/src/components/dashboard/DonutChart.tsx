import type { CategoryBreakdown } from '@/types';

const palette = ['#a78bfa', '#7dd3fc', '#f9a8d4', '#fcd34d', '#86efac', '#fca5a5', '#93c5fd'];

interface Props {
  items: CategoryBreakdown[];
  total: number;
  totalLabel: string;
  labelFor: (key: string) => string;
}

/** Lightweight SVG donut chart built from stroke-dasharray segments (no external chart library needed). */
export function DonutChart({ items, total, totalLabel, labelFor }: Props) {
  const size = 132;
  const stroke = 18;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;

  if (!items.length) return <p className="py-10 text-center text-sm text-brand-100/70">Chưa có dữ liệu để thống kê.</p>;

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative shrink-0">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(139,108,246,0.1)" strokeWidth={stroke} />
          {items.map((it, i) => {
            const len = (it.percent / 100) * c;
            const el = (
              <circle key={it.key} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={palette[i % palette.length]} strokeWidth={stroke} strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset}>
                <title>{`${labelFor(it.key)}: ${it.percent}%`}</title>
              </circle>
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
          <span className="text-2xl font-extrabold">{total}</span>
          <span className="text-[11px] text-brand-100/70">{totalLabel}</span>
        </div>
      </div>
      <ul className="flex-1 space-y-2 text-sm">
        {items.map((it, i) => (
          <li key={it.key} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 truncate"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: palette[i % palette.length] }} />{labelFor(it.key)}</span>
            <b className="shrink-0">{it.percent}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
