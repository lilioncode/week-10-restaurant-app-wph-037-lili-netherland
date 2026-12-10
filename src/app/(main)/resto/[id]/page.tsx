import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLoader } from '@/components/shared';
import { RestoDetailContent } from '@/features/resto';

export const metadata: Metadata = {
  title: 'Restaurant Detail — Foody',
  description: 'View restaurant menu, prices, and customer reviews.',
};

interface RestoDetailPageProps {
  params: Promise<{ id: string }>;
}

async function RestoDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RestoDetailContent restoId={id} />;
}

export default function RestoDetailPage({ params }: RestoDetailPageProps) {
  return (
    <Suspense fallback={<PageLoader label='Loading restaurant details...' />}>
      <RestoDetailLoader params={params} />
    </Suspense>
  );
}
