import { Suspense, type ReactNode } from 'react';
import { MainShell, PageLoader } from '@/components/shared';

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <MainShell>{children}</MainShell>
    </Suspense>
  );
}
