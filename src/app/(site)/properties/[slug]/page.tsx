import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  Eye,
  Layers3,
  MapPin,
  Ruler,
  Tag,
  TrendingUp
} from 'lucide-react'

import { PropertyActions } from '@/components/properties/property-actions'
import { PropertyContactCard } from '@/components/properties/property-contact-card'
import { PropertyGallery } from '@/components/properties/property-gallery'
import { RecentlyViewed, TrackRecentlyViewed } from '@/components/properties/recently-viewed'
import { ReviewSection } from '@/components/properties/review-section'
import { PropertyCard } from '@/components/shared/property-card'
import { ProseContent } from '@/components/shared/prose-content'
import { SectionHeading } from '@/components/shared/section-heading'
import { StarRating } from '@/components/shared/star-rating'
import { FeatureIcon } from '@/lib/icons'
import { mediaUrl, serverGet } from '@/lib/api'
import { formatNumber, formatPrice, periodLabel, typeLabel } from '@/lib/format'
import type { PropertyCard as PropertyCardType, PropertyDetail } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Property details'
}

type Props = { params: Promise<{ slug: string }> }

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params
  const encoded = encodeURIComponent(slug)

  const [property, similar] = await Promise.all([
    serverGet<PropertyDetail>(`/api/properties/${encoded}`),
    serverGet<PropertyCardType[]>(`/api/properties/${encoded}/similar?limit=4`)
  ])

  if (!property) notFound()

  const location =
    property.location ||
    [property.city?.name, property.city?.stateAbbreviation].filter(Boolean).join(', ') ||
    property.address ||
    'United States'

  const mapQuery = property.latitude && property.longitude ? `${property.latitude},${property.longitude}` : property.address || location
  // const mapSrc = property.mapEmbed || `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`
  const mapSrc = property.mapEmbed || `https://maps.app.goo.gl/ub6ETq3JYgj1mrPHA`


  const specs = [
    { icon: BedDouble, label: 'Bedrooms', value: property.bedrooms ? `${property.bedrooms} beds` : '—' },
    { icon: Bath, label: 'Bathrooms', value: property.bathrooms ? `${property.bathrooms} baths` : '—' },
    { icon: Ruler, label: 'Living area', value: property.square ? `${formatNumber(property.square)} ${property.unit || 'sq ft'}` : '—' },
    { icon: Layers3, label: 'Floors', value: property.floors ? `${property.floors}` : '—' },
    { icon: CalendarDays, label: 'Year built', value: property.yearBuilt ? `${property.yearBuilt}` : '—' },
    { icon: Building2, label: 'Property type', value: property.category?.name || property.type?.name || 'Home' }
  ]

  const isVideoFile = Boolean(property.videoUrl && /\.(mp4|webm|ogg)(\?.*)?$/i.test(property.videoUrl))

  return (
    <>
      <div className='relative isolate overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#061d13] via-[#0c3322] to-[#155238] pt-10 pb-28 text-white sm:pb-32'>
        {property.images?.[0] ? (
          <Image
            src={mediaUrl(property.images[0]) ?? property.images[0]}
            alt=''
            fill
            priority
            sizes='100vw'
            className='-z-10 object-cover opacity-25'
          />
        ) : null}
        <div className='absolute inset-0 -z-10 bg-gradient-to-t from-[#061d13]/95 via-[#061d13]/70 to-[#061d13]/80' />
        <div className='mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8'>
          <nav aria-label='Breadcrumb' className='flex flex-wrap items-center gap-1.5 text-xs text-slate-300'>
            <Link href='/' className='transition hover:text-white'>
              Home
            </Link>
            <span className='text-slate-500'>/</span>
            <Link href='/properties' className='transition hover:text-white'>
              Properties
            </Link>
            {property.city ? (
              <>
                <span className='text-slate-500'>/</span>
                <Link href={`/properties?city=${property.city.slug}`} className='transition hover:text-white'>
                  {property.city.name}
                </Link>
              </>
            ) : null}
            <span className='text-slate-500'>/</span>
            <span className='max-w-[16rem] truncate text-white sm:max-w-xs'>{property.name}</span>
          </nav>
        </div>
        <div className='mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8'>
          <div className='flex flex-wrap items-center gap-2'>
            <span
              className={`rounded-full px-3 py-1 text-[0.68rem] font-bold tracking-wider uppercase ${
                property.type?.code === 'rent' ? 'bg-emerald-500 text-white' : 'bg-primary text-primary-foreground'
              }`}
            >
              {typeLabel(property.type?.code)}
            </span>
            {property.label ? (
              <span className='rounded-full bg-amber-400 px-3 py-1 text-[0.68rem] font-bold tracking-wider text-amber-950 uppercase'>
                {property.label}
              </span>
            ) : null}
            {property.featured ? (
              <span className='glass-dark rounded-full px-3 py-1 text-[0.68rem] font-bold tracking-wider text-white uppercase'>
                Featured
              </span>
            ) : null}
            {property.canInvest ? (
              <span className='inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-3 py-1 text-[0.68rem] font-bold tracking-wider text-emerald-200 uppercase'>
                <TrendingUp className='size-3' />
                Investment opportunity
              </span>
            ) : null}
          </div>

          <h1 className='font-heading mt-4 max-w-4xl text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl lg:text-[2.75rem]'>
            {property.name}
          </h1>

          <div className='mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-200/90'>
            <span className='inline-flex items-center gap-1.5'>
              <MapPin className='size-4 text-[#8fe0b8]' />
              {location}
            </span>
            <StarRating value={property.rating} count={property.reviewCount} showValue />
            <span className='inline-flex items-center gap-1.5 text-slate-300'>
              <Eye className='size-4' />
              {formatNumber(property.viewCount)} views
            </span>
            {property.category ? (
              <span className='inline-flex items-center gap-1.5 text-slate-300'>
                <Tag className='size-4' />
                {property.category.name}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='relative z-10 -mt-16 sm:-mt-20'>
          <PropertyGallery images={property.images ?? []} name={property.name} />
        </div>

        <div className='mt-8 grid gap-7 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]'>
          <div className='min-w-0 space-y-7'>
            <section className='glass rounded-3xl p-6 sm:p-8'>
              <div className='flex flex-wrap items-end justify-between gap-4'>
                <div>
                  <p className='text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase'>
                    Asking price
                  </p>
                  <p className='font-heading mt-1 text-3xl font-bold tracking-tight sm:text-4xl'>
                    {formatPrice(property.price, property.period, property.currency)}
                  </p>
                  {property.period ? <p className='mt-1 text-xs text-muted-foreground'>Rent {periodLabel(property.period)}</p> : null}
                </div>
                <PropertyActions propertyId={property.id} name={property.name} />
              </div>

              <div className='mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3'>
                {specs.map((spec) => {
                  const Icon = spec.icon

                  return (
                    <div key={spec.label} className='glass-subtle flex items-center gap-3 rounded-2xl border px-3.5 py-3 dark:border-white/10'>
                      <span className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary dark:bg-primary/25'>
                        <Icon className='size-[1.1rem]' />
                      </span>
                      <div className='min-w-0'>
                        <p className='text-[0.66rem] font-bold tracking-wider text-muted-foreground uppercase'>{spec.label}</p>
                        <p className='truncate text-sm font-semibold'>{spec.value}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className='mt-8 border-t border-foreground/8 pt-7'>
                <h2 className='font-heading text-2xl font-semibold'>About this home</h2>
                {property.description ? (
                  <p className='mt-3 text-base leading-relaxed text-foreground/85'>{property.description}</p>
                ) : null}
                <ProseContent content={property.content} className='mt-4' />
              </div>

              {property.space ? (
                <div className='mt-8 border-t border-foreground/8 pt-7'>
                  <h2 className='font-heading text-2xl font-semibold'>The space</h2>
                  <ProseContent content={property.space} className='mt-4' />
                </div>
              ) : null}

              {property.features.length > 0 ? (
                <div className='mt-8 border-t border-foreground/8 pt-7'>
                  <h2 className='font-heading text-2xl font-semibold'>Amenities & features</h2>
                  <div className='mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3'>
                    {property.features.map((feature) => (
                      <div
                        key={feature.id}
                        className='glass-subtle flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-medium dark:border-white/10'
                      >
                        <span className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary dark:bg-primary/25'>
                          <FeatureIcon slug={feature.slug} className='size-4' />
                        </span>
                        {feature.name}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>

            <ReviewSection property={property} />

            {property.videoUrl ? (
              <section className='glass rounded-3xl p-6 sm:p-8'>
                <h2 className='font-heading text-2xl font-semibold'>Video tour</h2>
                <div className='mt-4 aspect-video overflow-hidden rounded-2xl bg-black/80'>
                  {isVideoFile ? (
                    <video src={property.videoUrl} controls className='size-full object-cover' />
                  ) : (
                    <iframe
                      src={property.videoUrl}
                      title={`${property.name} video tour`}
                      allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
                      allowFullScreen
                      className='size-full border-0'
                    />
                  )}
                </div>
              </section>
            ) : null}

            <section className='glass rounded-3xl p-6 sm:p-8'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <div>
                  <h2 className='font-heading text-2xl font-semibold'>Location</h2>
                  <p className='mt-1 flex items-center gap-1.5 text-sm text-muted-foreground'>
                    <MapPin className='size-4 text-primary' />
                    {property.address || location}
                  </p>
                </div>
                {property.city ? (
                  <Link
                    href={`/properties?city=${property.city.slug}`}
                    className='text-sm font-semibold text-primary underline-offset-4 hover:underline'
                  >
                    More in {property.city.name}
                  </Link>
                ) : null}
              </div>
              <div className='mt-4 aspect-[16/9] overflow-hidden rounded-2xl border border-white/50 bg-muted dark:border-white/10'>
                <iframe
                  src={mapSrc}
                  title={`Map of ${property.name}`}
                  loading='lazy'
                  allowFullScreen
                  referrerPolicy='no-referrer-when-downgrade'
                  className='size-full border-0'
                />
              </div>
            </section>
          </div>

          <aside className='lg:sticky lg:top-24 lg:self-start'>
            <PropertyContactCard propertyId={property.id} propertyName={property.name} agent={property.author} />
          </aside>
        </div>

        <RecentlyViewed excludeId={property.id} />

        {similar && similar.length > 0 ? (
          <section className='mt-16'>
            <SectionHeading
              eyebrow='You may also like'
              title='Similar properties nearby'
              action={
                <Link
                  href='/properties'
                  className='text-sm font-semibold text-primary underline-offset-4 hover:underline'
                >
                  Browse all properties
                </Link>
              }
            />
            <div className='grid gap-5 sm:grid-cols-2 xl:grid-cols-4'>
              {similar.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <TrackRecentlyViewed id={property.id} />
    </>
  )
}
