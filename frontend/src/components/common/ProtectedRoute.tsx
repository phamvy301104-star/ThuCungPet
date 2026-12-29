import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '@/store/auth';
import type { Role } from '@/types';

export function ProtectedRoute({ children, role }: { children: ReactNode; role?: Role | Role[] }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="flex min-h-[50vh] items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-brand-300" /></div>;
  if (!user) return <Navigate to="/dang-nhap" replace state={{ from: location.pathname }} />;
  const allowed = role ? (Array.isArray(role) ? role.includes(user.role) : user.role === role) : true;
  if (!allowed) return <Navigate to="/" replace />;
  return <>{children}</>;
}
