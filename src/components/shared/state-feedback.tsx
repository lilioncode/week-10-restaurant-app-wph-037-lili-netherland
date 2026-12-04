import type { ReactNode } from 'react';
import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'foody-card p-8 md:p-12 flex flex-col items-center justify-center text-center gap-3',
        className
      )}
    >
      <div className='w-14 h-14 rounded-full bg-neutral-100 text-neutral-500 flex items-center justify-center'>
        {icon ?? <Inbox className='w-7 h-7' />}
      </div>
      <div className='space-y-1 max-w-sm'>
        <h3 className='text-base md:text-lg font-bold text-neutral-950'>
          {title}
        </h3>
        {description && (
          <p className='text-sm text-neutral-500'>{description}</p>
        )}
      </div>
      {action && <div className='pt-2'>{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Failed to load data',
  message = 'Something went wrong while fetching data from the server.',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'foody-card p-8 md:p-10 flex flex-col items-center justify-center text-center gap-3',
        className
      )}
    >
      <div className='w-14 h-14 rounded-full bg-primary-soft text-primary flex items-center justify-center'>
        <AlertCircle className='w-7 h-7' />
      </div>
      <div className='space-y-1 max-w-sm'>
        <h3 className='text-base md:text-lg font-bold text-neutral-950'>
          {title}
        </h3>
        <p className='text-sm text-neutral-500'>{message}</p>
      </div>
      {onRetry && (
        <button
          type='button'
          onClick={onRetry}
          className='mt-2 px-5 h-10 rounded-full bg-primary text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-primary-hover transition-colors'
        >
          <RefreshCw className='w-4 h-4' />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
}

export function RestaurantListSkeleton({
  count = 6,
  gridClassName = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4',
}: {
  count?: number;
  gridClassName?: string;
}) {
  return (
    <div className={gridClassName}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className='foody-card p-3 md:p-4 flex items-center gap-3.5'
        >
          <Skeleton className='w-20 h-20 md:w-24 md:h-24 rounded-xl shrink-0' />
          <div className='flex-1 space-y-2.5'>
            <Skeleton className='h-4 w-3/4 rounded-md' />
            <Skeleton className='h-3.5 w-1/4 rounded-md' />
            <Skeleton className='h-3.5 w-2/3 rounded-md' />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageLoader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className='min-h-[50vh] flex flex-col items-center justify-center gap-3 text-neutral-500'>
      <Loader2 className='w-8 h-8 animate-spin text-primary' />
      <p className='text-sm font-semibold'>{label}</p>
    </div>
  );
}
