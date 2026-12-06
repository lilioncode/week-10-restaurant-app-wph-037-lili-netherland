import Image from 'next/image';
import Link from 'next/link';

const CATEGORY_ITEMS = [
  {
    label: 'All Restaurant',
    href: '/category',
    image: '/assets/cat-all.png',
  },
  {
    label: 'Nearby',
    href: '/category?distance=nearby',
    image: '/assets/cat-nearby.png',
  },
  {
    label: 'Discount',
    href: '/category?category=discount',
    image: '/assets/cat-discount.png',
  },
  {
    label: 'Best Seller',
    href: '/category?mode=bestseller',
    image: '/assets/cat-bestseller.png',
  },
  {
    label: 'Delivery',
    href: '/category?category=delivery',
    image: '/assets/cat-delivery.png',
  },
  {
    label: 'Lunch',
    href: '/category?category=lunch',
    image: '/assets/cat-lunch.png',
  },
] as const;

export function CategoryShortcuts() {
  return (
    <section className='max-w-7xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-2'>
      <div className='grid grid-cols-3 lg:grid-cols-6 gap-3 md:gap-6'>
        {CATEGORY_ITEMS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className='group flex flex-col items-center text-center gap-2 focus:outline-none'
          >
            <div className='w-full aspect-[4/3] max-w-[160px] rounded-2xl overflow-hidden flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-1'>
              <Image
                src={item.image}
                alt={item.label}
                width={160}
                height={120}
                className='w-full h-full object-contain'
              />
            </div>
            <span className='text-xs md:text-sm font-bold text-neutral-950 group-hover:text-primary transition-colors'>
              {item.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
