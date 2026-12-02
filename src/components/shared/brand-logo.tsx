import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  variant?: 'red' | 'white' | 'footer';
  showText?: boolean;
  hideTextOnMobile?: boolean;
  href?: string;
  size?: number;
  className?: string;
}

export function BrandLogo({
  variant = 'red',
  showText = true,
  hideTextOnMobile = false,
  href = '/',
  size = 36,
  className,
}: BrandLogoProps) {
  const logoSrc =
    variant === 'white' ? '/assets/Logo-White.svg' : '/assets/Logo-Red.svg';

  const isLightText = variant === 'white' || variant === 'footer';

  const content = (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <Image
        src={logoSrc}
        alt='Foody logo'
        width={size}
        height={size}
        priority
        className='shrink-0 object-contain'
      />

      {showText && (
        <span
          className={cn(
            'text-2xl font-extrabold tracking-tight',
            isLightText ? 'text-white' : 'text-neutral-950',
            hideTextOnMobile && 'hidden md:inline'
          )}
        >
          Foody
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className='inline-flex items-center focus:outline-none'>
      {content}
    </Link>
  );
}
