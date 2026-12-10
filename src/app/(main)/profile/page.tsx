import type { Metadata } from 'next';
import { ProfileContent } from '@/features/profile';

export const metadata: Metadata = {
  title: 'Profile — Foody',
  description: 'Manage your personal profile and contact information.',
};

export default function ProfilePage() {
  return <ProfileContent />;
}
