'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getApiErrorMessage } from '@/lib/api';
import { useLogin } from '@/lib/query';
import { cn } from '@/lib/utils';
import { loginSchema, type LoginFormValues } from '@/lib/validation';
import { AuthShell } from './auth-shell';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useLogin();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(
      {
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      },
      {
        onSuccess: () => {
          const redirectParam = searchParams.get('redirect');
          const safeRedirect =
            redirectParam &&
            redirectParam.startsWith('/') &&
            !redirectParam.startsWith('//')
              ? redirectParam
              : '/';
          router.replace(safeRedirect);
        },
      }
    );
  };

  const apiError = loginMutation.isError
    ? getApiErrorMessage(loginMutation.error, 'Invalid email or password.')
    : null;

  return (
    <AuthShell activeTab='login'>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className='space-y-4'>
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

        {/* Email */}
        <div className='space-y-1.5'>
          <Input
            id='email'
            type='email'
            placeholder='Email'
            autoComplete='email'
            aria-invalid={Boolean(errors.email)}
            disabled={loginMutation.isPending}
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

        {/* Password */}
        <div className='space-y-1.5'>
          <div className='relative'>
            <Input
              id='password'
              type={showPassword ? 'text' : 'password'}
              placeholder='Password'
              autoComplete='current-password'
              aria-invalid={Boolean(errors.password)}
              disabled={loginMutation.isPending}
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

        {/* Remember Me */}
        <Controller
          control={control}
          name='rememberMe'
          render={({ field }) => (
            <div className='flex items-center gap-2.5 pt-0.5'>
              <Checkbox
                id='rememberMe'
                checked={Boolean(field.value)}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                disabled={loginMutation.isPending}
                className='size-5 rounded-md border-neutral-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary data-[state=checked]:text-white'
              />
              <Label
                htmlFor='rememberMe'
                className='text-sm font-medium text-neutral-900 cursor-pointer select-none'
              >
                Remember Me
              </Label>
            </div>
          )}
        />

        {/* Tombol Submit */}
        <Button
          type='submit'
          disabled={loginMutation.isPending}
          className='w-full h-12 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-none cursor-pointer'
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 className='w-4 h-4 animate-spin' />
              <span>Signing in...</span>
            </>
          ) : (
            'Login'
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
