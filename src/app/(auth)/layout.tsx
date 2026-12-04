'use client';

import { useEffect, type ReactNode } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);

  useEffect(() => {
    if (hasHydrated && token) {
      router.replace('/');
    }
  }, [hasHydrated, token, router]);

  return (
    <div className='min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white'>
      {/* Banner Kiri */}
      <div className='hidden lg:block relative min-h-screen bg-neutral-950 overflow-hidden'>
        <Image
          src='/assets/auth-burger.jpg'
          alt='Delicious burger'
          fill
          priority
          sizes='50vw'
          className='object-cover object-center'
        />
      </div>

      {/* Panel Formulir */}
      <div className='min-h-screen flex items-center justify-center px-6 py-10 md:px-12 bg-white'>
        <div className='w-full max-w-[374px]'>{children}</div>
      </div>
    </div>
  );
}
