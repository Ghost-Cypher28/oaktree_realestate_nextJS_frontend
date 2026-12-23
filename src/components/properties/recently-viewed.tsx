'use client'

import { useEffect, useState } from 'react'

import { PropertyCard, PropertyCardSkeleton } from '@/components/shared/property-card'
import { SectionHeading } from '@/components/shared/section-heading'
import { buildQuery, apiFetch } from '@/lib/api'
import { getRecentlyViewed, pushRecentlyViewed } from '@/lib/recently-viewed'
import type { PageResponse, PropertyCard as PropertyCardType } from '@/lib/types'

export function TrackRecentlyViewed({ id }: { id: number }) {
  useEffect(() => {
    pushRecentlyViewed(id)
  }, [id])

  return null
}

export function RecentlyViewed({ excludeId }: { excludeId?: number }) {
  const [items, setItems] = useState<PropertyCardType[]>([])
  const [loading, setLoading] = useState(true)
  const [hasIds, setHasIds] = useState(false)

  useEffect(() => {
    let active = true
    const ids = getRecentlyViewed().filter((id) => id !== excludeId)

    if (ids.length === 0) {
      setLoading(false)
      return
    }

    setHasIds(true)

    apiFetch<PageResponse<PropertyCardType>>(
      `/api/properties?${buildQuery({ ids: ids.join(','), perPage: 4 })}`,
      { token: null, cache: 'no-store' }
    )
      .then((response) => {
        if (!active) return
        const ordered = ids
          .map((id) => response.data.find((property) => property.id === id))
          .filter((property): property is PropertyCardType => Boolean(property))
          .slice(0, 4)
        setItems(ordered)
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
  }, [excludeId])

  if (loading && hasIds) {
    return (
      <section className='mt-16'>
        <SectionHeading eyebrow='Pick up where you left off' title='Recently viewed' />
        <div className='grid gap-5 sm:grid-cols-2 xl:grid-cols-4'>
          {Array.from({ length: 4 }).map((_, index) => (
            <PropertyCardSkeleton key={index} />
          ))}
        </div>
      </section>
    )
  }

  if (items.length === 0) return null

  return (
    <section className='mt-16'>
      <SectionHeading eyebrow='Pick up where you left off' title='Recently viewed' />
      <div className='grid gap-5 sm:grid-cols-2 xl:grid-cols-4'>
        {items.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>
    </section>
  )
}
