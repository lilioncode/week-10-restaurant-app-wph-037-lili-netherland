import Image from 'next/image';
import Link from 'next/link';
import { BrandLogo } from './brand-logo';

const EXPLORE_LINKS = [
  { label: 'All Food', href: '/category' },
  { label: 'Nearby', href: '/category?distance=nearby' },
  { label: 'Discount', href: '/category?category=discount' },
  { label: 'Best Seller', href: '/category?mode=bestseller' },
  { label: 'Delivery', href: '/category?category=delivery' },
  { label: 'Lunch', href: '/category?category=lunch' },
];

const HELP_LINKS = [
  { label: 'How to Order', href: '/category' },
  { label: 'Payment Methods', href: '/checkout' },
  { label: 'Track My Order', href: '/orders' },
  { label: 'FAQ', href: '/profile' },
  { label: 'Contact Us', href: '/profile' },
];

const SOCIAL_LINKS = [
  { label: 'Facebook', href: '#', iconSrc: '/assets/facebook.svg' },
  { label: 'Instagram', href: '#', iconSrc: '/assets/instagram.svg' },
  { label: 'LinkedIn', href: '#', iconSrc: '/assets/linkedin.svg' },
  { label: 'TikTok', href: '#', iconSrc: '/assets/tiktok.svg' },
];

export function Footer() {
  return (
    <footer className='bg-neutral-950 text-white mt-auto'>
      <div className='max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-16'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8'>
          {/* Brand & Social */}
          <div className='lg:col-span-5 space-y-5'>
            <BrandLogo variant='footer' size={40} className='gap-3' />

            <p className='text-sm text-neutral-300 leading-relaxed max-w-sm'>
              Enjoy homemade flavors &amp; chef&apos;s signature dishes, freshly
              prepared every day. Order online or visit our nearest branch.
            </p>

            <div className='space-y-3 pt-2'>
              <p className='text-sm font-bold text-white'>
                Follow on Social Media
              </p>
              <div className='flex items-center gap-3'>
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-label={item.label}
                    className='w-10 h-10 rounded-full border border-neutral-800 flex items-center justify-center hover:border-primary hover:bg-primary/15 transition-colors'
                  >
                    <Image
                      src={item.iconSrc}
                      alt={item.label}
                      width={16}
                      height={16}
                      className='w-4 h-4 object-contain'
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* EXPLORE & HELP */}
          <div className='lg:col-span-6 lg:col-start-7 grid grid-cols-2 gap-8'>
            <div>
              <h3 className='text-sm font-bold text-white mb-4'>Explore</h3>
              <ul className='space-y-3'>
                {EXPLORE_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className='text-sm text-neutral-300 hover:text-white transition-colors'
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className='text-sm font-bold text-white mb-4'>Help</h3>
              <ul className='space-y-3'>
                {HELP_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className='text-sm text-neutral-300 hover:text-white transition-colors'
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
