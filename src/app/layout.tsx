import type { Metadata } from 'next';
import { Nunito } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-nunito',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Foody — Explore Culinary Experiences',
  description:
    'Search and refine your choice to discover the perfect restaurant. Order online or visit our nearest branch.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='id' data-scroll-behavior='smooth' className={nunito.variable}>
      <body className='min-h-screen bg-background font-sans text-foreground antialiased'>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
