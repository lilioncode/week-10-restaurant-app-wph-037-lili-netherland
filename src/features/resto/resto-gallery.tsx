'use client';

import { useState } from 'react';
import { Store } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RestoGalleryProps {
  name: string;
  images: string[];
  fallbackLogo?: string | null;
}

export function RestoGallery({
  name,
  images,
  fallbackLogo,
}: RestoGalleryProps) {
  const validImages = images.filter(Boolean);
  const gallery =
    validImages.length > 0 ? validImages : fallbackLogo ? [fallbackLogo] : [];

  const [activeIndex, setActiveIndex] = useState(0);

  if (gallery.length === 0) {
    return (
      <div className='w-full h-56 md:h-[380px] rounded-2xl bg-neutral-200 flex items-center justify-center text-neutral-400'>
        <Store className='w-12 h-12' />
      </div>
    );
  }

  const mainImage = gallery[0];
  const topRightImage = gallery[1] ?? gallery[0];
  const bottomRightLeft = gallery[2] ?? gallery[0];
  const bottomRightRight = gallery[3] ?? gallery[1] ?? gallery[0];

  return (
    <div>
      {/* Mobile Carousel */}
      <div className='md:hidden space-y-3'>
        <div className='w-full aspect-[16/10] rounded-2xl overflow-hidden bg-neutral-100'>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={gallery[activeIndex] ?? gallery[0]}
            alt={`${name} photo ${activeIndex + 1}`}
            className='w-full h-full object-cover'
          />
        </div>

        {gallery.length > 1 && (
          <div className='flex items-center justify-center gap-1.5'>
            {gallery.slice(0, 5).map((_, idx) => (
              <button
                key={idx}
                type='button'
                onClick={() => setActiveIndex(idx)}
                aria-label={`View photo ${idx + 1}`}
                className={cn(
                  'h-2 rounded-full transition-all',
                  idx === activeIndex
                    ? 'w-5 bg-primary'
                    : 'w-2 bg-neutral-300 hover:bg-neutral-400'
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop Bento Grid */}
      <div className='hidden md:grid grid-cols-12 gap-4 h-[380px] lg:h-[440px]'>
        <div className='col-span-6 rounded-2xl overflow-hidden bg-neutral-100 h-full'>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mainImage}
            alt={name}
            className='w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300'
          />
        </div>

        <div className='col-span-6 grid grid-rows-12 gap-4 h-full'>
          <div className='row-span-7 rounded-2xl overflow-hidden bg-neutral-100'>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={topRightImage}
              alt={`${name} gallery 2`}
              className='w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300'
            />
          </div>

          <div className='row-span-5 grid grid-cols-2 gap-4'>
            <div className='rounded-2xl overflow-hidden bg-neutral-100'>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bottomRightLeft}
                alt={`${name} gallery 3`}
                className='w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300'
              />
            </div>
            <div className='rounded-2xl overflow-hidden bg-neutral-100'>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bottomRightRight}
                alt={`${name} gallery 4`}
                className='w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300'
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
