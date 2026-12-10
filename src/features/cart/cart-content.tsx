'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Loader2,
  ShoppingBag,
  Store,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import {
  EmptyState,
  ErrorState,
  PageLoader,
  QuantityStepper,
} from '@/components/shared';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { getApiErrorMessage } from '@/lib/api';
import {
  useCart,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from '@/lib/query';
import { formatRupiah } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';

export function CartContent() {
  const [pendingItemId, setPendingItemId] = useState<number | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const hasHydrated = useAuthStore((state) => state._hasHydrated);

  const cartQuery = useCart();
  const updateCartItem = useUpdateCartItem();
  const removeCartItem = useRemoveCartItem();
  const clearCart = useClearCart();

  const handleIncrease = (cartItemId: number, currentQty: number) => {
    setPendingItemId(cartItemId);
    updateCartItem.mutate(
      { cartItemId, quantity: currentQty + 1 },
      { onSettled: () => setPendingItemId(null) }
    );
  };

  const handleDecrease = (cartItemId: number, currentQty: number) => {
    setPendingItemId(cartItemId);
    if (currentQty <= 1) {
      removeCartItem.mutate(cartItemId, {
        onSettled: () => setPendingItemId(null),
      });
      return;
    }

    updateCartItem.mutate(
      { cartItemId, quantity: currentQty - 1 },
      { onSettled: () => setPendingItemId(null) }
    );
  };

  const handleRemove = (cartItemId: number) => {
    setPendingItemId(cartItemId);
    removeCartItem.mutate(cartItemId, {
      onSettled: () => setPendingItemId(null),
    });
  };

  const handleClearCart = () => {
    clearCart.mutate(undefined, {
      onSuccess: () => setConfirmClearOpen(false),
    });
  };

  if (!hasHydrated || cartQuery.isLoading) {
    return <PageLoader label='Loading your cart...' />;
  }

  if (cartQuery.isError) {
    return (
      <div className='max-w-3xl mx-auto px-4 md:px-8 py-10'>
        <ErrorState
          title='Unable to load cart'
          message={getApiErrorMessage(cartQuery.error)}
          onRetry={() => cartQuery.refetch()}
        />
      </div>
    );
  }

  const cartGroups = cartQuery.data?.cart ?? [];

  return (
    <div className='max-w-3xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-5 md:space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between gap-4'>
        <h1 className='text-2xl md:text-3xl font-extrabold text-neutral-950 tracking-tight'>
          My Cart
        </h1>

        {cartGroups.length > 0 && (
          <button
            type='button'
            onClick={() => setConfirmClearOpen(true)}
            disabled={clearCart.isPending}
            className='inline-flex items-center gap-1.5 text-xs md:text-sm font-bold text-neutral-500 hover:text-primary transition-colors cursor-pointer disabled:opacity-50'
          >
            <Trash2 className='w-4 h-4' />
            <span>Clear Cart</span>
          </button>
        )}
      </div>

      {/* Cart Content */}
      {cartGroups.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className='w-7 h-7' />}
          title='Your cart is empty'
          description="Looks like you haven't added any delicious food yet."
          action={
            <Button
              asChild
              className='h-11 px-8 rounded-full bg-primary hover:bg-primary-hover text-white font-bold'
            >
              <Link href='/category'>Explore Restaurants</Link>
            </Button>
          }
        />
      ) : (
        <div className='space-y-5'>
          {cartGroups.map((group) => (
            <section
              key={group.restaurant.id}
              className='foody-card p-4 md:p-6 space-y-4 md:space-y-5'
            >
              {/* Restaurant Header */}
              <Link
                href={`/resto/${group.restaurant.id}`}
                className='inline-flex items-center gap-2.5 group'
              >
                <span className='w-8 h-8 rounded-lg overflow-hidden bg-primary-soft text-primary flex items-center justify-center shrink-0'>
                  {group.restaurant.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={group.restaurant.logo}
                      alt={group.restaurant.name}
                      className='w-full h-full object-cover'
                    />
                  ) : (
                    <Store className='w-4 h-4' />
                  )}
                </span>
                <span className='text-base md:text-lg font-extrabold text-neutral-950 group-hover:text-primary transition-colors'>
                  {group.restaurant.name}
                </span>
                <ChevronRight className='w-4 h-4 text-neutral-700 group-hover:translate-x-0.5 transition-transform' />
              </Link>

              {/* Menu Items */}
              <div className='space-y-4'>
                {group.items.map((item) => {
                  const isMutating = pendingItemId === item.id;

                  return (
                    <div
                      key={item.id}
                      className='flex items-center justify-between gap-3'
                    >
                      <div className='flex items-center gap-3 md:gap-4 min-w-0 flex-1'>
                        <div className='w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0 flex items-center justify-center'>
                          {item.menu.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.menu.image}
                              alt={item.menu.foodName}
                              className='w-full h-full object-cover'
                            />
                          ) : (
                            <UtensilsCrossed className='w-6 h-6 text-neutral-400' />
                          )}
                        </div>

                        <div className='min-w-0 space-y-0.5'>
                          <h2 className='text-sm md:text-base font-semibold text-neutral-900 truncate'>
                            {item.menu.foodName}
                          </h2>
                          <p className='text-sm md:text-base font-extrabold text-neutral-950'>
                            {formatRupiah(item.menu.price)}
                          </p>
                        </div>
                      </div>

                      <div className='flex items-center gap-2 shrink-0'>
                        <QuantityStepper
                          quantity={item.quantity}
                          disabled={isMutating}
                          onIncrease={() =>
                            handleIncrease(item.id, item.quantity)
                          }
                          onDecrease={() =>
                            handleDecrease(item.id, item.quantity)
                          }
                        />

                        <button
                          type='button'
                          onClick={() => handleRemove(item.id)}
                          disabled={isMutating}
                          aria-label={`Remove ${item.menu.foodName}`}
                          className='p-1.5 rounded-full text-neutral-400 hover:text-destructive hover:bg-neutral-100 transition-colors cursor-pointer disabled:opacity-50'
                        >
                          <Trash2 className='w-4 h-4' />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dashed Divider */}
              <div className='border-t border-dashed border-neutral-200 pt-4 md:pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
                <div className='space-y-0.5'>
                  <p className='text-xs md:text-sm font-medium text-neutral-600'>
                    Total
                  </p>
                  <p className='text-lg md:text-xl font-extrabold text-neutral-950'>
                    {formatRupiah(group.subtotal)}
                  </p>
                </div>

                <Button
                  asChild
                  className='w-full sm:w-56 h-11 md:h-12 rounded-full bg-primary hover:bg-primary-hover text-white text-sm md:text-base font-bold'
                >
                  <Link href={`/checkout?restaurantId=${group.restaurant.id}`}>
                    Checkout
                  </Link>
                </Button>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Confirm Clear Cart Dialog */}
      <Dialog open={confirmClearOpen} onOpenChange={setConfirmClearOpen}>
        <DialogContent className='sm:max-w-md rounded-2xl bg-white'>
          <DialogHeader>
            <DialogTitle className='text-lg font-extrabold text-neutral-950'>
              Clear your cart?
            </DialogTitle>
            <DialogDescription className='text-sm text-neutral-600'>
              All items from every restaurant in your cart will be permanently
              removed.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className='gap-2 sm:gap-2'>
            <Button
              type='button'
              variant='outline'
              onClick={() => setConfirmClearOpen(false)}
              disabled={clearCart.isPending}
              className='rounded-full font-bold cursor-pointer'
            >
              Cancel
            </Button>
            <Button
              type='button'
              onClick={handleClearCart}
              disabled={clearCart.isPending}
              className='rounded-full bg-primary hover:bg-primary-hover text-white font-bold cursor-pointer'
            >
              {clearCart.isPending ? (
                <>
                  <Loader2 className='w-4 h-4 animate-spin' />
                  <span>Clearing...</span>
                </>
              ) : (
                'Yes, Clear Cart'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
