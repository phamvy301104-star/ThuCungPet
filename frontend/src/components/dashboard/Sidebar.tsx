import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronDown, PawPrint, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/format';
import { dashboardNavFor, isNavGroup, type DashboardNavGroup, type DashboardNavLeaf } from './dashboardNav';
import type { Role } from '@/types';

const linkBase = 'group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors';

function NavLeaf({ to, label, icon: Icon, end, onNavigate }: DashboardNavLeaf & { onNavigate: () => void }) {
  return (
    <NavLink to={to} end={end} onClick={onNavigate} className={({ isActive }) => cn(linkBase, isActive ? 'text-brand-700' : 'text-white/75 hover:bg-white/10 hover:text-white')}>
      {({ isActive }) => (
        <>
          {isActive && <motion.span layoutId="dash-nav-pill" className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-r from-[#f1eaff] to-[#e2d6ff] shadow-[0_4px_14px_rgba(139,108,246,0.18)] ring-1 ring-white/80" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
          <Icon className="h-[18px] w-[18px] shrink-0" />
          <span className="truncate">{label}</span>
        </>
      )}
    </NavLink>
  );
}

function NavGroupItem({ entry, onNavigate }: { entry: DashboardNavGroup; onNavigate: () => void }) {
  const location = useLocation();
  const childActive = entry.children.some((c) => location.pathname === c.to || location.pathname.startsWith(`${c.to}/`));
  const [open, setOpen] = useState(childActive);
  const Icon = entry.icon;
  return (
    <div>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className={cn(linkBase, 'w-full', childActive ? 'text-white' : 'text-white/75 hover:bg-white/10 hover:text-white')}>
        <Icon className="h-[18px] w-[18px] shrink-0" />
        <span className="flex-1 truncate text-left">{entry.label}</span>
        <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="ml-4 mt-1 space-y-1 border-l border-white/15 pl-3">
          {entry.children.map((c) => <NavLeaf key={c.to} {...c} onNavigate={onNavigate} />)}
        </div>
      )}
    </div>
  );
}

interface SidebarProps {
  role: Role;
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ role, open, onClose }: SidebarProps) {
  const nav = dashboardNavFor(role);

  const content = (
    <div className="flex h-full flex-col gap-1 overflow-y-auto px-3 py-5">
      <div className="mb-4 flex items-center justify-between px-2">
        <span className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#b9a2ff] to-[#8b6cf6] shadow-[0_6px_16px_rgba(139,108,246,0.3)]">
            <PawPrint className="h-6 w-6 text-[#ffffff]" fill="currentColor" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-white">PetCare</span>
        </span>
        <button type="button" onClick={onClose} aria-label="Đóng menu" className="rounded-full p-2 hover:bg-white/10 lg:hidden"><X className="h-5 w-5" /></button>
      </div>

      <nav className="flex flex-1 flex-col gap-1" aria-label="Điều hướng bảng điều khiển">
        {nav.map((entry) => (isNavGroup(entry) ? <NavGroupItem key={entry.label} entry={entry} onNavigate={onClose} /> : <NavLeaf key={entry.to} {...entry} onNavigate={onClose} />))}
      </nav>

      {role !== 'user' && (
        <NavLink to="/tong-quan/ai-chatbot" onClick={onClose} className="glass-strong mt-3 block rounded-2xl p-4 text-left">
          <span className="mb-2 flex items-center gap-2 text-sm font-bold"><Sparkles className="h-4 w-4 text-brand-200" />PetCare AI</span>
          <p className="mb-3 text-xs text-white/75">Trợ lý quản lý thông minh</p>
          <span className="btn-neon block rounded-full px-3 py-1.5 text-center text-xs font-bold">Trò chuyện ngay</span>
        </NavLink>
      )}
    </div>
  );

  return (
    <>
      <aside className="glass-strong fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{content}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Đóng menu" className="absolute inset-0 bg-[#f4efff]/60 backdrop-blur-sm" onClick={onClose} />
          <aside className="glass-strong absolute inset-y-0 left-0 w-72 max-w-[82vw]">{content}</aside>
        </div>
      )}
    </>
  );
}
