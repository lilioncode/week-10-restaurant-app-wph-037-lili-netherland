'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Loader2,
  MapPin,
  ShoppingBag,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import {
  EmptyState,
  ErrorState,
  PageLoader,
  QuantityStepper,
} from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { getApiErrorMessage } from '@/lib/api';
import {
  useCart,
  useCheckout,
  useRemoveCartItem,
  useUpdateCartItem,
} from '@/lib/query';
import { cn, formatRupiah } from '@/lib/utils';
import {
  PAYMENT_METHODS,
  checkoutSchema,
  type CheckoutFormValues,
  type DeliveryAddressFormValues,
} from '@/lib/validation';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import { DeliveryAddressDialog } from './delivery-address-dialog';

const DELIVERY_FEE = 10000;
const SERVICE_FEE = 1000;

const BANK_LOGO_MAP: Record<(typeof PAYMENT_METHODS)[number]['id'], string> = {
  BNI: '/assets/bank-bni.png',
  BRI: '/assets/bank-bri.png',
  BCA: '/assets/bank-bca.png',
  MANDIRI: '/assets/bank-mandiri.png',
};

export function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const restaurantIdParam = searchParams.get('restaurantId');

  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [pendingItemId, setPendingItemId] = useState<number | null>(null);

  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const deliveryInfo = useUiStore((state) => state.deliveryInfo);
  const setDeliveryInfo = useUiStore((state) => state.setDeliveryInfo);

  const cartQuery = useCart();
  const updateCartItem = useUpdateCartItem();
  const removeCartItem = useRemoveCartItem();
  const checkoutMutation = useCheckout();

  const resolvedAddress = deliveryInfo.address || '';
  const resolvedPhone = deliveryInfo.phone || user?.phone || '';

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryAddress: resolvedAddress,
      phone: resolvedPhone,
      paymentMethod: PAYMENT_METHODS[0].value,
      notes: '',
    },
  });

  // Sinkronkan phone/address saat profil user atau store UI selesai dimuat
  useEffect(() => {
    if (resolvedAddress) {
      setValue('deliveryAddress', resolvedAddress);
    }
    if (resolvedPhone) {
      setValue('phone', resolvedPhone);
    }
  }, [resolvedAddress, resolvedPhone, setValue]);

  const currentAddress = useWatch({ control, name: 'deliveryAddress' }) ?? '';
  const currentPhone = useWatch({ control, name: 'phone' }) ?? '';

  // Filter grup restoran jika user masuk dari tombol Checkout resto tertentu
  const checkoutGroups = useMemo(() => {
    const allGroups = cartQuery.data?.cart ?? [];
    if (!restaurantIdParam) return allGroups;

    const targetId = Number(restaurantIdParam);
    const matched = allGroups.filter((g) => g.restaurant.id === targetId);
    return matched.length > 0 ? matched : allGroups;
  }, [cartQuery.data, restaurantIdParam]);

  const { totalItems, subtotal } = useMemo(() => {
    let itemsCount = 0;
    let sumPrice = 0;

    for (const group of checkoutGroups) {
      sumPrice += group.subtotal;
      for (const item of group.items) {
        itemsCount += item.quantity;
      }
    }

    return { totalItems: itemsCount, subtotal: sumPrice };
  }, [checkoutGroups]);

  const grandTotal = subtotal + DELIVERY_FEE + SERVICE_FEE;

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

  const handleSaveAddress = (values: DeliveryAddressFormValues) => {
    setDeliveryInfo({
      address: values.deliveryAddress,
      phone: values.phone,
    });
    setValue('deliveryAddress', values.deliveryAddress, {
      shouldValidate: true,
    });
    setValue('phone', values.phone, { shouldValidate: true });
  };

  const onSubmit = (values: CheckoutFormValues) => {
    if (checkoutGroups.length === 0) return;

    const restaurantsPayload = checkoutGroups.map((group) => ({
      restaurantId: group.restaurant.id,
      items: group.items.map((item) => ({
        menuId: item.menu.id,
        quantity: item.quantity,
      })),
    }));

    checkoutMutation.mutate(
      {
        restaurants: restaurantsPayload,
        deliveryAddress: values.deliveryAddress,
        phone: values.phone,
        paymentMethod: values.paymentMethod,
        notes: values.notes?.trim() || undefined,
      },
      {
        onSuccess: () => {
          router.replace('/checkout/success');
        },
      }
    );
  };

  if (!hasHydrated || cartQuery.isLoading) {
    return <PageLoader label='Preparing checkout...' />;
  }

  if (cartQuery.isError) {
    return (
      <div className='max-w-5xl mx-auto px-4 md:px-8 py-10'>
        <ErrorState
          title='Unable to load checkout'
          message={getApiErrorMessage(cartQuery.error)}
          onRetry={() => cartQuery.refetch()}
        />
      </div>
    );
  }

  if (checkoutGroups.length === 0) {
    return (
      <div className='max-w-3xl mx-auto px-4 md:px-8 py-10'>
        <EmptyState
          icon={<ShoppingBag className='w-7 h-7' />}
          title='No items ready for checkout'
          description='Add some menu items to your cart first before checking out.'
          action={
            <Button
              asChild
              className='h-11 px-8 rounded-full bg-primary hover:bg-primary-hover text-white font-bold'
            >
              <Link href='/category'>Browse Restaurants</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className='max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-5 md:space-y-6'>
      <h1 className='text-2xl md:text-3xl font-extrabold text-neutral-950 tracking-tight'>
        Checkout
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className='grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-start'
      >
        {/* Left Column: Delivery Address + Order Items + Notes */}
        <div className='lg:col-span-7 space-y-5'>
          {/* Delivery Address Card */}
          <section className='foody-card p-4 md:p-6 space-y-3'>
            <div className='flex items-center gap-2'>
              <span className='w-7 h-7 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0'>
                <MapPin className='w-4 h-4 fill-primary/15' />
              </span>
              <h2 className='text-base md:text-lg font-extrabold text-neutral-950'>
                Delivery Address
              </h2>
            </div>

            <div className='space-y-1 text-sm text-neutral-800'>
              <p className='font-medium leading-relaxed'>
                {currentAddress || 'No delivery address set yet.'}
              </p>
              <p className='font-medium text-neutral-700'>
                {currentPhone || 'No phone number set yet.'}
              </p>
            </div>

            {(errors.deliveryAddress || errors.phone) && (
              <p className='text-xs font-semibold text-destructive'>
                {errors.deliveryAddress?.message || errors.phone?.message}
              </p>
            )}

            <div className='pt-1'>
              <Button
                type='button'
                variant='outline'
                onClick={() => setAddressDialogOpen(true)}
                className='h-9 md:h-10 px-6 rounded-full border-neutral-300 bg-white text-neutral-950 text-xs md:text-sm font-bold hover:bg-neutral-100 cursor-pointer'
              >
                Change
              </Button>
            </div>
          </section>

          {/* Restaurant Items Card(s) */}
          {checkoutGroups.map((group) => (
            <section
              key={group.restaurant.id}
              className='foody-card p-4 md:p-6 space-y-4 md:space-y-5'
            >
              <div className='flex items-center justify-between gap-3'>
                <div className='flex items-center gap-2.5 min-w-0'>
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
                  <h2 className='text-base md:text-lg font-extrabold text-neutral-950 truncate'>
                    {group.restaurant.name}
                  </h2>
                </div>

                <Button
                  asChild
                  variant='outline'
                  className='h-9 px-4 md:px-5 rounded-full border-neutral-300 bg-white text-neutral-950 text-xs md:text-sm font-bold hover:bg-neutral-100 shrink-0'
                >
                  <Link href={`/resto/${group.restaurant.id}`}>Add item</Link>
                </Button>
              </div>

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
                          <h3 className='text-sm md:text-base font-semibold text-neutral-900 truncate'>
                            {item.menu.foodName}
                          </h3>
                          <p className='text-sm md:text-base font-extrabold text-neutral-950'>
                            {formatRupiah(item.menu.price)}
                          </p>
                        </div>
                      </div>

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
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Optional Order Notes */}
          <section className='foody-card p-4 md:p-6 space-y-2'>
            <Label
              htmlFor='checkout-notes'
              className='text-sm font-extrabold text-neutral-950'
            >
              Notes{' '}
              <span className='font-medium text-neutral-400'>(Optional)</span>
            </Label>
            <Textarea
              id='checkout-notes'
              rows={2}
              placeholder='Add delivery instructions or food preferences (e.g., extra spicy, ring the bell)...'
              disabled={checkoutMutation.isPending}
              className={cn(
                'rounded-xl border-neutral-200 bg-neutral-50/50 text-sm text-neutral-950 placeholder:text-neutral-400 focus-visible:ring-primary/20 focus-visible:border-primary',
                errors.notes && 'border-destructive'
              )}
              {...register('notes')}
            />
            {errors.notes && (
              <p className='text-xs font-medium text-destructive'>
                {errors.notes.message}
              </p>
            )}
          </section>
        </div>

        {/* Right Column: Ticket Card — Payment Method & Payment Summary */}
        <aside className='lg:col-span-5'>
          <div className='foody-card px-4 py-5 md:py-6 space-y-5 lg:sticky lg:top-28'>
            {/* Payment Method */}
            <div className='space-y-3'>
              <h2 className='text-base md:text-lg font-extrabold text-neutral-950'>
                Payment Method
              </h2>

              <Controller
                control={control}
                name='paymentMethod'
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className='gap-0 divide-y divide-neutral-100'
                  >
                    {PAYMENT_METHODS.map((method) => {
                      const radioId = `payment-${method.id}`;
                      return (
                        <Label
                          key={method.id}
                          htmlFor={radioId}
                          className='flex items-center justify-between gap-3 py-3 cursor-pointer'
                        >
                          <span className='flex items-center gap-3 min-w-0'>
                            <Image
                              src={BANK_LOGO_MAP[method.id]}
                              alt={method.label}
                              width={40}
                              height={40}
                              className='w-10 h-10 object-contain shrink-0 rounded-lg'
                            />
                            <span className='text-sm font-medium text-neutral-900 truncate'>
                              {method.label}
                            </span>
                          </span>

                          <RadioGroupItem
                            id={radioId}
                            value={method.value}
                            className='size-5 border-neutral-300 text-primary focus-visible:ring-primary data-[state=checked]:border-primary'
                          />
                        </Label>
                      );
                    })}
                  </RadioGroup>
                )}
              />

              {errors.paymentMethod && (
                <p className='text-xs font-medium text-destructive'>
                  {errors.paymentMethod.message}
                </p>
              )}
            </div>

            {/* Ticket Cutout Dashed Divider */}
            <div className='ticket-divider' />

            {/* Payment Summary */}
            <div className='space-y-4'>
              <h2 className='text-base md:text-lg font-extrabold text-neutral-950'>
                Payment Summary
              </h2>

              <div className='space-y-2.5 text-sm'>
                <div className='flex items-center justify-between gap-4'>
                  <span className='text-neutral-700'>
                    Price ( {totalItems} {totalItems > 1 ? 'items' : 'item'})
                  </span>
                  <span className='font-bold text-neutral-950'>
                    {formatRupiah(subtotal)}
                  </span>
                </div>

                <div className='flex items-center justify-between gap-4'>
                  <span className='text-neutral-700'>Delivery Fee</span>
                  <span className='font-bold text-neutral-950'>
                    {formatRupiah(DELIVERY_FEE)}
                  </span>
                </div>

                <div className='flex items-center justify-between gap-4'>
                  <span className='text-neutral-700'>Service Fee</span>
                  <span className='font-bold text-neutral-950'>
                    {formatRupiah(SERVICE_FEE)}
                  </span>
                </div>

                <div className='flex items-center justify-between gap-4 pt-2 border-t border-neutral-100 text-base'>
                  <span className='font-medium text-neutral-900'>Total</span>
                  <span className='font-extrabold text-neutral-950'>
                    {formatRupiah(grandTotal)}
                  </span>
                </div>
              </div>

              <Button
                type='submit'
                disabled={checkoutMutation.isPending}
                className='w-full h-12 rounded-full bg-primary hover:bg-primary-hover text-white text-sm md:text-base font-bold cursor-pointer mt-2'
              >
                {checkoutMutation.isPending ? (
                  <>
                    <Loader2 className='w-4 h-4 animate-spin' />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  'Buy'
                )}
              </Button>
            </div>
          </div>
        </aside>
      </form>

      {/* Edit Delivery Address Modal */}
      <DeliveryAddressDialog
        open={addressDialogOpen}
        onOpenChange={setAddressDialogOpen}
        defaultAddress={currentAddress}
        defaultPhone={currentPhone}
        onSave={handleSaveAddress}
      />
    </div>
  );
}
