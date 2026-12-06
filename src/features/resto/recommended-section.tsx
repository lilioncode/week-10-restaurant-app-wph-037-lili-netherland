'use client';

import { useState } from 'react';
import Link from 'next/link';
import { UtensilsCrossed } from 'lucide-react';
import {
  EmptyState,
  ErrorState,
  RestaurantCard,
  RestaurantListSkeleton,
} from '@/components/shared';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api';
import { useRecommendedRestos, useRestos } from '@/lib/query';
import { useAuthStore } from '@/stores/auth';

const INITIAL_LIMIT = 6;
const STEP_LIMIT = 6;

export function RecommendedSection() {
  const [visibleCount, setVisibleCount] = useState(INITIAL_LIMIT);

  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const isAuthenticated = hasHydrated && Boolean(token);

  const recommendedQuery = useRecommendedRestos(isAuthenticated);
  const allRestosQuery = useRestos({ page: 1, limit: 24 }, true);

  const recommendedList = recommendedQuery.data?.recommendations ?? [];
  const fallbackList = allRestosQuery.data?.restaurants ?? [];

  const restaurants =
    isAuthenticated && recommendedList.length > 0
      ? recommendedList
      : fallbackList;

  const isLoading =
    (isAuthenticated &&
      recommendedQuery.isLoading &&
      fallbackList.length === 0) ||
    (!isAuthenticated && allRestosQuery.isLoading);

  const isError =
    restaurants.length === 0 &&
    (isAuthenticated
      ? recommendedQuery.isError && allRestosQuery.isError
      : allRestosQuery.isError);

  const visibleRestaurants = restaurants.slice(0, visibleCount);
  const hasMore = visibleCount < restaurants.length;

  return (
    <section className='max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12 space-y-5 md:space-y-6'>
      <div className='flex items-center justify-between gap-4'>
        <h2 className='text-xl md:text-3xl font-extrabold text-neutral-950 tracking-tight'>
          Recommended
        </h2>
        <Link
          href='/category'
          className='text-sm md:text-base font-bold text-primary hover:text-primary-hover transition-colors'
        >
          See All
        </Link>
      </div>

      {isLoading ? (
        <RestaurantListSkeleton count={6} />
      ) : isError ? (
        <ErrorState
          title='Could not load restaurants'
          message={getApiErrorMessage(
            allRestosQuery.error ?? recommendedQuery.error
          )}
          onRetry={() => {
            if (isAuthenticated) recommendedQuery.refetch();
            allRestosQuery.refetch();
          }}
        />
      ) : restaurants.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className='w-7 h-7' />}
          title='No restaurants available'
          description='Check back later or explore other categories.'
        />
      ) : (
        <>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5'>
            {visibleRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>

          {hasMore && (
            <div className='flex justify-center pt-4'>
              <Button
                type='button'
                variant='outline'
                onClick={() => setVisibleCount((prev) => prev + STEP_LIMIT)}
                className='h-11 px-10 rounded-full border-neutral-300 bg-white text-neutral-950 font-bold hover:bg-neutral-100 cursor-pointer'
              >
                Show More
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
