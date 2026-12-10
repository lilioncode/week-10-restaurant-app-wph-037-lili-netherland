import type { Metadata } from 'next';
import { OrdersContent } from '@/features/order';

export const metadata: Metadata = {
  title: 'My Orders — Foody',
  description: 'Track your current orders and review your past order history.',
};

export default function OrdersPage() {
  return <OrdersContent />;
}
