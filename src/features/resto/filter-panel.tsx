'use client';

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

export interface FilterValues {
  distance: string; // 'nearby' | ''
  range: string; // '1' | '3' | '5' | ''
  priceMin: string;
  priceMax: string;
  rating: string; // '5' | '4' | '3' | '2' | '1' | ''
}

interface FilterPanelProps {
  values: FilterValues;
  onChange: (patch: Partial<FilterValues>) => void;
  onReset?: () => void;
}

const DISTANCE_OPTIONS = [
  { id: 'nearby', label: 'Nearby', type: 'distance' as const, value: 'nearby' },
  { id: 'range-1', label: 'Within 1 km', type: 'range' as const, value: '1' },
  { id: 'range-3', label: 'Within 3 km', type: 'range' as const, value: '3' },
  { id: 'range-5', label: 'Within 5 km', type: 'range' as const, value: '5' },
];

const RATING_OPTIONS = ['5', '4', '3', '2', '1'] as const;

export function FilterPanel({ values, onChange, onReset }: FilterPanelProps) {
  const [minPriceInput, setMinPriceInput] = useState(values.priceMin);
  const [prevPriceMin, setPrevPriceMin] = useState(values.priceMin);

  const [maxPriceInput, setMaxPriceInput] = useState(values.priceMax);
  const [prevPriceMax, setPrevPriceMax] = useState(values.priceMax);

  // Sinkronkan input lokal saat props URL berubah (misalnya saat Reset atau Back browser)
  if (values.priceMin !== prevPriceMin) {
    setPrevPriceMin(values.priceMin);
    setMinPriceInput(values.priceMin);
  }

  if (values.priceMax !== prevPriceMax) {
    setPrevPriceMax(values.priceMax);
    setMaxPriceInput(values.priceMax);
  }

  // Debounce update URL saat user mengetik harga
  useEffect(() => {
    const timer = setTimeout(() => {
      if (minPriceInput !== values.priceMin) {
        onChange({ priceMin: minPriceInput });
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [minPriceInput, values.priceMin, onChange]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (maxPriceInput !== values.priceMax) {
        onChange({ priceMax: maxPriceInput });
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [maxPriceInput, values.priceMax, onChange]);

  const hasActiveFilter = Boolean(
    values.distance ||
    values.range ||
    values.priceMin ||
    values.priceMax ||
    values.rating
  );

  const handleDistanceToggle = (
    option: (typeof DISTANCE_OPTIONS)[number],
    checked: boolean
  ) => {
    if (!checked) {
      onChange({ distance: '', range: '' });
      return;
    }

    if (option.type === 'distance') {
      onChange({ distance: option.value, range: '' });
    } else {
      onChange({ distance: '', range: option.value });
    }
  };

  return (
    <div className='space-y-5'>
      <div className='flex items-center justify-between'>
        <h2 className='text-sm font-extrabold tracking-wide text-neutral-950 uppercase'>
          FILTER
        </h2>
        {hasActiveFilter && onReset && (
          <button
            type='button'
            onClick={onReset}
            className='text-xs font-bold text-primary hover:underline cursor-pointer'
          >
            Reset
          </button>
        )}
      </div>

      {/* Distance */}
      <div className='space-y-3'>
        <h3 className='text-sm font-extrabold text-neutral-950'>Distance</h3>
        <div className='space-y-2.5'>
          {DISTANCE_OPTIONS.map((option) => {
            const isChecked =
              option.type === 'distance'
                ? values.distance === option.value
                : values.range === option.value;

            return (
              <div key={option.id} className='flex items-center gap-2.5'>
                <Checkbox
                  id={`filter-${option.id}`}
                  checked={isChecked}
                  onCheckedChange={(checked) =>
                    handleDistanceToggle(option, checked === true)
                  }
                  className='size-5 rounded-md border-neutral-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary data-[state=checked]:text-white'
                />
                <Label
                  htmlFor={`filter-${option.id}`}
                  className='text-sm font-medium text-neutral-800 cursor-pointer'
                >
                  {option.label}
                </Label>
              </div>
            );
          })}
        </div>
      </div>

      <Separator className='bg-neutral-200' />

      {/* Price */}
      <div className='space-y-3'>
        <h3 className='text-sm font-extrabold text-neutral-950'>Price</h3>
        <div className='space-y-2.5'>
          <div className='flex items-center h-11 rounded-xl border border-neutral-300 bg-white overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20'>
            <span className='h-full px-3 bg-neutral-100 text-xs font-bold text-neutral-900 flex items-center justify-center shrink-0'>
              Rp
            </span>
            <input
              type='number'
              min={0}
              inputMode='numeric'
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              placeholder='Minimum Price'
              aria-label='Minimum Price'
              className='w-full h-full px-3 text-sm text-neutral-950 placeholder:text-neutral-400 focus:outline-none bg-transparent'
            />
          </div>

          <div className='flex items-center h-11 rounded-xl border border-neutral-300 bg-white overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20'>
            <span className='h-full px-3 bg-neutral-100 text-xs font-bold text-neutral-900 flex items-center justify-center shrink-0'>
              Rp
            </span>
            <input
              type='number'
              min={0}
              inputMode='numeric'
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              placeholder='Maximum Price'
              aria-label='Maximum Price'
              className='w-full h-full px-3 text-sm text-neutral-950 placeholder:text-neutral-400 focus:outline-none bg-transparent'
            />
          </div>
        </div>
      </div>

      <Separator className='bg-neutral-200' />

      {/* Rating */}
      <div className='space-y-3'>
        <h3 className='text-sm font-extrabold text-neutral-950'>Rating</h3>
        <div className='space-y-2.5'>
          {RATING_OPTIONS.map((star) => {
            const isChecked = values.rating === star;
            return (
              <div key={star} className='flex items-center gap-2.5'>
                <Checkbox
                  id={`filter-rating-${star}`}
                  checked={isChecked}
                  onCheckedChange={(checked) =>
                    onChange({ rating: checked === true ? star : '' })
                  }
                  className='size-5 rounded-md border-neutral-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary data-[state=checked]:text-white'
                />
                <Label
                  htmlFor={`filter-rating-${star}`}
                  className='inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 cursor-pointer'
                >
                  <Star className='w-4 h-4 fill-accent-yellow text-accent-yellow' />
                  <span>{star}</span>
                </Label>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
