'use client';

import { useState } from 'react';
import { User as UserIcon } from 'lucide-react';
import { AccountSidebar, ErrorState, PageLoader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api';
import { useProfile } from '@/lib/query';
import { useAuthStore } from '@/stores/auth';
import { UpdateProfileDialog } from './update-profile-dialog';

export function ProfileContent() {
  const [editOpen, setEditOpen] = useState(false);

  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const storedUser = useAuthStore((state) => state.user);

  const profileQuery = useProfile();
  const user = profileQuery.data ?? storedUser;

  if (!hasHydrated || (profileQuery.isLoading && !user)) {
    return <PageLoader label='Loading profile...' />;
  }

  if (profileQuery.isError && !user) {
    return (
      <div className='max-w-3xl mx-auto px-4 md:px-8 py-10'>
        <ErrorState
          title='Unable to load profile'
          message={getApiErrorMessage(profileQuery.error)}
          onRetry={() => profileQuery.refetch()}
        />
      </div>
    );
  }

  if (!user) {
    return <PageLoader label='Redirecting to sign in...' />;
  }

  return (
    <div className='max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10'>
      <div className='flex items-start gap-8'>
        {/* Desktop Account Sidebar */}
        <AccountSidebar />

        {/* Main Profile Card */}
        <div className='flex-1 min-w-0 space-y-5 md:space-y-6'>
          <h1 className='text-2xl md:text-3xl font-extrabold text-neutral-950 tracking-tight'>
            Profile
          </h1>

          <section className='foody-card max-w-xl p-5 md:p-6 space-y-5'>
            {/* Avatar */}
            <div className='w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden bg-neutral-100 border border-neutral-200 flex items-center justify-center'>
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatar}
                  alt={user.name}
                  className='w-full h-full object-cover'
                />
              ) : (
                <UserIcon className='w-8 h-8 text-neutral-500' />
              )}
            </div>

            {/* Key-Value Details */}
            <div className='space-y-3 text-sm md:text-base'>
              <div className='flex items-center justify-between gap-4'>
                <span className='text-neutral-700 font-medium'>Name</span>
                <span className='font-extrabold text-neutral-950 text-right truncate'>
                  {user.name}
                </span>
              </div>

              <div className='flex items-center justify-between gap-4'>
                <span className='text-neutral-700 font-medium'>Email</span>
                <span className='font-extrabold text-neutral-950 text-right truncate'>
                  {user.email}
                </span>
              </div>

              <div className='flex items-center justify-between gap-4'>
                <span className='text-neutral-700 font-medium'>
                  Nomor Handphone
                </span>
                <span className='font-extrabold text-neutral-950 text-right'>
                  {user.phone || '-'}
                </span>
              </div>
            </div>

            {/* CTA */}
            <div className='pt-1'>
              <Button
                type='button'
                onClick={() => setEditOpen(true)}
                className='w-full h-11 md:h-12 rounded-full bg-primary hover:bg-primary-hover text-white text-sm md:text-base font-bold cursor-pointer'
              >
                Update Profile
              </Button>
            </div>
          </section>
        </div>
      </div>

      <UpdateProfileDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        user={user}
      />
    </div>
  );
}
