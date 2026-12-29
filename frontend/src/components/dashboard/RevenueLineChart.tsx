import { formatCompact, formatMoney } from '@/lib/format';
import type { RevenuePoint } from '@/types';

/** Lightweight SVG line+area chart (no external chart library needed). */
export function RevenueLineChart({ data }: { data: RevenuePoint[] }) {
  const max = Math.max(1, ...data.map((d) => d.total));
  const w = 100;
  const h = 40;
  const stepX = data.length > 1 ? w / (data.length - 1) : 0;
  const points = data.map((d, i) => ({ ...d, x: i * stepX, y: h - (d.total / max) * (h - 4) - 2 }));
  const line = points.map((p) => `${p.x},${p.y}`).join(' ');
  const area = `0,${h} ${line} ${w},${h}`;
  const last = points[points.length - 1];

  if (data.every((d) => d.total === 0)) {
    return <p className="py-10 text-center text-sm text-brand-100/70">Chưa có doanh thu trong giai đoạn này.</p>;
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        {last && (
          <div
            className="glass-strong pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+10px)] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold shadow-lg"
            style={{ left: `${(last.x / w) * 100}%`, top: `${(last.y / h) * 100}%` }}
          >
            {last.label}<br />{formatMoney(last.total)}
          </div>
        )}
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-48 w-full overflow-visible">
          <defs>
            <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(167,139,250,0.4)" />
              <stop offset="100%" stopColor="rgba(167,139,250,0)" />
            </linearGradient>
          </defs>
          <polygon points={area} fill="url(#revFill)" />
          <polyline points={line} fill="none" stroke="#8b6cf6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {points.map((p) => (
            <circle key={p.key} cx={p.x} cy={p.y} r="1.8" fill="#fff" stroke="#a578fb" strokeWidth="1" vectorEffect="non-scaling-stroke">
              <title>{`${p.label}: ${formatMoney(p.total)} · ${p.orders} đơn`}</title>
            </circle>
          ))}
        </svg>
      </div>
      <div className="flex justify-between text-[11px] text-brand-100/70">
        {data.map((d) => <span key={d.key}>{d.label}{d.total > 0 && <span className="hidden sm:inline"> · {formatCompact(d.total)}</span>}</span>)}
      </div>
    </div>
  );
}
