import { AuroraBackground, CursorGlow, PageTransition, SmoothScroll } from '@/components/animations';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AiFab } from '@/components/common/AiFab';
import { ToastHost } from '@/components/ui';

export function MainLayout() {
  return (
    <SmoothScroll>
      <AuroraBackground />
      <CursorGlow />
      <Navbar />
      <main className="mx-auto max-w-7xl px-3 pb-4 pt-6 sm:px-5">
        <PageTransition />
      </main>
      <Footer />
      <AiFab />
      <ToastHost />
    </SmoothScroll>
  );
}
