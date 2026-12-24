'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { StarRating } from '@/components/shared/star-rating'
import { mediaUrl } from '@/lib/api'
import { initials } from '@/lib/format'
import type { Testimonial } from '@/lib/types'
import { cn } from '@/lib/utils'

export function TestimonialsShowcase({ testimonials }: { testimonials: Testimonial[] }) {
  const [index, setIndex] = useState(0)
  const count = testimonials.length

  useEffect(() => {
    if (count < 2) return

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count)
    }, 7000)

    return () => window.clearInterval(timer)
  }, [count])

  if (count === 0) return null

  const active = testimonials[index % count]
  const go = (direction: number) => setIndex((current) => (current + direction + count) % count)

  return (
    <div className='relative mx-auto max-w-4xl'>
      <div className='glass-strong relative overflow-hidden rounded-[2rem] p-7 sm:p-10'>
        <Quote className='absolute -top-2 right-6 size-28 text-primary/10' />
        <div className='grid gap-6 sm:grid-cols-[auto_1fr] sm:items-start'>
          <div className='relative mx-auto sm:mx-0'>
            <div className='absolute -inset-1.5 rounded-3xl bg-gradient-to-br from-primary/35 to-[#3fd68f]/10 blur-md' />
            <Avatar className='relative size-24 rounded-3xl shadow-xl ring-4 ring-white/70 dark:ring-white/10'>
              {active.avatarUrl ? (
                <AvatarImage src={mediaUrl(active.avatarUrl) ?? active.avatarUrl} alt={active.name} className='rounded-3xl object-cover' />
              ) : null}
              <AvatarFallback className='font-heading rounded-3xl bg-primary/15 text-2xl font-bold text-primary'>
                {initials(active.name)}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className='min-w-0'>
            <StarRating value={active.star || 5} size='md' />
            <blockquote className='mt-4 text-lg leading-relaxed font-medium text-foreground sm:text-xl'>
              “{active.content}”
            </blockquote>
            <div className='mt-5 flex items-center gap-3'>
              <div>
                <p className='font-heading font-semibold'>{active.name}</p>
                <p className='text-sm text-muted-foreground'>
                  {[active.position, active.company].filter(Boolean).join(' · ') || 'OakTree client'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='mt-6 flex items-center justify-center gap-3'>
        <button
          type='button'
          onClick={() => go(-1)}
          aria-label='Previous testimonial'
          className='glass-subtle flex size-10 items-center justify-center rounded-full border transition hover:bg-white/70 dark:hover:bg-white/10'
        >
          <ChevronLeft className='size-5' />
        </button>
        <div className='flex items-center gap-1.5'>
          {testimonials.map((item, itemIndex) => (
            <button
              key={item.id}
              type='button'
              onClick={() => setIndex(itemIndex)}
              aria-label={`Show testimonial ${itemIndex + 1}`}
              className={cn(
                'h-2 rounded-full transition-all duration-300',
                itemIndex === index ? 'w-7 bg-primary' : 'w-2 bg-foreground/20 hover:bg-foreground/40'
              )}
            />
          ))}
        </div>
        <button
          type='button'
          onClick={() => go(1)}
          aria-label='Next testimonial'
          className='glass-subtle flex size-10 items-center justify-center rounded-full border transition hover:bg-white/70 dark:hover:bg-white/10'
        >
          <ChevronRight className='size-5' />
        </button>
      </div>
    </div>
  )
}
