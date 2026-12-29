import { motion } from 'framer-motion';
import { Bell, Menu, Search, ShoppingCart, X, ChevronDown, LogOut, LayoutDashboard, UserRound, ShieldCheck, Sparkles, ScanSearch, Heart } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/common/Logo';
import { cartCount, useCart } from '@/store/cart';
import { useAuth } from '@/store/auth';
import { cn } from '@/lib/format';
import { img } from '@/lib/assets';
import { toast } from '@/store/toast';

const links = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/dich-vu', label: 'Dịch vụ' },
  { to: '/thu-cung', label: 'Thú cưng' },
  { to: '/cua-hang', label: 'Cửa hàng' },
  { to: '/cong-dong', label: 'Cộng đồng' },
];

const aiLinks = [
  { to: '/ai-chat', label: 'Trợ lý AI', icon: Sparkles },
  { to: '/nhan-dien', label: 'Nhận diện thú cưng', icon: ScanSearch },
];

function useOutside(ref: React.RefObject<HTMLElement | null>, onOut: () => void) {
  useEffect(() => {
    const h = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && onOut();
    document.addEventListener('pointerdown', h);
    return () => document.removeEventListener('pointerdown', h);
  }, [ref, onOut]);
}

const pill = 'absolute -inset-0 -z-10 rounded-full bg-[#ffffff] shadow-[0_4px_14px_rgba(139,108,246,0.2)] ring-1 ring-[#e2d6ff]';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [aiMenu, setAiMenu] = useState(false);
  const [q, setQ] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const count = useCart((s) => cartCount(s.lines));
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const userRef = useRef<HTMLDivElement>(null);
  const aiRef = useRef<HTMLDivElement>(null);
  useOutside(userRef, () => setUserMenu(false));
  useOutside(aiRef, () => setAiMenu(false));

  useEffect(() => {
    setOpen(false);
    setUserMenu(false);
    setAiMenu(false);
  }, [pathname]);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim()) navigate(`/cua-hang?q=${encodeURIComponent(q.trim())}`);
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn('relative whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition-colors xl:px-3.5', isActive ? 'text-brand-700' : 'text-white/85 hover:text-white');

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div className={cn('mx-auto max-w-7xl rounded-full px-4 py-2 transition-all sm:px-5', scrolled ? 'glass-strong' : 'glass')}>
        <div className="flex items-center gap-3">
          <Logo />

          <nav className="ml-4 hidden items-center gap-0.5 lg:flex" aria-label="Điều hướng chính">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="nav-pill" className={pill} transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                    {l.label}
                  </>
                )}
              </NavLink>
            ))}
            <div className="relative" ref={aiRef}>
              <button onClick={() => setAiMenu((v) => !v)} className="flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-white/85 hover:text-white" aria-expanded={aiMenu}>
                AI <ChevronDown className={cn('h-4 w-4 transition', aiMenu && 'rotate-180')} />
              </button>
              {aiMenu && (
                <div className="glass-strong absolute left-0 top-full mt-2 w-56 rounded-2xl p-2">
                  {aiLinks.map((a) => (
                    <Link key={a.to} to={a.to} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/15">
                      <a.icon className="h-4 w-4 text-brand-200" /> {a.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <NavLink to="/lien-he" className={linkClass}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="nav-pill" className={pill} transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                  Liên hệ
                </>
              )}
            </NavLink>
          </nav>

          <form onSubmit={submit} className="ml-auto hidden max-w-[17rem] flex-1 xl:block">
            <label className="relative block">
              <span className="sr-only">Tìm kiếm</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm dịch vụ, thú cưng, sản phẩm..." className="field rounded-full py-2 pr-10 text-sm" />
              <button type="submit" aria-label="Tìm" className="absolute right-3 top-1/2 -translate-y-1/2 text-white"><Search className="h-4 w-4" /></button>
            </label>
          </form>

          <div className="ml-auto flex items-center gap-1.5 xl:ml-0">
            <Link to="/thu-cung?xem=favorites" aria-label="Yêu thích" className="hidden rounded-full p-2.5 hover:bg-white/15 sm:block"><Heart className="h-5 w-5" /></Link>
            <button onClick={() => toast.info('Chưa có thông báo mới 🐾')} aria-label="Thông báo" className="relative hidden rounded-full p-2.5 hover:bg-white/15 sm:block">
              <Bell className="h-5 w-5" />
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold">1</span>
            </button>
            <Link to="/gio-hang" aria-label={`Giỏ hàng (${count})`} className="relative rounded-full p-2.5 hover:bg-white/15">
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold">{count}</span>}
            </Link>

            {user ? (
              <div className="relative" ref={userRef}>
                <button onClick={() => setUserMenu((v) => !v)} className="flex items-center gap-1 rounded-full p-0.5 hover:bg-white/15" aria-expanded={userMenu} aria-label="Tài khoản">
                  <img src={user.avatar || img('community/av-composer.jpg')} alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-white/60" />
                </button>
                {userMenu && (
                  <div className="glass-strong absolute right-0 top-full mt-2 w-56 rounded-2xl p-2">
                    <div className="px-3 py-2 text-sm"><p className="font-bold">{user.name}</p><p className="truncate text-xs text-white/70">{user.email}</p></div>
                    <hr className="my-1 border-white/15" />
                    {[
                      { to: '/tong-quan', label: 'Tổng quan', icon: LayoutDashboard },
                      { to: '/ho-so', label: 'Hồ sơ cá nhân', icon: UserRound },
                      ...(user.role === 'admin' || user.role === 'staff' ? [{ to: '/quan-tri', label: 'Quản trị', icon: ShieldCheck }] : []),
                    ].map((i) => (
                      <Link key={i.to} to={i.to} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/15"><i.icon className="h-4 w-4 text-brand-200" />{i.label}</Link>
                    ))}
                    <button onClick={() => { logout(); toast.info('Đã đăng xuất'); navigate('/'); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-200 hover:bg-white/15"><LogOut className="h-4 w-4" />Đăng xuất</button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/dang-nhap" className="btn-neon whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold">Đăng nhập</Link>
            )}
            <button onClick={() => setOpen((v) => !v)} className="rounded-full p-2.5 hover:bg-white/15 lg:hidden" aria-label="Mở menu" aria-expanded={open}>
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <motion.nav initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 grid gap-1 overflow-hidden border-t border-white/15 pt-3 lg:hidden" aria-label="Menu di động">
            {[...links, { to: '/lien-he', label: 'Liên hệ', end: false }, ...aiLinks].map((l) => (
              <NavLink key={l.to} to={l.to} end={'end' in l ? l.end : false} className={({ isActive }) => cn('rounded-2xl px-4 py-3 text-sm font-semibold', isActive ? 'bg-brand-500/60' : 'hover:bg-white/10')}>
                {l.label}
              </NavLink>
            ))}
            <form onSubmit={submit} className="mt-1">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm sản phẩm..." className="field rounded-full text-sm" />
            </form>
          </motion.nav>
        )}
      </div>
    </header>
  );
}
