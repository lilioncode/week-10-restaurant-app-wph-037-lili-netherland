import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLoader } from '@/components/shared';
import { CategoryContent } from '@/features/resto';

export const metadata: Metadata = {
  title: 'Explore Restaurants — Foody',
  description: 'Filter and search restaurants by distance, price, and rating.',
};

export default function CategoryPage() {
  return (
    <Suspense fallback={<PageLoader label='Loading restaurants...' />}>
      <CategoryContent />
    </Suspense>
  );
}
