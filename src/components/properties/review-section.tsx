'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { StarPicker, StarRating } from '@/components/shared/star-rating'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { apiFetch, getApiErrorMessage, mediaUrl } from '@/lib/api'
import { formatDate, initials } from '@/lib/format'
import { glassSelect, glassTextarea } from '@/lib/styles'
import type { PropertyDetail, Review } from '@/lib/types'
import { cn } from '@/lib/utils'

export function ReviewSection({ property }: { property: PropertyDetail }) {
  const { user } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [star, setStar] = useState(5)
  const [service, setService] = useState('5')
  const [value, setValue] = useState('5')
  const [location, setLocation] = useState('5')
  const [cleanliness, setCleanliness] = useState('5')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  const myReview = user ? property.reviews.some((review) => review.accountId === user.id) : false
  const average = property.rating ?? 0

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)

    try {
      const response = await apiFetch<Review>(`/api/properties/${property.slug}/reviews`, {
        method: 'POST',
        body: {
          star,
          service: Number(service),
          value: Number(value),
          location: Number(location),
          cleanliness: Number(cleanliness),
          content: content.trim()
        }
      })
      toast('Your review is live. Thank you for sharing!')
      setContent('')
      setStar(5)
      void response
      router.refresh()
    } catch (error) {
      toast(getApiErrorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id='reviews' className='glass rounded-3xl p-6 sm:p-8'>
      <div className='flex flex-wrap items-center justify-between gap-5'>
        <div>
          <span className='text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase'>
            Guest reviews
          </span>
          <h2 className='font-heading mt-1.5 text-2xl font-semibold'>What people are saying</h2>
        </div>
        <div className='glass-subtle flex items-center gap-3 rounded-2xl border px-4 py-3 dark:border-white/10'>
          <span className='font-heading text-3xl font-bold'>{average > 0 ? average.toFixed(1) : '—'}</span>
          <div>
            <StarRating value={average} />
            <p className='mt-1 text-xs text-muted-foreground'>
              {property.reviewCount} {property.reviewCount === 1 ? 'review' : 'reviews'}
            </p>
          </div>
        </div>
      </div>

      {user && !myReview ? (
        <form onSubmit={onSubmit} className='glass-subtle mt-6 space-y-4 rounded-2xl border p-5 dark:border-white/10'>
          <div>
            <h3 className='font-heading text-lg font-semibold'>Share your experience</h3>
            <p className='mt-1 text-sm text-muted-foreground'>Visited this home or worked with the agent? Help others decide.</p>
          </div>
          <div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
            <div>
              <span className='mb-1 block text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>Overall rating</span>
              <StarPicker value={star} onChange={setStar} />
            </div>
            <SubRating label='Service' value={service} onChange={setService} />
            <SubRating label='Value' value={value} onChange={setValue} />
            <SubRating label='Location' value={location} onChange={setLocation} />
            <SubRating label='Cleanliness' value={cleanliness} onChange={setCleanliness} />
          </div>
          <div>
            <label htmlFor='review-content' className='mb-1 block text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>
              Your review
            </label>
            <Textarea
              id='review-content'
              required
              rows={4}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder='Tell us what stood out about the property, the neighbourhood or the service…'
              className={glassTextarea}
            />
          </div>
          <Button type='submit' disabled={loading} className='h-11 rounded-xl px-6 font-semibold shadow-lg shadow-primary/25'>
            {loading ? 'Publishing…' : 'Publish review'}
          </Button>
        </form>
      ) : !user ? (
        <div className='glass-subtle mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 dark:border-white/10'>
          <p className='text-sm text-muted-foreground'>Sign in to leave a review for this property.</p>
          <Button asChild variant='outline' className='h-9 rounded-xl border-white/70 bg-white/55 font-semibold dark:border-white/10 dark:bg-white/5'>
            <Link href={`/login?next=/properties/${property.slug}`}>Sign in to review</Link>
          </Button>
        </div>
      ) : (
        <div className='glass-subtle mt-6 flex items-center gap-2.5 rounded-2xl border px-5 py-3.5 text-sm dark:border-white/10'>
          <span className='flex size-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'>
            ✓
          </span>
          You have reviewed this property — thank you for sharing your experience.
        </div>
      )}

      <div className='mt-7 space-y-4'>
        {property.reviews.length === 0 ? (
          <p className='rounded-2xl border border-dashed border-foreground/15 px-5 py-8 text-center text-sm text-muted-foreground'>
            No reviews yet. Be the first to share your thoughts.
          </p>
        ) : (
          property.reviews.map((review) => {
            const isMine = user ? review.accountId === user.id : false
            const subRatings = [
              ['Service', review.service],
              ['Value', review.value],
              ['Location', review.location],
              ['Cleanliness', review.cleanliness]
            ].filter(([, rating]) => Boolean(rating)) as [string, number][]

            return (
              <article
                key={review.id}
                className={cn(
                  'rounded-2xl border p-5',
                  isMine
                    ? 'border-primary/30 bg-primary/5'
                    : 'glass-subtle border-white/50 dark:border-white/10'
                )}
              >
                <div className='flex flex-wrap items-start justify-between gap-3'>
                  <div className='flex items-center gap-3'>
                    <Avatar className='size-10'>
                      {review.authorAvatar ? <AvatarImage src={mediaUrl(review.authorAvatar) ?? review.authorAvatar} alt={review.authorName} /> : null}
                      <AvatarFallback className='bg-primary/15 text-xs font-bold text-primary'>
                        {initials(review.authorName)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className='text-sm font-semibold'>
                        {review.authorName}
                        {isMine ? <span className='ml-2 text-[0.65rem] font-bold text-primary uppercase'>You</span> : null}
                      </p>
                      <p className='text-xs text-muted-foreground'>{formatDate(review.createdAt)}</p>
                    </div>
                  </div>
                  <StarRating value={review.star} />
                </div>
                {subRatings.length > 0 ? (
                  <div className='mt-3 flex flex-wrap gap-1.5'>
                    {subRatings.map(([label, rating]) => (
                      <span
                        key={label}
                        className='rounded-full border border-foreground/10 bg-white/40 px-2.5 py-0.5 text-[0.68rem] font-medium text-muted-foreground dark:bg-white/5'
                      >
                        {label}: <strong className='text-foreground'>{rating}/5</strong>
                      </span>
                    ))}
                  </div>
                ) : null}
                <p className='mt-3 text-sm leading-relaxed whitespace-pre-line text-foreground/85'>{review.content}</p>
              </article>
            )
          })
        )}
      </div>
    </section>
  )
}

function SubRating({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = `sub-rating-${label.toLowerCase()}`

  return (
    <div>
      <label htmlFor={id} className='mb-1 block text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>
        {label}
      </label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className={cn(glassSelect, 'h-10 w-20 text-sm')}>
        {[5, 4, 3, 2, 1].map((number) => (
          <option key={number} value={number}>
            {number} / 5
          </option>
        ))}
      </select>
    </div>
  )
}
