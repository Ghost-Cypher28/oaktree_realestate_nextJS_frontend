'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Heart, Search } from 'lucide-react'

import { useWishlist } from '@/components/providers/wishlist-provider'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHero } from '@/components/shared/page-hero'
import { PropertyCard, PropertyCardSkeleton } from '@/components/shared/property-card'
import { Button } from '@/components/ui/button'
import { apiFetch, buildQuery } from '@/lib/api'
import type { PageResponse, PropertyCard as PropertyCardType } from '@/lib/types'

export function WishlistView() {
  const { ids, ready, clear } = useWishlist()
  const [items, setItems] = useState<PropertyCardType[]>([])
  const [loading, setLoading] = useState(true)
  const loaded = useRef<Set<number>>(new Set())

  useEffect(() => {
    if (!ready) return

    if (ids.length === 0) {
      setItems([])
      setLoading(false)
      return
    }

    const missing = ids.some((id) => !loaded.current.has(id))

    if (!missing) {
      setItems((prev) => prev.filter((item) => ids.includes(item.id)))
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)

    apiFetch<PageResponse<PropertyCardType>>(`/api/properties?${buildQuery({ ids: ids.join(','), perPage: 48 })}`, {
      token: null,
      cache: 'no-store'
    })
      .then((response) => {
        if (!active) return
        ids.forEach((id) => loaded.current.add(id))
        setItems(response.data)
      })
      .catch(() => {
        if (active) setItems([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [ids, ready])

  const ordered = ids
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is PropertyCardType => Boolean(item))

  return (
    <>
      <PageHero
        eyebrow='Your shortlist'
        title='Saved properties'
        description='Homes you have bookmarked live here. Compare them, revisit the details and book a viewing when you are ready.'
        crumbs={[{ label: 'Wishlist' }]}
      />

      <div className='mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8'>
        {!ready || loading ? (
          <div className='grid gap-6 sm:grid-cols-2 xl:grid-cols-3'>
            {Array.from({ length: 3 }).map((_, index) => (
              <PropertyCardSkeleton key={index} />
            ))}
          </div>
        ) : ordered.length === 0 ? (
          <EmptyState
            icon={<Heart className='size-7' />}
            title='Your wishlist is empty'
            description='Tap the heart on any property to save it here for later. Your shortlist is stored safely in this browser.'
            action={
              <Button asChild className='h-11 rounded-xl px-6 font-semibold shadow-lg shadow-primary/25'>
                <Link href='/properties'>
                  <Search className='size-4' />
                  Browse properties
                </Link>
              </Button>
            }
          />
        ) : (
          <>
            <div className='glass mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4'>
              <p className='text-sm text-muted-foreground'>
                <strong className='font-semibold text-foreground'>{ordered.length}</strong> saved{' '}
                {ordered.length === 1 ? 'home' : 'homes'}
              </p>
              <div className='flex items-center gap-2'>
                <Button
                  asChild
                  variant='outline'
                  className='h-10 rounded-xl border-white/70 bg-white/55 font-semibold backdrop-blur-md dark:border-white/10 dark:bg-white/5'
                >
                  <Link href='/properties'>Find more homes</Link>
                </Button>
                <Button
                  type='button'
                  variant='ghost'
                  onClick={clear}
                  className='h-10 rounded-xl font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive'
                >
                  Clear all
                </Button>
              </div>
            </div>

            <div className='grid gap-6 sm:grid-cols-2 xl:grid-cols-3'>
              {ordered.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}
