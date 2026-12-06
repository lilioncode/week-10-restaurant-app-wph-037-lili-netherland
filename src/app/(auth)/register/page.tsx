import type { Metadata } from 'next';
import { RegisterForm } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Sign Up — Foody',
  description:
    'Create a Foody account and start exploring culinary experiences.',
};

export default function RegisterPage() {
  return <RegisterForm />;
}
