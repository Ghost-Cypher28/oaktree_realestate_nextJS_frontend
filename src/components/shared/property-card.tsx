'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Bath, BedDouble, Heart, MapPin, Ruler, Star } from 'lucide-react'

import { useWishlist } from '@/components/providers/wishlist-provider'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { formatPrice, initials, typeLabel } from '@/lib/format'
import { mediaUrl } from '@/lib/api'
import type { PropertyCard as PropertyCardType } from '@/lib/types'
import { cn } from '@/lib/utils'

const FALLBACK_IMAGE = '/images/hero/hero-01.jpg'

export function PropertyCard({ property }: { property: PropertyCardType }) {
  const wishlist = useWishlist()
  const saved = wishlist.has(property.id)
  const image = mediaUrl(property.image || property.images?.[0]) ?? FALLBACK_IMAGE
  const authorAvatar = mediaUrl(property.authorAvatar)
  const location = [property.cityName, property.stateAbbreviation].filter(Boolean).join(', ') || property.address || 'United States'

  return (
    <article className='glass glass-hover group relative flex h-full flex-col overflow-hidden rounded-3xl'>
      <div className='relative m-2 aspect-[4/3] overflow-hidden rounded-[1.15rem] bg-muted'>
        <Link href={`/properties/${property.slug}`} aria-label={property.name} className='absolute inset-0'>
          <Image
            src={image}
            alt={property.name}
            fill
            sizes='(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
            className='object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]'
          />
          <span className='absolute inset-0 bg-gradient-to-t from-[#0d1326]/70 via-transparent to-transparent opacity-80' />
        </Link>

        <div className='pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5'>
          <span
            className={cn(
              'rounded-full px-2.5 py-1 text-[0.66rem] font-bold tracking-wider text-white uppercase shadow-lg',
              property.typeCode === 'rent' ? 'bg-emerald-500/95 shadow-emerald-900/25' : 'bg-primary/95 shadow-primary/30'
            )}
          >
            {typeLabel(property.typeCode)}
          </span>
          {property.label ? (
            <span className='rounded-full bg-amber-400/95 px-2.5 py-1 text-[0.66rem] font-bold tracking-wider text-amber-950 uppercase shadow-lg shadow-amber-900/20'>
              {property.label}
            </span>
          ) : null}
        </div>

        <button
          type='button'
          onClick={() => wishlist.toggle(property.id)}
          aria-label={saved ? 'Remove from saved properties' : 'Save property'}
          title={saved ? 'Remove from saved' : 'Save property'}
          className={cn(
            'absolute top-3 right-3 flex size-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 hover:scale-110',
            saved
              ? 'border-rose-300/60 bg-rose-500 text-white shadow-lg shadow-rose-900/30'
              : 'glass-dark text-white hover:bg-white/20'
          )}
        >
          <Heart className={cn('size-4', saved && 'fill-current')} />
        </button>

        <div className='glass-dark pointer-events-none absolute bottom-3 left-3 rounded-xl px-3 py-1.5 text-white'>
          <span className='font-heading text-lg font-bold'>{formatPrice(property.price, property.period, property.currency)}</span>
        </div>
      </div>

      <div className='flex flex-1 flex-col px-5 pt-2 pb-5'>
        <div className='flex items-center gap-1.5 text-xs font-medium text-muted-foreground'>
          <MapPin className='size-3.5 shrink-0 text-primary' />
          <span className='truncate'>{location}</span>
          {property.categoryName ? (
            <>
              <span className='mx-0.5 text-foreground/25'>•</span>
              <span className='truncate'>{property.categoryName}</span>
            </>
          ) : null}
        </div>

        <h3 className='font-heading mt-1.5 text-lg leading-snug font-semibold tracking-tight'>
          <Link href={`/properties/${property.slug}`} className='transition hover:text-primary'>
            {property.name}
          </Link>
        </h3>

        <div className='mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground'>
          <span className='inline-flex items-center gap-1.5'>
            <BedDouble className='size-4 text-primary/80' />
            <span className='font-semibold text-foreground'>{property.bedrooms ?? 0}</span> beds
          </span>
          <span className='inline-flex items-center gap-1.5'>
            <Bath className='size-4 text-primary/80' />
            <span className='font-semibold text-foreground'>{property.bathrooms ?? 0}</span> baths
          </span>
          <span className='inline-flex items-center gap-1.5'>
            <Ruler className='size-4 text-primary/80' />
            <span className='font-semibold text-foreground'>{property.square ? property.square.toLocaleString() : 0}</span> {property.unit || 'sq ft'}
          </span>
        </div>

        <div className='mt-auto flex items-center justify-between gap-3 border-t border-foreground/8 pt-4'>
          <div className='flex min-w-0 items-center gap-2'>
            <Avatar className='size-7'>
              {authorAvatar ? <AvatarImage src={authorAvatar} alt={property.authorName ?? ''} /> : null}
              <AvatarFallback className='bg-primary/15 text-[0.6rem] font-bold text-primary'>
                {initials(property.authorName)}
              </AvatarFallback>
            </Avatar>
            <span className='truncate text-xs font-medium text-muted-foreground'>{property.authorName ?? 'OakTree Agent'}</span>
          </div>
          <div className='flex shrink-0 items-center gap-1 text-xs font-semibold'>
            <Star className='size-3.5 fill-amber-400 text-amber-400' />
            {(property.rating ?? 0) > 0 ? (property.rating ?? 0).toFixed(1) : 'New'}
            {property.reviewCount > 0 ? (
              <span className='font-normal text-muted-foreground'>({property.reviewCount})</span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
}

export function PropertyCardSkeleton() {
  return (
    <div className='glass rounded-3xl p-2'>
      <div className='aspect-[4/3] animate-pulse rounded-[1.15rem] bg-foreground/10' />
      <div className='space-y-3 px-3 pt-4 pb-3'>
        <div className='h-3 w-1/2 animate-pulse rounded-full bg-foreground/10' />
        <div className='h-5 w-4/5 animate-pulse rounded-full bg-foreground/10' />
        <div className='h-3 w-2/3 animate-pulse rounded-full bg-foreground/10' />
        <div className='mt-4 flex justify-between'>
          <div className='h-7 w-28 animate-pulse rounded-full bg-foreground/10' />
          <div className='h-7 w-14 animate-pulse rounded-full bg-foreground/10' />
        </div>
      </div>
    </div>
  )
}
