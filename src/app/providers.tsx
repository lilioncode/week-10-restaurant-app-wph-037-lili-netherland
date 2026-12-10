'use client';

import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/stores/auth';

const PROTECTED_PATHS = ['/cart', '/checkout', '/orders', '/profile'];

function AuthRedirectHandler() {
  const router = useRouter();
  const pathname = usePathname();
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);

  useEffect(() => {
    if (!hasHydrated) return;

    const isProtectedRoute = PROTECTED_PATHS.some((path) =>
      pathname.startsWith(path)
    );

    if (!token && isProtectedRoute) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [hasHydrated, token, pathname, router]);

  return null;
}

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
          mutations: {
            retry: 0,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <AuthRedirectHandler />
      </Suspense>
      {children}
      <Toaster
        position='top-center'
        richColors
        closeButton
        toastOptions={{
          className: 'font-sans',
        }}
      />
    </QueryClientProvider>
  );
}
