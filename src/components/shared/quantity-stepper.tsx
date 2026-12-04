'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuantityStepperProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export function QuantityStepper({
  quantity,
  onIncrease,
  onDecrease,
  disabled = false,
  size = 'md',
  className,
}: QuantityStepperProps) {
  const buttonSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8 md:w-9 md:h-9';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <button
        type='button'
        onClick={onDecrease}
        disabled={disabled}
        aria-label='Decrease quantity'
        className={cn(
          buttonSize,
          'rounded-full border border-neutral-300 bg-white text-neutral-950 flex items-center justify-center hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
        )}
      >
        <Minus className={iconSize} />
      </button>

      <span className='min-w-5 text-center text-sm md:text-base font-bold text-neutral-950'>
        {quantity}
      </span>

      <button
        type='button'
        onClick={onIncrease}
        disabled={disabled}
        aria-label='Increase quantity'
        className={cn(
          buttonSize,
          'rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
        )}
      >
        <Plus className={iconSize} />
      </button>
    </div>
  );
}
