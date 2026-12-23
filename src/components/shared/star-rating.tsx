import { Star } from 'lucide-react'

import { cn } from '@/lib/utils'

export function StarRating({
  value,
  count,
  size = 'sm',
  showValue = false,
  className
}: {
  value?: number | null
  count?: number
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  className?: string
}) {
  const rating = value ?? 0
  const dimension = size === 'lg' ? 'size-5' : size === 'md' ? 'size-4' : 'size-3.5'

  return (
    <div className={cn('flex items-center gap-1', className)} aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      <div className='flex items-center gap-0.5'>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(
              dimension,
              index < Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-foreground/10 text-foreground/15'
            )}
          />
        ))}
      </div>
      {showValue ? (
        <span className='ml-1 text-xs font-semibold text-foreground'>
          {rating > 0 ? rating.toFixed(1) : 'New'}
          {typeof count === 'number' && count > 0 ? (
            <span className='ml-1 font-normal text-muted-foreground'>({count})</span>
          ) : null}
        </span>
      ) : null}
    </div>
  )
}

export function StarPicker({
  value,
  onChange,
  size = 'md'
}: {
  value: number
  onChange: (value: number) => void
  size?: 'sm' | 'md' | 'lg'
}) {
  const dimension = size === 'lg' ? 'size-8' : size === 'md' ? 'size-6' : 'size-5'

  return (
    <div className='flex items-center gap-1'>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type='button'
          onClick={() => onChange(star)}
          aria-label={`Rate ${star} of 5`}
          className='rounded-lg p-0.5 transition hover:scale-110'
        >
          <Star
            className={cn(dimension, star <= value ? 'fill-amber-400 text-amber-400' : 'fill-foreground/10 text-foreground/25')}
          />
        </button>
      ))}
    </div>
  )
}
