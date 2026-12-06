import type { Metadata } from 'next';
import { RestoDetailContent } from '@/features/resto';

export const metadata: Metadata = {
  title: 'Restaurant Detail — Foody',
  description: 'View restaurant menu, prices, and customer reviews.',
};

interface RestoDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function RestoDetailPage({
  params,
}: RestoDetailPageProps) {
  const { id } = await params;
  return <RestoDetailContent restoId={id} />;
}
