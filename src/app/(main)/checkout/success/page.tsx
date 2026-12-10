import type { Metadata } from 'next';
import { CheckoutSuccessContent } from '@/features/checkout';

export const metadata: Metadata = {
  title: 'Payment Success — Foody',
  description: 'Your payment has been successfully processed.',
};

export default function CheckoutSuccessPage() {
  return <CheckoutSuccessContent />;
}
