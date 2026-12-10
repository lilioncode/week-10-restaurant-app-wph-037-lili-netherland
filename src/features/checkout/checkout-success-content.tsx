'use client';

import Link from 'next/link';
import { Check, ReceiptText } from 'lucide-react';
import { BrandLogo, EmptyState } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { formatOrderDate, formatRupiah } from '@/lib/utils';
import { useUiStore } from '@/stores/ui';

export function CheckoutSuccessContent() {
  const lastOrder = useUiStore((state) => state.lastTransaction);

  if (!lastOrder) {
    return (
      <div className='min-h-screen flex flex-col items-center justify-center px-4 py-10 gap-6'>
        <BrandLogo variant='red' size={38} />
        <div className='w-full max-w-md'>
          <EmptyState
            icon={<ReceiptText className='w-7 h-7' />}
            title='No recent payment receipt'
            description='Your order history is always available in My Orders.'
            action={
              <div className='flex flex-wrap items-center justify-center gap-3'>
                <Button
                  asChild
                  className='rounded-full bg-primary hover:bg-primary-hover text-white font-bold px-6'
                >
                  <Link href='/orders'>See My Orders</Link>
                </Button>
                <Button
                  asChild
                  variant='outline'
                  className='rounded-full font-bold px-6'
                >
                  <Link href='/'>Back to Home</Link>
                </Button>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  const totalItems = lastOrder.restaurants.reduce(
    (sum, group) =>
      sum + group.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );

  return (
    <div className='min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-neutral-50'>
      <div className='w-full max-w-[420px] flex flex-col items-center gap-6'>
        <BrandLogo variant='red' size={40} />

        {/* Receipt Ticket Card */}
        <section className='w-full foody-card px-4 py-6 md:py-7 space-y-5'>
          {/* Success Header */}
          <div className='flex flex-col items-center text-center space-y-2.5'>
            <div className='w-16 h-16 rounded-full bg-accent-success text-white flex items-center justify-center shadow-sm'>
              <Check className='w-9 h-9 stroke-[3]' />
            </div>

            <div className='space-y-1'>
              <h1 className='text-xl md:text-2xl font-extrabold text-neutral-950'>
                Payment Success
              </h1>
              <p className='text-sm text-neutral-600'>
                Your payment has been successfully processed.
              </p>
            </div>
          </div>

          <div className='ticket-divider' />

          {/* Receipt Breakdown */}
          <div className='space-y-3 text-sm'>
            <div className='flex items-center justify-between gap-4'>
              <span className='text-neutral-600'>Date</span>
              <span className='font-bold text-neutral-950 text-right'>
                {formatOrderDate(lastOrder.createdAt)}
              </span>
            </div>

            <div className='flex items-center justify-between gap-4'>
              <span className='text-neutral-600'>Payment Method</span>
              <span className='font-bold text-neutral-950 text-right'>
                {lastOrder.paymentMethod}
              </span>
            </div>

            <div className='flex items-center justify-between gap-4'>
              <span className='text-neutral-600'>
                Price ( {totalItems} {totalItems > 1 ? 'items' : 'item'})
              </span>
              <span className='font-bold text-neutral-950'>
                {formatRupiah(lastOrder.pricing.subtotal)}
              </span>
            </div>

            <div className='flex items-center justify-between gap-4'>
              <span className='text-neutral-600'>Delivery Fee</span>
              <span className='font-bold text-neutral-950'>
                {formatRupiah(lastOrder.pricing.deliveryFee)}
              </span>
            </div>

            <div className='flex items-center justify-between gap-4'>
              <span className='text-neutral-600'>Service Fee</span>
              <span className='font-bold text-neutral-950'>
                {formatRupiah(lastOrder.pricing.serviceFee)}
              </span>
            </div>
          </div>

          <div className='ticket-divider' />

          {/* Total & CTA */}
          <div className='space-y-5'>
            <div className='flex items-center justify-between gap-4 text-base'>
              <span className='font-medium text-neutral-900'>Total</span>
              <span className='text-lg font-extrabold text-neutral-950'>
                {formatRupiah(lastOrder.pricing.totalPrice)}
              </span>
            </div>

            <Button
              asChild
              className='w-full h-12 rounded-full bg-primary hover:bg-primary-hover text-white text-sm md:text-base font-bold'
            >
              <Link href='/orders'>See My Orders</Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
