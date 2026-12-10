import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLoader } from '@/components/shared';
import { CheckoutContent } from '@/features/checkout';

export const metadata: Metadata = {
  title: 'Checkout — Foody',
  description: 'Confirm your delivery address and payment method.',
};

export default function CheckoutPage() {
  return (
    <Suspense fallback={<PageLoader label='Preparing checkout...' />}>
      <CheckoutContent />
    </Suspense>
  );
}
