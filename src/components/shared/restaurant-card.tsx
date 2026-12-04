import Link from 'next/link';
import { Star, Store } from 'lucide-react';
import { formatDistance } from '@/lib/utils';
import type { Restaurant } from '@/types';

type RestaurantCardItem = Pick<
  Restaurant,
  'id' | 'name' | 'star' | 'place' | 'logo' | 'images' | 'distance'
>;

interface RestaurantCardProps {
  restaurant: RestaurantCardItem;
}

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const thumbnail = restaurant.logo || restaurant.images?.[0] || null;
  const distanceLabel = formatDistance(restaurant.distance);

  return (
    <Link
      href={`/resto/${restaurant.id}`}
      className='foody-card p-3 md:p-4 flex items-center gap-3.5 hover:shadow-md transition-shadow group'
    >
      <div className='w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden bg-neutral-100 shrink-0 flex items-center justify-center'>
        {thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnail}
            alt={restaurant.name}
            className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-300'
          />
        ) : (
          <Store className='w-8 h-8 text-neutral-400' />
        )}
      </div>

      <div className='min-w-0 flex-1 space-y-1'>
        <h3 className='text-base font-extrabold text-neutral-950 truncate group-hover:text-primary transition-colors'>
          {restaurant.name}
        </h3>

        <div className='flex items-center gap-1 text-sm font-semibold text-neutral-900'>
          <Star className='w-4 h-4 fill-accent-yellow text-accent-yellow shrink-0' />
          <span>{Number(restaurant.star ?? 0).toFixed(1)}</span>
        </div>

        <p className='text-xs md:text-sm text-neutral-600 truncate'>
          <span>{restaurant.place}</span>
          {distanceLabel && (
            <>
              <span className='mx-1.5'>·</span>
              <span>{distanceLabel}</span>
            </>
          )}
        </p>
      </div>
    </Link>
  );
}
