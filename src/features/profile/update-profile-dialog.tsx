'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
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
import { useUpdateProfile } from '@/lib/query';
import { cn } from '@/lib/utils';
import {
  updateProfileSchema,
  type UpdateProfileFormValues,
} from '@/lib/validation';
import type { User } from '@/types';

interface UpdateProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User;
}

export function UpdateProfileDialog({
  open,
  onOpenChange,
  user,
}: UpdateProfileDialogProps) {
  const updateProfileMutation = useUpdateProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user.name ?? '',
      email: user.email ?? '',
      phone: user.phone ?? '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: user.name ?? '',
        email: user.email ?? '',
        phone: user.phone ?? '',
      });
    }
  }, [open, user, reset]);

  const onSubmit = (values: UpdateProfileFormValues) => {
    updateProfileMutation.mutate(
      {
        name: values.name,
        email: values.email,
        phone: values.phone,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md rounded-2xl bg-white'>
        <DialogHeader>
          <DialogTitle className='text-lg font-extrabold text-neutral-950'>
            Update Profile
          </DialogTitle>
          <DialogDescription className='text-sm text-neutral-600'>
            Update your personal account information below.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className='space-y-4'
        >
          <div className='space-y-1.5'>
            <Label
              htmlFor='profile-name'
              className='text-sm font-bold text-neutral-900'
            >
              Name
            </Label>
            <Input
              id='profile-name'
              type='text'
              disabled={updateProfileMutation.isPending}
              aria-invalid={Boolean(errors.name)}
              className={cn(
                'h-11 rounded-xl border-neutral-300 bg-white text-sm text-neutral-950 focus-visible:ring-primary/25 focus-visible:border-primary',
                errors.name && 'border-destructive'
              )}
              {...register('name')}
            />
            {errors.name && (
              <p className='text-xs font-medium text-destructive'>
                {errors.name.message}
              </p>
            )}
          </div>

          <div className='space-y-1.5'>
            <Label
              htmlFor='profile-email'
              className='text-sm font-bold text-neutral-900'
            >
              Email
            </Label>
            <Input
              id='profile-email'
              type='email'
              disabled={updateProfileMutation.isPending}
              aria-invalid={Boolean(errors.email)}
              className={cn(
                'h-11 rounded-xl border-neutral-300 bg-white text-sm text-neutral-950 focus-visible:ring-primary/25 focus-visible:border-primary',
                errors.email && 'border-destructive'
              )}
              {...register('email')}
            />
            {errors.email && (
              <p className='text-xs font-medium text-destructive'>
                {errors.email.message}
              </p>
            )}
          </div>

          <div className='space-y-1.5'>
            <Label
              htmlFor='profile-phone'
              className='text-sm font-bold text-neutral-900'
            >
              Nomor Handphone
            </Label>
            <Input
              id='profile-phone'
              type='tel'
              disabled={updateProfileMutation.isPending}
              aria-invalid={Boolean(errors.phone)}
              className={cn(
                'h-11 rounded-xl border-neutral-300 bg-white text-sm text-neutral-950 focus-visible:ring-primary/25 focus-visible:border-primary',
                errors.phone && 'border-destructive'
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
              disabled={updateProfileMutation.isPending}
              className='rounded-full font-bold cursor-pointer'
            >
              Cancel
            </Button>
            <Button
              type='submit'
              disabled={updateProfileMutation.isPending}
              className='rounded-full bg-primary hover:bg-primary-hover text-white font-bold px-6 cursor-pointer'
            >
              {updateProfileMutation.isPending ? (
                <>
                  <Loader2 className='w-4 h-4 animate-spin' />
                  <span>Saving...</span>
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
