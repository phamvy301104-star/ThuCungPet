import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCircle2 } from 'lucide-react';
import { dashboardApi } from '@/services';
import { useApi } from '@/hooks/useApi';

const REFRESH_MS = 60_000;

/** Bell with a live list of items needing attention (role-scoped by the API). */
export function NotificationBell() {
  const { data, loading, error, reload } = useApi(() => dashboardApi.notifications(), []);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(reload, REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  const total = data?.reduce((n, i) => n + i.count, 0) ?? 0;

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => { setOpen((v) => !v); if (!open) reload(); }} aria-expanded={open} aria-label={total ? `Thông báo, ${total} mục mới` : 'Thông báo'} className="relative rounded-full p-2.5 hover:bg-white/15">
        <Bell className="h-5 w-5" />
        {total > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-[#ffffff]">{total > 99 ? '99+' : total}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 w-80 max-w-[85vw] rounded-2xl border border-[#e6dcff] bg-[#faf7ff] p-2 shadow-[0_18px_40px_rgba(110,80,200,0.22)]">
          <p className="px-3 py-2 text-sm font-bold">Thông báo</p>
          {loading && !data ? (
            <p role="status" className="px-3 py-6 text-center text-sm text-slate-500">Đang tải…</p>
          ) : error ? (
            <p role="alert" className="px-3 py-4 text-center text-sm text-rose-500">Không tải được thông báo. <button type="button" onClick={reload} className="font-semibold underline">Thử lại</button></p>
          ) : !data?.length ? (
            <p className="flex flex-col items-center gap-1 px-3 py-6 text-center text-sm text-slate-500"><CheckCircle2 className="h-6 w-6 text-emerald-500" />Bạn đã xử lý hết mọi việc 🐾</p>
          ) : (
            <ul className="max-h-80 space-y-1 overflow-y-auto">
              {data.map((n) => (
                <li key={n.id}>
                  <Link to={n.to} onClick={() => setOpen(false)} className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-white/30">
                    <span className="mt-0.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#efe7ff] px-1.5 text-xs font-bold text-[#6d4fd8]">{n.count}</span>
                    <span className="min-w-0 leading-tight"><span className="block text-sm font-semibold">{n.title}</span><span className="block text-xs text-slate-500">{n.detail}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
