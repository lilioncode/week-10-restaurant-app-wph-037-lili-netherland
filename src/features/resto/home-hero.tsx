'use client';

import { useState, type SubmitEvent } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export function HomeHero() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');

  const handleSearch = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    if (!trimmed) {
      router.push('/category');
      return;
    }
    router.push(`/category?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <section className='relative w-full min-h-[540px] md:min-h-[620px] flex items-center justify-center overflow-hidden bg-neutral-950'>
      {/* Hero Background */}
      <Image
        src='/assets/hero-burger.png'
        alt='Explore Culinary Experiences'
        fill
        priority
        sizes='100vw'
        className='object-cover object-center'
      />

      {/* Dark Gradient Overlay */}
      <div className='absolute inset-0 bg-gradient-to-b from-black/65 via-black/45 to-black/75' />

      {/* Hero Content */}
      <div className='relative z-10 w-full max-w-2xl mx-auto px-4 md:px-6 pt-16 text-center space-y-5 md:space-y-6'>
        <div className='space-y-2 md:space-y-3'>
          <h1 className='text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight'>
            Explore Culinary Experiences
          </h1>
          <p className='text-sm md:text-lg font-medium text-neutral-100 max-w-xl mx-auto'>
            Search and refine your choice to discover the perfect restaurant.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className='relative max-w-xl mx-auto pt-1'
        >
          <Search className='w-5 h-5 text-neutral-500 absolute left-4 md:left-5 top-1/2 -translate-y-1/2 mt-0.5 pointer-events-none' />
          <input
            type='search'
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder='Search restaurants, food and drink'
            aria-label='Search restaurants, food and drink'
            className='w-full h-12 md:h-14 pl-12 md:pl-14 pr-5 rounded-full bg-white text-sm md:text-base text-neutral-950 placeholder:text-neutral-500 shadow-lg focus:outline-none focus:ring-2 focus:ring-primary'
          />
        </form>
      </div>
    </section>
  );
}
