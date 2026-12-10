'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { FileText, Search, Store, UtensilsCrossed, X } from 'lucide-react';
import {
  AccountSidebar,
  EmptyState,
  ErrorState,
  PageLoader,
} from '@/components/shared';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api';
import { useMyOrders } from '@/lib/query';
import { cn, formatOrderDate, formatRupiah } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';
import { GiveReviewDialog } from './give-review-dialog';

const ORDER_STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'on_the_way', label: 'On the Way' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'done', label: 'Done' },
  { id: 'cancelled', label: 'Canceled' },
] as const;

type StatusTabId = (typeof ORDER_STATUS_TABS)[number]['id'];

export function OrdersContent() {
  const [selectedStatus, setSelectedStatus] = useState<StatusTabId>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [reviewTarget, setReviewTarget] = useState<{
    restaurantId?: number;
    restaurantName: string;
  } | null>(null);

  const hasHydrated = useAuthStore((state) => state._hasHydrated);

  const ordersQuery = useMyOrders({ limit: 50 });

  const filteredOrders = useMemo(() => {
    const orders = ordersQuery.data?.orders ?? [];
    const keyword = searchKeyword.trim().toLowerCase();

    return orders.filter((order) => {
      if (selectedStatus !== 'all') {
        const normalized = order.status?.toLowerCase().replace(/[\s-]+/g, '_');

        const isMatch =
          normalized === selectedStatus ||
          (selectedStatus === 'cancelled' && normalized === 'canceled');

        if (!isMatch) return false;
      }

      if (!keyword) return true;

      const matchTrx = order.transactionId?.toLowerCase().includes(keyword);
      const matchResto = order.restaurants?.some(
        (group) =>
          group.restaurant?.name?.toLowerCase().includes(keyword) ||
          group.items?.some((item) =>
            item.menuName?.toLowerCase().includes(keyword)
          )
      );

      return Boolean(matchTrx || matchResto);
    });
  }, [ordersQuery.data, selectedStatus, searchKeyword]);

  if (!hasHydrated || ordersQuery.isLoading) {
    return <PageLoader label='Loading your orders...' />;
  }

  return (
    <div className='max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10'>
      <div className='flex items-start gap-8'>
        {/* Desktop Account Sidebar */}
        <AccountSidebar />

        {/* Main Content */}
        <div className='flex-1 min-w-0 space-y-5 md:space-y-6'>
          <h1 className='text-2xl md:text-3xl font-extrabold text-neutral-950 tracking-tight'>
            My Orders
          </h1>

          {/* Outer Filter + Order List Container */}
          <div className='foody-card p-4 md:p-6 space-y-5'>
            {/* Search Bar */}
            <div className='relative max-w-xl'>
              <Search className='w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none' />
              <input
                type='text'
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder='Search'
                aria-label='Search orders'
                className='w-full h-11 pl-10 pr-10 rounded-full border border-neutral-200 bg-white text-sm text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20'
              />
              {searchKeyword && (
                <button
                  type='button'
                  onClick={() => setSearchKeyword('')}
                  aria-label='Clear search'
                  className='absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700'
                >
                  <X className='w-4 h-4' />
                </button>
              )}
            </div>

            {/* Status Filter Pills */}
            <div className='flex items-center gap-2.5 overflow-x-auto pb-1'>
              <span className='text-sm font-extrabold text-neutral-950 shrink-0 mr-1'>
                Status
              </span>

              {ORDER_STATUS_TABS.map((tab) => {
                const isActive = selectedStatus === tab.id;
                return (
                  <button
                    key={tab.id}
                    type='button'
                    onClick={() => setSelectedStatus(tab.id)}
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

            {/* Orders List States */}
            {ordersQuery.isError ? (
              <ErrorState
                title='Unable to load orders'
                message={getApiErrorMessage(ordersQuery.error)}
                onRetry={() => ordersQuery.refetch()}
                className='shadow-none border border-neutral-100'
              />
            ) : filteredOrders.length === 0 ? (
              <EmptyState
                icon={<FileText className='w-7 h-7' />}
                title='No orders found'
                description={
                  selectedStatus !== 'all' || searchKeyword
                    ? 'Try switching status filters or clearing your search keyword.'
                    : "You haven't placed any orders yet."
                }
                action={
                  selectedStatus !== 'all' || searchKeyword ? (
                    <Button
                      type='button'
                      variant='outline'
                      onClick={() => {
                        setSelectedStatus('all');
                        setSearchKeyword('');
                      }}
                      className='rounded-full font-bold px-6 cursor-pointer'
                    >
                      Reset Filter
                    </Button>
                  ) : (
                    <Button
                      asChild
                      className='rounded-full bg-primary hover:bg-primary-hover text-white font-bold px-6'
                    >
                      <Link href='/category'>Order Food Now</Link>
                    </Button>
                  )
                }
                className='shadow-none border border-neutral-100'
              />
            ) : (
              <div className='space-y-4'>
                {filteredOrders.map((order) => {
                  const primaryGroup = order.restaurants?.[0];
                  const restaurantName =
                    primaryGroup?.restaurant?.name ?? 'Restaurant';
                  const restaurantId = primaryGroup?.restaurant?.id;
                  const restaurantLogo = primaryGroup?.restaurant?.logo;

                  const allItems =
                    order.restaurants?.flatMap((group) => group.items) ?? [];

                  return (
                    <article
                      key={order.id ?? order.transactionId}
                      className='rounded-2xl border border-neutral-100 bg-white p-4 md:p-5 shadow-2xs space-y-4'
                    >
                      {/* Restaurant Header & Status Badge */}
                      <div className='flex items-center justify-between gap-3'>
                        <div className='flex items-center gap-2.5 min-w-0'>
                          <span className='w-8 h-8 rounded-lg overflow-hidden bg-primary-soft text-primary flex items-center justify-center shrink-0'>
                            {restaurantLogo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={restaurantLogo}
                                alt={restaurantName}
                                className='w-full h-full object-cover'
                              />
                            ) : (
                              <Store className='w-4 h-4' />
                            )}
                          </span>
                          <div className='min-w-0'>
                            <h2 className='text-sm md:text-base font-extrabold text-neutral-950 truncate'>
                              {restaurantName}
                            </h2>
                            {order.createdAt && (
                              <p className='text-[11px] text-neutral-500'>
                                {formatOrderDate(order.createdAt)}
                              </p>
                            )}
                          </div>
                        </div>

                        {order.status && (
                          <span className='px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-bold capitalize shrink-0'>
                            {order.status.replace(/[_-]+/g, ' ')}
                          </span>
                        )}
                      </div>

                      {/* Ordered Items */}
                      <div className='space-y-3'>
                        {allItems.map((item, idx) => (
                          <div
                            key={`${item.menuId}-${idx}`}
                            className='flex items-center gap-3.5'
                          >
                            <div className='w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0 flex items-center justify-center'>
                              {item.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.image}
                                  alt={item.menuName}
                                  className='w-full h-full object-cover'
                                />
                              ) : (
                                <UtensilsCrossed className='w-6 h-6 text-neutral-400' />
                              )}
                            </div>

                            <div className='min-w-0 space-y-0.5'>
                              <h3 className='text-sm md:text-base font-semibold text-neutral-900 truncate'>
                                {item.menuName}
                              </h3>
                              <p className='text-sm md:text-base font-extrabold text-neutral-950'>
                                {item.quantity} x {formatRupiah(item.price)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Divider & Total + Give Review Button */}
                      <div className='border-t border-neutral-100 pt-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5'>
                        <div className='space-y-0.5'>
                          <p className='text-xs font-medium text-neutral-600'>
                            Total
                          </p>
                          <p className='text-base md:text-lg font-extrabold text-neutral-950'>
                            {formatRupiah(order.pricing?.totalPrice ?? 0)}
                          </p>
                        </div>

                        <Button
                          type='button'
                          onClick={() =>
                            setReviewTarget({
                              restaurantId,
                              restaurantName,
                            })
                          }
                          className='w-full sm:w-52 h-11 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-bold cursor-pointer'
                        >
                          Give Review
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Give Review Modal */}
      <GiveReviewDialog
        open={Boolean(reviewTarget)}
        onOpenChange={(open) => {
          if (!open) setReviewTarget(null);
        }}
        restaurantId={reviewTarget?.restaurantId}
        restaurantName={reviewTarget?.restaurantName ?? 'Restaurant'}
      />
    </div>
  );
}
