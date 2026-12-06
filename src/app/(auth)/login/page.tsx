import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLoader } from '@/components/shared';
import { LoginForm } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Sign In — Foody',
  description: 'Sign in to your Foody account to order your favorite meals.',
};

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader label='Loading sign in...' />}>
      <LoginForm />
    </Suspense>
  );
}
