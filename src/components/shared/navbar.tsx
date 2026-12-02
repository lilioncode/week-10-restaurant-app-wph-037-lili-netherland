'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  FileText,
  LogOut,
  MapPin,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCart, useProfile } from '@/lib/query';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';
import { BrandLogo } from './brand-logo';

interface NavbarProps {
  transparentOnTop?: boolean;
}

function subscribeScroll(callback: () => void) {
  window.addEventListener('scroll', callback, { passive: true });
  return () => window.removeEventListener('scroll', callback);
}

function noopSubscribe() {
  return () => {};
}

function getIsScrolledSnapshot() {
  return window.scrollY > 24;
}

function getServerSnapshot() {
  return false;
}

export function Navbar({ transparentOnTop = false }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const logout = useAuthStore((state) => state.logout);

  const isAuthenticated = hasHydrated && Boolean(token);

  useProfile();
  const { data: cartData } = useCart();

  const totalCartItems = cartData?.summary?.totalItems ?? 0;

  const isScrolled = useSyncExternalStore(
    transparentOnTop ? subscribeScroll : noopSubscribe,
    getIsScrolledSnapshot,
    getServerSnapshot
  );

  const isTransparent = transparentOnTop && !isScrolled;

  const handleLogout = () => {
    logout();
    queryClient.clear();
    toast.success('You have been logged out.');
    if (pathname !== '/') {
      router.push('/');
    }
  };

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-40 transition-colors duration-200',
        isTransparent
          ? 'bg-transparent text-white'
          : 'bg-white text-neutral-950 shadow-xs border-b border-neutral-100'
      )}
    >
      <div className='max-w-7xl mx-auto h-16 md:h-20 px-4 md:px-8 flex items-center justify-between gap-4'>
        <BrandLogo variant={isTransparent ? 'white' : 'red'} hideTextOnMobile />

        <div className='flex items-center gap-3 md:gap-5'>
          {!hasHydrated ? (
            <div className='h-9 w-24 rounded-full bg-neutral-200/30 animate-pulse' />
          ) : isAuthenticated ? (
            <>
              {/* Cart Icon + Badge */}
              <Link
                href='/cart'
                aria-label='My Cart'
                className={cn(
                  'relative inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors',
                  isTransparent
                    ? 'hover:bg-white/15 text-white'
                    : 'hover:bg-neutral-100 text-neutral-950'
                )}
              >
                <ShoppingBag className='w-6 h-6' />
                {totalCartItems > 0 && (
                  <span className='absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center leading-none'>
                    {totalCartItems > 99 ? '99+' : totalCartItems}
                  </span>
                )}
              </Link>

              {/* Profile Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type='button'
                    className='inline-flex items-center gap-2.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary'
                  >
                    <span className='w-10 h-10 rounded-full overflow-hidden bg-neutral-200 border border-neutral-300/60 flex items-center justify-center shrink-0'>
                      {user?.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className='w-full h-full object-cover'
                        />
                      ) : (
                        <UserIcon className='w-5 h-5 text-neutral-600' />
                      )}
                    </span>
                    <span
                      className={cn(
                        'hidden md:inline text-sm font-bold max-w-[140px] truncate',
                        isTransparent ? 'text-white' : 'text-neutral-950'
                      )}
                    >
                      {user?.name ?? 'User'}
                    </span>
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align='end'
                  sideOffset={10}
                  className='w-56 rounded-2xl p-3 shadow-lg border-neutral-100 bg-white'
                >
                  <DropdownMenuItem
                    asChild
                    className='p-2 rounded-xl cursor-pointer'
                  >
                    <Link href='/profile' className='flex items-center gap-3'>
                      <span className='w-9 h-9 rounded-full overflow-hidden bg-neutral-100 flex items-center justify-center shrink-0'>
                        {user?.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className='w-full h-full object-cover'
                          />
                        ) : (
                          <UserIcon className='w-4 h-4 text-neutral-600' />
                        )}
                      </span>
                      <span className='font-bold text-sm text-neutral-950 truncate'>
                        {user?.name ?? 'Profile'}
                      </span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className='my-2 bg-neutral-100' />

                  <DropdownMenuItem
                    asChild
                    className='px-2 py-2.5 rounded-xl cursor-pointer'
                  >
                    <Link
                      href='/profile'
                      className={cn(
                        'flex items-center gap-3 text-sm font-medium',
                        pathname === '/profile'
                          ? 'text-primary font-bold'
                          : 'text-neutral-900'
                      )}
                    >
                      <MapPin className='w-4 h-4' />
                      <span>Delivery Address</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    asChild
                    className='px-2 py-2.5 rounded-xl cursor-pointer'
                  >
                    <Link
                      href='/orders'
                      className={cn(
                        'flex items-center gap-3 text-sm font-medium',
                        pathname === '/orders'
                          ? 'text-primary font-bold'
                          : 'text-neutral-900'
                      )}
                    >
                      <FileText className='w-4 h-4' />
                      <span>My Orders</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={handleLogout}
                    className='px-2 py-2.5 rounded-xl cursor-pointer flex items-center gap-3 text-sm font-medium text-neutral-900 focus:text-primary'
                  >
                    <LogOut className='w-4 h-4' />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className='flex items-center gap-2 md:gap-3'>
              <Link
                href='/login'
                className={cn(
                  'px-4 md:px-6 h-9 md:h-10 rounded-full text-xs md:text-sm font-bold inline-flex items-center justify-center border transition-colors',
                  isTransparent
                    ? 'border-white text-white hover:bg-white/15'
                    : 'border-neutral-300 text-neutral-950 hover:bg-neutral-100'
                )}
              >
                Sign In
              </Link>
              <Link
                href='/register'
                className={cn(
                  'px-4 md:px-6 h-9 md:h-10 rounded-full text-xs md:text-sm font-bold inline-flex items-center justify-center transition-colors',
                  isTransparent
                    ? 'bg-white text-neutral-950 hover:bg-neutral-100'
                    : 'bg-primary text-white hover:bg-primary-hover'
                )}
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
