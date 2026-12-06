'use client';

import { useCallback, useMemo, useState, type SubmitEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  ListFilter,
  MapPin,
  Search,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  EmptyState,
  ErrorState,
  RestaurantCard,
  RestaurantListSkeleton,
} from '@/components/shared';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { getApiErrorMessage } from '@/lib/api';
import {
  useBestSellerRestos,
  useNearbyRestos,
  useRestos,
  useSearchRestos,
} from '@/lib/query';
import { useAuthStore } from '@/stores/auth';
import { FilterPanel, type FilterValues } from './filter-panel';

const PAGE_LIMIT = 12;

export function CategoryContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const isAuthenticated = hasHydrated && Boolean(token);

  // Baca seluruh filter dari URL
  const q = searchParams.get('q') ?? '';
  const mode = searchParams.get('mode') ?? '';
  const category = searchParams.get('category') ?? '';
  const distance = searchParams.get('distance') ?? '';
  const range = searchParams.get('range') ?? '';
  const priceMin = searchParams.get('priceMin') ?? '';
  const priceMax = searchParams.get('priceMax') ?? '';
  const rating = searchParams.get('rating') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  const [searchInput, setSearchInput] = useState(q);
  const [prevQ, setPrevQ] = useState(q);

  // Sinkronkan input pencarian saat parameter URL q berubah (misalnya saat Reset atau Back browser)
  if (q !== prevQ) {
    setPrevQ(q);
    setSearchInput(q);
  }

  const updateUrlParams = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());

      for (const [key, val] of Object.entries(updates)) {
        if (!val) {
          next.delete(key);
        } else {
          next.set(key, val);
        }
      }

      if (resetPage) {
        next.delete('page');
      }

      const queryStr = next.toString();
      router.replace(queryStr ? `${pathname}?${queryStr}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams]
  );

  const handleFilterChange = useCallback(
    (patch: Partial<FilterValues>) => {
      const updates: Record<string, string | null> = {};
      if ('distance' in patch) updates.distance = patch.distance ?? null;
      if ('range' in patch) updates.range = patch.range ?? null;
      if ('priceMin' in patch) updates.priceMin = patch.priceMin ?? null;
      if ('priceMax' in patch) updates.priceMax = patch.priceMax ?? null;
      if ('rating' in patch) updates.rating = patch.rating ?? null;
      updateUrlParams(updates, true);
    },
    [updateUrlParams]
  );

  const handleResetAll = useCallback(() => {
    setSearchInput('');
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const handleSearchSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateUrlParams({ q: searchInput.trim() || null }, true);
  };

  // Tentukan sumber query aktif
  const isSearchMode = Boolean(q.trim());
  const isNearbyMode = !isSearchMode && distance === 'nearby';
  const isBestSellerMode =
    !isSearchMode && !isNearbyMode && mode === 'bestseller';
  const isGeneralListMode = !isSearchMode && !isNearbyMode && !isBestSellerMode;

  const parsedRange = range ? Number(range) : undefined;
  const parsedPriceMin = priceMin ? Number(priceMin) : undefined;
  const parsedPriceMax = priceMax ? Number(priceMax) : undefined;
  const parsedRating = rating ? Number(rating) : undefined;

  const searchQuery = useSearchRestos(
    { q: q.trim(), page, limit: PAGE_LIMIT },
    isSearchMode
  );

  const nearbyQuery = useNearbyRestos(
    { range: parsedRange ?? 5, limit: PAGE_LIMIT },
    isNearbyMode && isAuthenticated
  );

  const bestSellerQuery = useBestSellerRestos(
    { page, limit: PAGE_LIMIT },
    isBestSellerMode
  );

  const allRestosQuery = useRestos(
    {
      page,
      limit: PAGE_LIMIT,
      range: parsedRange,
      priceMin: parsedPriceMin,
      priceMax: parsedPriceMax,
      rating: parsedRating,
      category: category || undefined,
    },
    isGeneralListMode
  );

  // Gabungkan hasil + terapkan penyaringan klien untuk mode search/bestseller/nearby jika filter rating/harga aktif
  const rawRestaurants = useMemo(() => {
    if (isSearchMode) return searchQuery.data?.restaurants ?? [];
    if (isNearbyMode) return nearbyQuery.data?.restaurants ?? [];
    if (isBestSellerMode) return bestSellerQuery.data?.restaurants ?? [];
    return allRestosQuery.data?.restaurants ?? [];
  }, [
    isSearchMode,
    isNearbyMode,
    isBestSellerMode,
    searchQuery.data,
    nearbyQuery.data,
    bestSellerQuery.data,
    allRestosQuery.data,
  ]);

  const restaurants = useMemo(() => {
    if (isGeneralListMode) return rawRestaurants;

    return rawRestaurants.filter((resto) => {
      if (parsedRating && Number(resto.star ?? 0) < parsedRating) {
        return false;
      }
      if (
        parsedPriceMin &&
        resto.priceRange &&
        resto.priceRange.max < parsedPriceMin
      ) {
        return false;
      }
      if (
        parsedPriceMax &&
        resto.priceRange &&
        resto.priceRange.min > parsedPriceMax
      ) {
        return false;
      }
      return true;
    });
  }, [
    isGeneralListMode,
    rawRestaurants,
    parsedRating,
    parsedPriceMin,
    parsedPriceMax,
  ]);

  const pagination = isSearchMode
    ? searchQuery.data?.pagination
    : isBestSellerMode
      ? bestSellerQuery.data?.pagination
      : isGeneralListMode
        ? allRestosQuery.data?.pagination
        : undefined;

  const isLoading = isSearchMode
    ? searchQuery.isLoading
    : isNearbyMode
      ? isAuthenticated && nearbyQuery.isLoading
      : isBestSellerMode
        ? bestSellerQuery.isLoading
        : allRestosQuery.isLoading;

  const activeError = isSearchMode
    ? searchQuery.error
    : isNearbyMode
      ? nearbyQuery.error
      : isBestSellerMode
        ? bestSellerQuery.error
        : allRestosQuery.error;

  const isError = isSearchMode
    ? searchQuery.isError
    : isNearbyMode
      ? isAuthenticated && nearbyQuery.isError
      : isBestSellerMode
        ? bestSellerQuery.isError
        : allRestosQuery.isError;

  const refetchActive = () => {
    if (isSearchMode) searchQuery.refetch();
    else if (isNearbyMode) nearbyQuery.refetch();
    else if (isBestSellerMode) bestSellerQuery.refetch();
    else allRestosQuery.refetch();
  };

  const pageTitle = useMemo(() => {
    if (isSearchMode) return `Search: "${q}"`;
    if (isNearbyMode) return 'Nearby Restaurant';
    if (isBestSellerMode) return 'Best Seller';
    if (category) {
      return `${category.charAt(0).toUpperCase()}${category.slice(1)} Restaurant`;
    }
    return 'All Restaurant';
  }, [isSearchMode, q, isNearbyMode, isBestSellerMode, category]);

  const filterValues: FilterValues = {
    distance,
    range,
    priceMin,
    priceMax,
    rating,
  };

  const activeFilterCount = [
    distance,
    range,
    priceMin,
    priceMax,
    rating,
  ].filter(Boolean).length;

  return (
    <div className='max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-5 md:space-y-7'>
      {/* Header & Search */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <h1 className='text-2xl md:text-3xl font-extrabold text-neutral-950 tracking-tight'>
          {pageTitle}
        </h1>

        <form
          onSubmit={handleSearchSubmit}
          className='relative w-full md:max-w-sm'
        >
          <Search className='w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none' />
          <input
            type='text'
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder='Search restaurant or street...'
            aria-label='Search restaurant or street'
            className='w-full h-11 pl-10 pr-10 rounded-full border border-neutral-200 bg-white text-sm text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20'
          />
          {searchInput && (
            <button
              type='button'
              onClick={() => {
                setSearchInput('');
                updateUrlParams({ q: null }, true);
              }}
              aria-label='Clear search'
              className='absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700'
            >
              <X className='w-4 h-4' />
            </button>
          )}
        </form>
      </div>

      {/* Mobile Filter Bar + Left Slide-over Sheet */}
      <div className='lg:hidden'>
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetTrigger asChild>
            <button
              type='button'
              className='w-full h-12 px-4 rounded-xl bg-white border border-neutral-200 shadow-2xs flex items-center justify-between text-sm font-extrabold text-neutral-950'
            >
              <span className='flex items-center gap-2'>
                <span>FILTER</span>
                {activeFilterCount > 0 && (
                  <span className='inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-white text-[11px] font-bold'>
                    {activeFilterCount}
                  </span>
                )}
              </span>
              <ListFilter className='w-5 h-5 text-neutral-800' />
            </button>
          </SheetTrigger>

          <SheetContent
            side='left'
            className='w-[300px] sm:w-[340px] bg-white p-6 overflow-y-auto'
          >
            <SheetHeader className='sr-only'>
              <SheetTitle>Filter Restaurants</SheetTitle>
            </SheetHeader>
            <FilterPanel
              values={filterValues}
              onChange={handleFilterChange}
              onReset={() => {
                handleResetAll();
                setIsSheetOpen(false);
              }}
            />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content: Desktop Sidebar + Restaurant Grid */}
      <div className='flex items-start gap-8'>
        {/* Desktop Permanent Sidebar */}
        <aside className='hidden lg:block w-64 shrink-0'>
          <div className='foody-card p-5 sticky top-28'>
            <FilterPanel
              values={filterValues}
              onChange={handleFilterChange}
              onReset={handleResetAll}
            />
          </div>
        </aside>

        {/* Restaurant List */}
        <div className='flex-1 min-w-0 space-y-6'>
          {isNearbyMode && hasHydrated && !isAuthenticated ? (
            <EmptyState
              icon={<MapPin className='w-7 h-7' />}
              title='Sign in to see nearby restaurants'
              description='Nearby recommendations use your saved account location.'
              action={
                <div className='flex flex-wrap items-center justify-center gap-3'>
                  <Button
                    asChild
                    className='rounded-full bg-primary hover:bg-primary-hover text-white font-bold px-6'
                  >
                    <Link href='/login?redirect=/category?distance=nearby'>
                      Sign In
                    </Link>
                  </Button>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => updateUrlParams({ distance: null }, true)}
                    className='rounded-full font-bold px-6 cursor-pointer'
                  >
                    Browse All Restaurants
                  </Button>
                </div>
              }
            />
          ) : isLoading ? (
            <RestaurantListSkeleton
              count={6}
              gridClassName='grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5'
            />
          ) : isError ? (
            <ErrorState
              title='Unable to load restaurants'
              message={getApiErrorMessage(activeError)}
              onRetry={refetchActive}
            />
          ) : restaurants.length === 0 ? (
            <EmptyState
              icon={<UtensilsCrossed className='w-7 h-7' />}
              title='No matching restaurants found'
              description='Try adjusting your filters or searching with a different keyword.'
              action={
                <Button
                  type='button'
                  onClick={handleResetAll}
                  className='rounded-full bg-primary hover:bg-primary-hover text-white font-bold px-6 cursor-pointer'
                >
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5'>
                {restaurants.map((restaurant) => (
                  <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className='flex items-center justify-center gap-3 pt-4'>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    disabled={page <= 1}
                    onClick={() =>
                      updateUrlParams({ page: String(page - 1) }, false)
                    }
                    className='rounded-full px-4 font-bold cursor-pointer'
                  >
                    <ChevronLeft className='w-4 h-4 mr-1' />
                    Prev
                  </Button>

                  <span className='text-sm font-semibold text-neutral-700'>
                    Page {pagination.page} of {pagination.totalPages}
                  </span>

                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    disabled={page >= pagination.totalPages}
                    onClick={() =>
                      updateUrlParams({ page: String(page + 1) }, false)
                    }
                    className='rounded-full px-4 font-bold cursor-pointer'
                  >
                    Next
                    <ChevronRight className='w-4 h-4 ml-1' />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
