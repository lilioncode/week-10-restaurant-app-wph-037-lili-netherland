'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  deliveryAddressSchema,
  type DeliveryAddressFormValues,
} from '@/lib/validation';

interface DeliveryAddressDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultAddress: string;
  defaultPhone: string;
  onSave: (values: DeliveryAddressFormValues) => void;
}

export function DeliveryAddressDialog({
  open,
  onOpenChange,
  defaultAddress,
  defaultPhone,
  onSave,
}: DeliveryAddressDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DeliveryAddressFormValues>({
    resolver: zodResolver(deliveryAddressSchema),
    defaultValues: {
      deliveryAddress: defaultAddress,
      phone: defaultPhone,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        deliveryAddress: defaultAddress,
        phone: defaultPhone,
      });
    }
  }, [open, defaultAddress, defaultPhone, reset]);

  const onSubmit = (values: DeliveryAddressFormValues) => {
    onSave(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md rounded-2xl bg-white'>
        <DialogHeader>
          <DialogTitle className='text-lg font-extrabold text-neutral-950'>
            Change Delivery Address
          </DialogTitle>
          <DialogDescription className='text-sm text-neutral-600'>
            Make sure your address and active phone number are accurate for the
            courier.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className='space-y-4'
        >
          <div className='space-y-1.5'>
            <Label
              htmlFor='dialog-address'
              className='text-sm font-bold text-neutral-900'
            >
              Delivery Address
            </Label>
            <Textarea
              id='dialog-address'
              rows={3}
              placeholder='Jl. Sudirman No. 25, Jakarta Pusat, 10220'
              aria-invalid={Boolean(errors.deliveryAddress)}
              className={cn(
                'rounded-xl border-neutral-300 bg-white text-sm text-neutral-950 focus-visible:ring-primary/25 focus-visible:border-primary',
                errors.deliveryAddress &&
                  'border-destructive focus-visible:border-destructive'
              )}
              {...register('deliveryAddress')}
            />
            {errors.deliveryAddress && (
              <p className='text-xs font-medium text-destructive'>
                {errors.deliveryAddress.message}
              </p>
            )}
          </div>

          <div className='space-y-1.5'>
            <Label
              htmlFor='dialog-phone'
              className='text-sm font-bold text-neutral-900'
            >
              Phone Number
            </Label>
            <Input
              id='dialog-phone'
              type='tel'
              placeholder='081234567890'
              aria-invalid={Boolean(errors.phone)}
              className={cn(
                'h-11 rounded-xl border-neutral-300 bg-white text-sm text-neutral-950 focus-visible:ring-primary/25 focus-visible:border-primary',
                errors.phone &&
                  'border-destructive focus-visible:border-destructive'
              )}
              {...register('phone')}
            />
            {errors.phone && (
              <p className='text-xs font-medium text-destructive'>
                {errors.phone.message}
              </p>
            )}
          </div>

          <DialogFooter className='gap-2 pt-2'>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
              className='rounded-full font-bold cursor-pointer'
            >
              Cancel
            </Button>
            <Button
              type='submit'
              className='rounded-full bg-primary hover:bg-primary-hover text-white font-bold px-6 cursor-pointer'
            >
              Save Address
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
