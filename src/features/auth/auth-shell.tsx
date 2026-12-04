'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/shared';
import { cn } from '@/lib/utils';

interface AuthShellProps {
  activeTab: 'login' | 'register';
  children: ReactNode;
}

export function AuthShell({ activeTab, children }: AuthShellProps) {
  return (
    <div className='space-y-5'>
      {/* Brand & Heading */}
      <div className='space-y-4'>
        <BrandLogo variant='red' size={38} />

        <div className='space-y-1'>
          <h1 className='text-2xl md:text-[28px] font-extrabold text-neutral-950 tracking-tight leading-tight'>
            Welcome Back
          </h1>
          <p className='text-sm md:text-base font-medium text-neutral-700'>
            Good to see you again! Let&apos;s eat
          </p>
        </div>
      </div>

      {/* Segmented Tabs: Sign in / Sign up */}
      <div
        role='tablist'
        aria-label='Authentication mode'
        className='grid grid-cols-2 p-1.5 rounded-2xl bg-neutral-100'
      >
        <Link
          href='/login'
          role='tab'
          aria-selected={activeTab === 'login'}
          className={cn(
            'h-10 rounded-xl text-sm font-bold flex items-center justify-center transition-all',
            activeTab === 'login'
              ? 'bg-white text-neutral-950 shadow-xs'
              : 'text-neutral-600 hover:text-neutral-950'
          )}
        >
          Sign in
        </Link>

        <Link
          href='/register'
          role='tab'
          aria-selected={activeTab === 'register'}
          className={cn(
            'h-10 rounded-xl text-sm font-bold flex items-center justify-center transition-all',
            activeTab === 'register'
              ? 'bg-white text-neutral-950 shadow-xs'
              : 'text-neutral-600 hover:text-neutral-950'
          )}
        >
          Sign up
        </Link>
      </div>

      {children}
    </div>
  );
}
