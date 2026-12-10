'use client';

import { Suspense, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Footer } from './footer';
import { Navbar } from './navbar';

interface MainShellProps {
  children: ReactNode;
}

function ShellInner({ children }: MainShellProps) {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const isStandalone = pathname === '/checkout/success';

  if (isStandalone) {
    return (
      <div className='min-h-screen flex flex-col bg-neutral-50'>{children}</div>
    );
  }

  return (
    <div className='min-h-screen flex flex-col bg-neutral-50'>
      <Navbar transparentOnTop={isHome} />
      <main className={cn('flex-1', !isHome && 'pt-16 md:pt-20')}>
        {children}
      </main>
      <Footer />
    </div>
  );
}

export function MainShell({ children }: MainShellProps) {
  return (
    <Suspense
      fallback={
        <div className='min-h-screen flex flex-col bg-neutral-50'>
          <Navbar />
          <main className='flex-1 pt-16 md:pt-20'>{children}</main>
          <Footer />
        </div>
      }
    >
      <ShellInner>{children}</ShellInner>
    </Suspense>
  );
}
