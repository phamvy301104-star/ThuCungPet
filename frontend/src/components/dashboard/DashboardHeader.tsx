import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Home, LogOut, Menu, Search, UserRound } from 'lucide-react';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { img } from '@/lib/assets';
import { cn } from '@/lib/format';
import { NotificationBell } from './NotificationBell';

function useOutside(ref: React.RefObject<HTMLElement | null>, onOut: () => void) {
  useEffect(() => {
    const h = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && onOut();
    document.addEventListener('pointerdown', h);
    return () => document.removeEventListener('pointerdown', h);
  }, [ref, onOut]);
}

const roleLabel = { admin: 'Quản trị viên', staff: 'Nhân viên', user: 'Khách hàng' } as const;

export function DashboardHeader({ onMenu }: { onMenu: () => void }) {
  const { user, logout } = useAuth();
  const [q, setQ] = useState('');
  const [userMenu, setUserMenu] = useState(false);
  const navigate = useNavigate();
  const userRef = useRef<HTMLDivElement>(null);
  useOutside(userRef, () => setUserMenu(false));
  if (!user) return null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim()) navigate(`/cua-hang?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="glass sticky top-0 z-20 flex items-center gap-3 px-4 py-3 sm:px-6">
      <button type="button" onClick={onMenu} aria-label="Mở menu" className="rounded-full p-2 hover:bg-white/15 lg:hidden"><Menu className="h-5 w-5" /></button>

      <form onSubmit={submit} className="hidden max-w-sm flex-1 md:block">
        <label className="relative block">
          <span className="sr-only">Tìm kiếm</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm đơn hàng, khách hàng, thú cưng..." className="field rounded-full py-2 pr-10 text-sm" />
          <button type="submit" aria-label="Tìm" className="absolute right-3 top-1/2 -translate-y-1/2 text-white"><Search className="h-4 w-4" /></button>
        </label>
      </form>

      <div className="ml-auto flex items-center gap-1.5">
        <Link to="/" aria-label="Về trang chủ" className="hidden rounded-full p-2.5 hover:bg-white/15 sm:block"><Home className="h-5 w-5" /></Link>
        <NotificationBell />

        <div className="relative" ref={userRef}>
          <button type="button" onClick={() => setUserMenu((v) => !v)} aria-expanded={userMenu} aria-label="Tài khoản" className="flex items-center gap-2 rounded-full p-1 pr-3 hover:bg-white/15">
            <img src={user.avatar || img('community/av-composer.jpg')} alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-white/60" />
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-sm font-bold">{user.name}</span>
              <span className="block text-xs text-white/70">{roleLabel[user.role]}</span>
            </span>
            <ChevronDown className={cn('hidden h-4 w-4 transition sm:block', userMenu && 'rotate-180')} />
          </button>
          {userMenu && (
            <div className="glass-strong absolute right-0 top-full mt-2 w-52 rounded-2xl p-2">
              <Link to="/ho-so" onClick={() => setUserMenu(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/15"><UserRound className="h-4 w-4 text-brand-200" />Hồ sơ cá nhân</Link>
              <button type="button" onClick={() => { logout(); toast.info('Đã đăng xuất'); navigate('/'); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-200 hover:bg-white/15"><LogOut className="h-4 w-4" />Đăng xuất</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
