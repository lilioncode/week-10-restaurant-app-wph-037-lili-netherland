'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface GiveReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  restaurantId?: number;
  restaurantName: string;
}

export function GiveReviewDialog({
  open,
  onOpenChange,
  restaurantId,
  restaurantName,
}: GiveReviewDialogProps) {
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Please write a short review comment first.');
      return;
    }

    toast.success(
      `Thank you! Your review for ${restaurantName} has been submitted.`
    );
    setComment('');
    setRating(5);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md rounded-2xl bg-white'>
        <DialogHeader>
          <DialogTitle className='text-lg font-extrabold text-neutral-950'>
            Give Review
          </DialogTitle>
          <DialogDescription className='text-sm text-neutral-600'>
            Share your experience ordering from{' '}
            <span className='font-bold text-neutral-900'>{restaurantName}</span>
            .
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className='space-y-4'>
          {/* Star Rating Picker */}
          <div className='flex items-center justify-center gap-2 py-2'>
            {[1, 2, 3, 4, 5].map((starValue) => {
              const isFilled = starValue <= (hoveredRating || rating);
              return (
                <button
                  key={starValue}
                  type='button'
                  onClick={() => setRating(starValue)}
                  onMouseEnter={() => setHoveredRating(starValue)}
                  onMouseLeave={() => setHoveredRating(0)}
                  aria-label={`Rate ${starValue} stars`}
                  className='p-1 transition-transform hover:scale-110 cursor-pointer'
                >
                  <Star
                    className={cn(
                      'w-8 h-8 transition-colors',
                      isFilled
                        ? 'fill-accent-yellow text-accent-yellow'
                        : 'text-neutral-300'
                    )}
                  />
                </button>
              );
            })}
          </div>

          <Textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder='What did you think about the food and delivery?'
            className='rounded-xl border-neutral-300 bg-white text-sm text-neutral-950 focus-visible:ring-primary/25 focus-visible:border-primary'
          />

          <DialogFooter className='flex-col sm:flex-row gap-2 pt-1'>
            {restaurantId && (
              <Button
                asChild
                type='button'
                variant='outline'
                className='rounded-full font-bold'
              >
                <Link href={`/resto/${restaurantId}`}>Visit Restaurant</Link>
              </Button>
            )}
            <Button
              type='submit'
              className='rounded-full bg-primary hover:bg-primary-hover text-white font-bold px-6 cursor-pointer'
            >
              Submit Review
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
