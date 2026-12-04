'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { FileText, LogOut, MapPin, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';

export function AccountSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    queryClient.clear();
    toast.success('You have been logged out.');
    router.push('/');
  };

  return (
    <aside className='hidden lg:block w-60 shrink-0'>
      <div className='foody-card p-5 sticky top-28'>
        <Link
          href='/profile'
          className='flex items-center gap-3 pb-4 border-b border-neutral-100'
        >
          <span className='w-11 h-11 rounded-full overflow-hidden bg-neutral-100 flex items-center justify-center shrink-0'>
            {user?.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatar}
                alt={user.name}
                className='w-full h-full object-cover'
              />
            ) : (
              <UserIcon className='w-5 h-5 text-neutral-500' />
            )}
          </span>
          <span className='font-bold text-base text-neutral-950 truncate'>
            {user?.name ?? 'User'}
          </span>
        </Link>

        <nav className='mt-4 space-y-1'>
          <Link
            href='/profile'
            className={cn(
              'flex items-center gap-3 px-2 py-2.5 rounded-xl text-sm transition-colors',
              pathname === '/profile'
                ? 'text-primary font-bold bg-primary-soft/60'
                : 'text-neutral-900 font-medium hover:bg-neutral-50'
            )}
          >
            <MapPin className='w-4 h-4 shrink-0' />
            <span>Delivery Address</span>
          </Link>

          <Link
            href='/orders'
            className={cn(
              'flex items-center gap-3 px-2 py-2.5 rounded-xl text-sm transition-colors',
              pathname === '/orders'
                ? 'text-primary font-bold bg-primary-soft/60'
                : 'text-neutral-900 font-medium hover:bg-neutral-50'
            )}
          >
            <FileText className='w-4 h-4 shrink-0' />
            <span>My Orders</span>
          </Link>

          <button
            type='button'
            onClick={handleLogout}
            className='w-full flex items-center gap-3 px-2 py-2.5 rounded-xl text-sm font-medium text-neutral-900 hover:bg-neutral-50 hover:text-primary transition-colors text-left'
          >
            <LogOut className='w-4 h-4 shrink-0' />
            <span>Logout</span>
          </button>
        </nav>
      </div>
    </aside>
  );
}
