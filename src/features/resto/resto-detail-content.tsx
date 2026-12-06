'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  MessageSquare,
  Share2,
  ShoppingBag,
  Star,
  Store,
  User as UserIcon,
  UtensilsCrossed,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  EmptyState,
  ErrorState,
  PageLoader,
  QuantityStepper,
} from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getApiErrorMessage } from '@/lib/api';
import {
  useAddToCart,
  useCart,
  useRemoveCartItem,
  useRestoDetail,
  useUpdateCartItem,
} from '@/lib/query';
import { cn, formatDistance, formatOrderDate, formatRupiah } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';
import { RestoGallery } from './resto-gallery';

type MenuFilterTab = 'all' | 'food' | 'drink';

const MENU_TABS: { id: MenuFilterTab; label: string }[] = [
  { id: 'all', label: 'All Menu' },
  { id: 'food', label: 'Food' },
  { id: 'drink', label: 'Drink' },
];

const INITIAL_MENUS = 8;
const INITIAL_REVIEWS = 6;

interface RestoDetailContentProps {
  restoId: string;
}

export function RestoDetailContent({ restoId }: RestoDetailContentProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MenuFilterTab>('all');
  const [visibleMenus, setVisibleMenus] = useState(INITIAL_MENUS);
  const [visibleReviews, setVisibleReviews] = useState(INITIAL_REVIEWS);
  const [pendingMenuId, setPendingMenuId] = useState<number | null>(null);

  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const isAuthenticated = hasHydrated && Boolean(token);

  const detailQuery = useRestoDetail(restoId, {
    limitMenu: 100,
    limitReview: 50,
  });
  const cartQuery = useCart();

  const addToCart = useAddToCart();
  const updateCartItem = useUpdateCartItem();
  const removeCartItem = useRemoveCartItem();

  const cartItemByMenuId = useMemo(() => {
    const map = new Map<number, { cartItemId: number; quantity: number }>();
    const groups = cartQuery.data?.cart ?? [];
    for (const group of groups) {
      for (const item of group.items) {
        map.set(item.menu.id, {
          cartItemId: item.id,
          quantity: item.quantity,
        });
      }
    }
    return map;
  }, [cartQuery.data]);

  const restoCartSummary = useMemo(() => {
    const numericId = Number(restoId);
    const group = cartQuery.data?.cart?.find(
      (g) => g.restaurant.id === numericId
    );
    if (group && group.items.length > 0) {
      const count = group.items.reduce((acc, item) => acc + item.quantity, 0);
      return {
        itemCount: count,
        totalPrice: group.subtotal,
        checkoutHref: `/checkout?restaurantId=${numericId}`,
      };
    }

    const totalItems = cartQuery.data?.summary?.totalItems ?? 0;
    const totalPrice = cartQuery.data?.summary?.totalPrice ?? 0;
    if (totalItems > 0) {
      return {
        itemCount: totalItems,
        totalPrice,
        checkoutHref: '/cart',
      };
    }

    return null;
  }, [cartQuery.data, restoId]);

  const restaurant = detailQuery.data;

  const filteredMenus = useMemo(() => {
    const menus = restaurant?.menus ?? [];
    if (activeTab === 'all') return menus;
    return menus.filter(
      (item) => item.type?.toLowerCase() === activeTab.toLowerCase()
    );
  }, [restaurant?.menus, activeTab]);

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share && restaurant) {
        await navigator.share({
          title: restaurant.name,
          text: `Check out ${restaurant.name} on Foody!`,
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success('Restaurant link copied to clipboard.');
    } catch {}
  };

  const handleAddMenu = (menuId: number) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your cart.');
      router.push(`/login?redirect=${encodeURIComponent(`/resto/${restoId}`)}`);
      return;
    }

    if (!restaurant) return;
    setPendingMenuId(menuId);
    addToCart.mutate(
      { restaurantId: restaurant.id, menuId, quantity: 1 },
      { onSettled: () => setPendingMenuId(null) }
    );
  };

  const handleIncrease = (menuId: number) => {
    const existing = cartItemByMenuId.get(menuId);
    if (!existing) return;

    setPendingMenuId(menuId);
    updateCartItem.mutate(
      { cartItemId: existing.cartItemId, quantity: existing.quantity + 1 },
      { onSettled: () => setPendingMenuId(null) }
    );
  };

  const handleDecrease = (menuId: number) => {
    const existing = cartItemByMenuId.get(menuId);
    if (!existing) return;

    setPendingMenuId(menuId);
    if (existing.quantity <= 1) {
      removeCartItem.mutate(existing.cartItemId, {
        onSettled: () => setPendingMenuId(null),
      });
    } else {
      updateCartItem.mutate(
        { cartItemId: existing.cartItemId, quantity: existing.quantity - 1 },
        { onSettled: () => setPendingMenuId(null) }
      );
    }
  };

  if (detailQuery.isLoading) {
    return <PageLoader label='Loading restaurant details...' />;
  }

  if (detailQuery.isError || !restaurant) {
    return (
      <div className='max-w-3xl mx-auto px-4 py-12'>
        <ErrorState
          title='Restaurant not found'
          message={getApiErrorMessage(
            detailQuery.error,
            'We could not load this restaurant.'
          )}
          onRetry={() => detailQuery.refetch()}
        />
      </div>
    );
  }

  const ratingValue = Number(restaurant.averageRating ?? restaurant.star ?? 0);
  const distanceLabel = formatDistance(restaurant.distance);
  const reviews = restaurant.reviews ?? [];

  return (
    <div className={cn('pb-12', restoCartSummary && 'pb-28')}>
      <div className='max-w-7xl mx-auto px-4 md:px-8 py-5 md:py-8 space-y-6 md:space-y-8'>
        {/* Gallery */}
        <RestoGallery
          name={restaurant.name}
          images={restaurant.images ?? []}
          fallbackLogo={restaurant.logo}
        />

        {/* Restaurant Identity Header */}
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-3.5 md:gap-4 min-w-0'>
            <div className='w-16 h-16 md:w-24 md:h-24 rounded-2xl overflow-hidden bg-neutral-100 shrink-0 flex items-center justify-center border border-neutral-100'>
              {restaurant.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={restaurant.logo}
                  alt={restaurant.name}
                  className='w-full h-full object-cover'
                />
              ) : (
                <Store className='w-8 h-8 text-neutral-400' />
              )}
            </div>

            <div className='min-w-0 space-y-1'>
              <h1 className='text-xl md:text-3xl font-extrabold text-neutral-950 truncate'>
                {restaurant.name}
              </h1>

              <div className='flex items-center gap-1.5 text-sm md:text-base font-bold text-neutral-900'>
                <Star className='w-4 h-4 fill-accent-yellow text-accent-yellow shrink-0' />
                <span>{ratingValue.toFixed(1)}</span>
              </div>

              <p className='text-xs md:text-sm text-neutral-600 truncate'>
                <span>{restaurant.place}</span>
                {distanceLabel && (
                  <>
                    <span className='mx-1.5'>·</span>
                    <span>{distanceLabel}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type='button'
            onClick={handleShare}
            aria-label='Share restaurant'
            className='h-10 md:h-11 px-3 md:px-5 rounded-full border border-neutral-300 bg-white text-neutral-950 hover:bg-neutral-100 inline-flex items-center gap-2 text-sm font-bold shrink-0 cursor-pointer transition-colors'
          >
            <Share2 className='w-4 h-4' />
            <span className='hidden md:inline'>Share</span>
          </button>
        </div>

        <Separator className='bg-neutral-200' />

        {/* Menu Section */}
        <section className='space-y-5'>
          <h2 className='text-xl md:text-3xl font-extrabold text-neutral-950'>
            Menu
          </h2>

          {/* Filter Pills */}
          <div className='flex items-center gap-2.5 overflow-x-auto pb-1'>
            {MENU_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type='button'
                  onClick={() => {
                    setActiveTab(tab.id);
                    setVisibleMenus(INITIAL_MENUS);
                  }}
                  className={cn(
                    'h-9 md:h-10 px-4 md:px-5 rounded-full text-xs md:text-sm font-bold border shrink-0 transition-colors cursor-pointer',
                    isActive
                      ? 'border-primary bg-primary-soft text-primary'
                      : 'border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50'
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Menu Grid */}
          {filteredMenus.length === 0 ? (
            <EmptyState
              icon={<UtensilsCrossed className='w-7 h-7' />}
              title='No menu items in this category'
              description='Try switching to another menu tab.'
            />
          ) : (
            <>
              <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-5'>
                {filteredMenus.slice(0, visibleMenus).map((menu) => {
                  const inCart = cartItemByMenuId.get(menu.id);
                  const isMutating = pendingMenuId === menu.id;

                  return (
                    <div
                      key={menu.id}
                      className='foody-card overflow-hidden flex flex-col'
                    >
                      <div className='aspect-square w-full bg-neutral-100 overflow-hidden'>
                        {menu.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={menu.image}
                            alt={menu.foodName}
                            className='w-full h-full object-cover'
                          />
                        ) : (
                          <div className='w-full h-full flex items-center justify-center text-neutral-400'>
                            <UtensilsCrossed className='w-8 h-8' />
                          </div>
                        )}
                      </div>

                      <div className='p-3 md:p-4 flex-1 flex flex-col justify-between gap-3'>
                        <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5'>
                          <div className='min-w-0 space-y-0.5'>
                            <h3 className='text-sm font-semibold text-neutral-900 line-clamp-1'>
                              {menu.foodName}
                            </h3>
                            <p className='text-sm md:text-base font-extrabold text-neutral-950'>
                              {formatRupiah(menu.price)}
                            </p>
                          </div>

                          <div className='shrink-0'>
                            {inCart ? (
                              <QuantityStepper
                                quantity={inCart.quantity}
                                size='sm'
                                disabled={isMutating}
                                onIncrease={() => handleIncrease(menu.id)}
                                onDecrease={() => handleDecrease(menu.id)}
                                className='w-full lg:w-auto justify-between lg:justify-end'
                              />
                            ) : (
                              <Button
                                type='button'
                                size='sm'
                                disabled={isMutating}
                                onClick={() => handleAddMenu(menu.id)}
                                className='w-full lg:w-auto h-9 px-5 rounded-full bg-primary hover:bg-primary-hover text-white text-xs md:text-sm font-bold cursor-pointer'
                              >
                                Add
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {visibleMenus < filteredMenus.length && (
                <div className='flex justify-center pt-2'>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => setVisibleMenus((prev) => prev + 8)}
                    className='h-10 md:h-11 px-9 rounded-full border-neutral-300 bg-white text-neutral-950 font-bold hover:bg-neutral-100 cursor-pointer'
                  >
                    Show More
                  </Button>
                </div>
              )}
            </>
          )}
        </section>

        <Separator className='bg-neutral-200' />

        {/* Review Section */}
        <section className='space-y-5'>
          <div className='space-y-1.5'>
            <h2 className='text-xl md:text-3xl font-extrabold text-neutral-950'>
              Review
            </h2>
            <div className='flex items-center gap-1.5 text-sm md:text-base font-extrabold text-neutral-950'>
              <Star className='w-5 h-5 fill-accent-yellow text-accent-yellow' />
              <span>
                {ratingValue.toFixed(1)} (
                {restaurant.totalReviews ?? reviews.length} Ulasan)
              </span>
            </div>
          </div>

          {reviews.length === 0 ? (
            <EmptyState
              icon={<MessageSquare className='w-7 h-7' />}
              title='No reviews yet'
              description='Be the first to share your experience after ordering from this restaurant.'
            />
          ) : (
            <>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5'>
                {reviews.slice(0, visibleReviews).map((review) => (
                  <article
                    key={review.id}
                    className='foody-card p-4 md:p-5 space-y-3'
                  >
                    <div className='flex items-center gap-3'>
                      <span className='w-11 h-11 rounded-full overflow-hidden bg-neutral-100 flex items-center justify-center shrink-0'>
                        {review.user?.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={review.user.avatar}
                            alt={review.user.name}
                            className='w-full h-full object-cover'
                          />
                        ) : (
                          <UserIcon className='w-5 h-5 text-neutral-500' />
                        )}
                      </span>
                      <div className='min-w-0'>
                        <p className='text-sm md:text-base font-extrabold text-neutral-950 truncate'>
                          {review.user?.name ?? 'Foody Customer'}
                        </p>
                        <p className='text-xs text-neutral-500'>
                          {formatOrderDate(review.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className='flex items-center gap-1'>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            'w-4 h-4',
                            i < Math.round(review.star)
                              ? 'fill-accent-yellow text-accent-yellow'
                              : 'text-neutral-300'
                          )}
                        />
                      ))}
                    </div>

                    <p className='text-sm text-neutral-700 leading-relaxed'>
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>

              {visibleReviews < reviews.length && (
                <div className='flex justify-center pt-2'>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => setVisibleReviews((prev) => prev + 6)}
                    className='h-10 md:h-11 px-9 rounded-full border-neutral-300 bg-white text-neutral-950 font-bold hover:bg-neutral-100 cursor-pointer'
                  >
                    Show More
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Sticky Bottom Cart Bar */}
      {restoCartSummary && (
        <div className='fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-neutral-200 shadow-[0_-6px_20px_rgba(10,13,18,0.08)]'>
          <div className='max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between gap-4'>
            <div className='space-y-0.5'>
              <div className='flex items-center gap-1.5 text-xs md:text-sm font-semibold text-neutral-700'>
                <ShoppingBag className='w-4 h-4 text-neutral-950' />
                <span>
                  {restoCartSummary.itemCount}{' '}
                  {restoCartSummary.itemCount > 1 ? 'Items' : 'Item'}
                </span>
              </div>
              <p className='text-base md:text-xl font-extrabold text-neutral-950'>
                {formatRupiah(restoCartSummary.totalPrice)}
              </p>
            </div>

            <Button
              asChild
              className='h-11 md:h-12 px-8 md:px-14 rounded-full bg-primary hover:bg-primary-hover text-white text-sm md:text-base font-bold'
            >
              <Link href={restoCartSummary.checkoutHref}>Checkout</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
