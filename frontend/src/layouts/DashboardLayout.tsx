import { useState } from 'react';
import { AuroraBackground, PageTransition } from '@/components/animations';
import { ToastHost } from '@/components/ui';
import { useAuth } from '@/store/auth';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';

export function DashboardLayout() {
  const user = useAuth((s) => s.user)!;
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <AuroraBackground />
      <Sidebar role={user.role} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="lg:pl-64">
        <DashboardHeader onMenu={() => setMenuOpen(true)} />
        <main className="mx-auto max-w-7xl px-3 pb-10 pt-5 sm:px-5">
          <PageTransition />
        </main>
      </div>
      <ToastHost />
    </div>
  );
}
