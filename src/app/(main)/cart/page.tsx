import type { Metadata } from 'next';
import { CartContent } from '@/features/cart';

export const metadata: Metadata = {
  title: 'My Cart — Foody',
  description: 'Review items in your cart and proceed to checkout.',
};

export default function CartPage() {
  return <CartContent />;
}
