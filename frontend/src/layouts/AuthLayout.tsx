import { AuroraBackground, CursorGlow, PageTransition } from '@/components/animations';
import { Logo } from '@/components/common/Logo';
import { ToastHost } from '@/components/ui';

export function AuthLayout() {
  return (
    <>
      <AuroraBackground />
      <CursorGlow />
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-4 py-10">
        <Logo className="justify-center" />
        <PageTransition />
      </div>
      <ToastHost />
    </>
  );
}
