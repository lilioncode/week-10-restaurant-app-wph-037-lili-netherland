'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getApiErrorMessage } from '@/lib/api';
import { useRegister } from '@/lib/query';
import { cn } from '@/lib/utils';
import { registerSchema, type RegisterFormValues } from '@/lib/validation';
import { AuthShell } from './auth-shell';

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const registerMutation = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = (values: RegisterFormValues) => {
    registerMutation.mutate(
      {
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      },
      {
        onSuccess: () => {
          router.replace('/');
        },
      }
    );
  };

  const apiError = registerMutation.isError
    ? getApiErrorMessage(
        registerMutation.error,
        'Registration failed. Please check your details.'
      )
    : null;

  return (
    <AuthShell activeTab='register'>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className='space-y-3.5'
      >
        {/* Banner Error Server */}
        {apiError && (
          <div
            role='alert'
            className='flex items-start gap-2.5 p-3 rounded-xl bg-primary-soft border border-primary/20 text-primary text-xs font-semibold'
          >
            <AlertCircle className='w-4 h-4 shrink-0 mt-0.5' />
            <span>{apiError}</span>
          </div>
        )}

        {/* Name */}
        <div className='space-y-1.5'>
          <Input
            id='name'
            type='text'
            placeholder='Name'
            autoComplete='name'
            aria-invalid={Boolean(errors.name)}
            disabled={registerMutation.isPending}
            className={cn(
              'h-12 px-4 rounded-xl border-neutral-300 bg-white text-sm text-neutral-950 placeholder:text-neutral-500 focus-visible:ring-primary/25 focus-visible:border-primary',
              errors.name &&
                'border-destructive focus-visible:border-destructive'
            )}
            {...register('name')}
          />
          {errors.name && (
            <p className='text-xs font-medium text-destructive'>
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div className='space-y-1.5'>
          <Input
            id='email'
            type='email'
            placeholder='Email'
            autoComplete='email'
            aria-invalid={Boolean(errors.email)}
            disabled={registerMutation.isPending}
            className={cn(
              'h-12 px-4 rounded-xl border-neutral-300 bg-white text-sm text-neutral-950 placeholder:text-neutral-500 focus-visible:ring-primary/25 focus-visible:border-primary',
              errors.email &&
                'border-destructive focus-visible:border-destructive'
            )}
            {...register('email')}
          />
          {errors.email && (
            <p className='text-xs font-medium text-destructive'>
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Number Phone */}
        <div className='space-y-1.5'>
          <Input
            id='phone'
            type='tel'
            placeholder='Number Phone'
            autoComplete='tel'
            aria-invalid={Boolean(errors.phone)}
            disabled={registerMutation.isPending}
            className={cn(
              'h-12 px-4 rounded-xl border-neutral-300 bg-white text-sm text-neutral-950 placeholder:text-neutral-500 focus-visible:ring-primary/25 focus-visible:border-primary',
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

        {/* Password */}
        <div className='space-y-1.5'>
          <div className='relative'>
            <Input
              id='password'
              type={showPassword ? 'text' : 'password'}
              placeholder='Password'
              autoComplete='new-password'
              aria-invalid={Boolean(errors.password)}
              disabled={registerMutation.isPending}
              className={cn(
                'h-12 pl-4 pr-11 rounded-xl border-neutral-300 bg-white text-sm text-neutral-950 placeholder:text-neutral-500 focus-visible:ring-primary/25 focus-visible:border-primary',
                errors.password &&
                  'border-destructive focus-visible:border-destructive'
              )}
              {...register('password')}
            />
            <button
              type='button'
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className='absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-950 transition-colors'
            >
              {showPassword ? (
                <EyeOff className='w-4 h-4' />
              ) : (
                <Eye className='w-4 h-4' />
              )}
            </button>
          </div>
          {errors.password && (
            <p className='text-xs font-medium text-destructive'>
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div className='space-y-1.5'>
          <div className='relative'>
            <Input
              id='confirmPassword'
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder='Confirm Password'
              autoComplete='new-password'
              aria-invalid={Boolean(errors.confirmPassword)}
              disabled={registerMutation.isPending}
              className={cn(
                'h-12 pl-4 pr-11 rounded-xl border-neutral-300 bg-white text-sm text-neutral-950 placeholder:text-neutral-500 focus-visible:ring-primary/25 focus-visible:border-primary',
                errors.confirmPassword &&
                  'border-destructive focus-visible:border-destructive'
              )}
              {...register('confirmPassword')}
            />
            <button
              type='button'
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword
                  ? 'Hide confirm password'
                  : 'Show confirm password'
              }
              className='absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-950 transition-colors'
            >
              {showConfirmPassword ? (
                <EyeOff className='w-4 h-4' />
              ) : (
                <Eye className='w-4 h-4' />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className='text-xs font-medium text-destructive'>
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Tombol Submit */}
        <Button
          type='submit'
          disabled={registerMutation.isPending}
          className='w-full h-12 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-none cursor-pointer mt-2'
        >
          {registerMutation.isPending ? (
            <>
              <Loader2 className='w-4 h-4 animate-spin' />
              <span>Creating account...</span>
            </>
          ) : (
            'Register'
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
