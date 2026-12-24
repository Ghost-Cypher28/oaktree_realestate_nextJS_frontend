import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  KeyRound,
  MapPin,
  Tag,
  Users
} from 'lucide-react'

import { HeroSearch } from '@/components/home/hero-search'
import { TestimonialsShowcase } from '@/components/home/testimonials-showcase'
import { PostCard } from '@/components/shared/post-card'
import { PropertyCard } from '@/components/shared/property-card'
import { SectionHeading } from '@/components/shared/section-heading'
import { CategoryIcon, StepIcon } from '@/lib/icons'
import { Button } from '@/components/ui/button'
import { mediaUrl, serverGet } from '@/lib/api'
import { formatCompact, formatNumber } from '@/lib/format'
import { FALLBACK_SETTINGS } from '@/lib/site-config'
import type { City, DevelopmentPage, HomeData, SiteSettings } from '@/lib/types'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [home, cities, settings, developmentPages] = await Promise.all([
    serverGet<HomeData>('/api/home'),
    serverGet<City[]>('/api/locations/cities'),
    serverGet<SiteSettings>('/api/site-settings'),
    serverGet<DevelopmentPage[]>('/api/pages/menu/development')
  ])

  if (!home) {
    return <HomeOffline />
  }

  const s = settings ?? FALLBACK_SETTINGS
  const titleWords = home.hero.title.trim().split(' ')
  const lastWord = titleWords.pop() ?? ''
  const leadWords = titleWords.join(' ')

  const allCities = cities && cities.length > 0 ? cities : home.featuredCities
  const saleType = home.propertyTypes.find((type) => type.code === 'sale')
  const rentType = home.propertyTypes.find((type) => type.code === 'rent')
  const featuredPreview = home.featuredProperties[0]
  const secondaryPreview = home.featuredProperties[1]

  const stats = [
    {
      icon: Building2,
      value: formatNumber(home.stats.totalProperties),
      label: 'Active listings',
      hint: `${home.stats.propertiesForRent} available to rent`
    },
    {
      icon: Tag,
      value: formatNumber(home.stats.propertiesForSale),
      label: 'Homes for sale',
      hint: `Avg. ${formatCompact(home.stats.averageSalePrice)} sale price`
    },
    {
      icon: Users,
      value: formatNumber(home.stats.totalAgents),
      label: 'In-house agents',
      hint: 'Dedicated OakTree specialists ready to help'
    },
    {
      icon: MapPin,
      value: formatNumber(home.stats.totalCities),
      label: 'Cities covered',
      hint: `${home.stats.happyClients} happy members`
    }
  ]

  return (
    <>
      {/* Hero */}
      <section className='relative isolate overflow-hidden'>
        <div className='absolute inset-0 -z-10'>
          <Image
            src={mediaUrl(home.hero.image || s.heroImage) ?? s.heroImage}
            alt='OakTree Estates featured home'
            fill
            priority
            sizes='100vw'
            className='object-cover'
          />
          <div className='absolute inset-0 bg-gradient-to-r from-[#04180f]/94 via-[#0a2b1c]/82 to-[#0a2b1c]/40' />
          <div className='absolute inset-0 bg-gradient-to-t from-[#04180f]/80 via-transparent to-[#04180f]/45' />
          <div className='animate-glow absolute -top-24 -left-24 size-[28rem] rounded-full bg-primary/35 blur-3xl' />
          <div className='animate-glow absolute top-1/3 right-[8%] size-72 rounded-full bg-[#3fd68f]/20 blur-3xl [animation-delay:1.5s]' />
        </div>

        <div className='mx-auto max-w-7xl px-4 pt-32 pb-32 sm:px-6 sm:pt-36 lg:px-8 lg:pt-40 lg:pb-40'>
          <div className='grid items-center gap-10 lg:grid-cols-12'>
            <div className='text-white lg:col-span-8'>
              <span className='glass-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-[#c9f5dc] uppercase'>
                <span className='size-1.5 rounded-full bg-[#8fe0b8] shadow-[0_0_10px_2px] shadow-[#8fe0b8]/60' />
                {home.hero.eyebrow}
              </span>

              <h1 className='font-heading mt-5 max-w-3xl text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-[4.1rem]'>
                {leadWords}{' '}
                <span className='bg-gradient-to-r from-[#a9e7c2] via-[#c9f7dc] to-[#7fe3d0] bg-clip-text text-transparent'>
                  {lastWord}
                </span>
              </h1>

              <p className='mt-5 max-w-xl text-base leading-relaxed text-slate-200/85 sm:text-lg'>
                {home.hero.subtitle}
              </p>

              <ul className='mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-slate-200/90'>
                {home.hero.highlights.map((highlight) => (
                  <li key={highlight} className='inline-flex items-center gap-2'>
                    <CheckCircle2 className='size-4 text-[#9df5c9]' />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            {featuredPreview ? (
              <div className='relative hidden justify-end lg:col-span-4 lg:flex'>
                <div className='animate-float-slow relative w-72'>
                  <Link
                    href={`/properties/${featuredPreview.slug}`}
                    className='glass-dark block rounded-3xl p-3 text-white transition hover:scale-[1.02]'
                  >
                    <div className='relative aspect-[4/3] overflow-hidden rounded-2xl'>
                      <Image
                        src={mediaUrl(featuredPreview.image) ?? '/images/hero/hero-02.jpg'}
                        alt={featuredPreview.name}
                        fill
                        sizes='288px'
                        className='object-cover'
                      />
                      <span className='absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[0.62rem] font-bold tracking-wider text-primary uppercase'>
                        Featured home
                      </span>
                    </div>
                    <div className='px-2 pt-3.5 pb-2'>
                      <p className='font-heading truncate text-base font-semibold'>{featuredPreview.name}</p>
                      <p className='mt-0.5 flex items-center gap-1 text-xs text-slate-300'>
                        <MapPin className='size-3.5 text-[#8fe0b8]' />
                        {[featuredPreview.cityName, featuredPreview.stateAbbreviation].filter(Boolean).join(', ')}
                      </p>
                      <div className='mt-3 flex items-center justify-between'>
                        <span className='font-heading text-lg font-bold text-white'>
                          ${formatNumber(featuredPreview.price)}
                        </span>
                        <span className='flex size-8 items-center justify-center rounded-full bg-white/15'>
                          <ArrowUpRight className='size-4' />
                        </span>
                      </div>
                    </div>
                  </Link>

                  {secondaryPreview ? (
                    <div className='glass-dark animate-float absolute -bottom-16 -left-16 hidden w-56 rounded-2xl p-2.5 text-white [animation-delay:1.2s] xl:block'>
                      <div className='flex items-center gap-3'>
                        <div className='relative size-14 shrink-0 overflow-hidden rounded-xl'>
                          <Image
                            src={mediaUrl(secondaryPreview.image) ?? '/images/hero/hero-03.jpg'}
                            alt={secondaryPreview.name}
                            fill
                            sizes='56px'
                            className='object-cover'
                          />
                        </div>
                        <div className='min-w-0'>
                          <p className='text-[0.66rem] font-bold tracking-wider text-[#8fe0b8] uppercase'>Just listed</p>
                          <p className='truncate text-sm font-semibold'>{secondaryPreview.name}</p>
                          <p className='text-xs text-slate-300'>${formatNumber(secondaryPreview.price)}/mo</p>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          <div className='mt-10 max-w-4xl'>
            <HeroSearch cities={allCities} />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className='relative z-10 mx-auto -mt-14 max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='glass-strong grid grid-cols-2 gap-6 rounded-3xl p-6 shadow-2xl sm:p-8 lg:grid-cols-4'>
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <div key={stat.label} className='flex items-start gap-3.5'>
                <span className='flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary dark:bg-primary/25'>
                  <Icon className='size-5' />
                </span>
                <div>
                  <p className='font-heading text-2xl leading-none font-bold tracking-tight sm:text-3xl'>{stat.value}</p>
                  <p className='mt-1.5 text-sm font-semibold'>{stat.label}</p>
                  <p className='mt-0.5 text-xs text-muted-foreground'>{stat.hint}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Categories */}
      <section className='pt-16 sm:pt-20'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
          <SectionHeading
            eyebrow='Browse by category'
            title='Find the kind of space that suits you'
            description='From city apartments to sprawling villas, explore listings grouped by property type.'
            action={
              <Button asChild variant='outline' className='h-10 rounded-xl border-white/70 bg-white/55 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
                <Link href='/properties'>
                  All properties
                  <ArrowRight className='size-4' />
                </Link>
              </Button>
            }
          />
          <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6'>
            {home.categories.map((category) => (
              <Link
                key={category.id}
                href={`/properties?category=${category.slug}`}
                className='glass glass-hover flex flex-col items-center gap-2.5 rounded-2xl px-3 py-5 text-center'
              >
                <span className='flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary/20 dark:bg-primary/20'>
                  <CategoryIcon slug={category.slug} className='size-5.5' />
                </span>
                <span className='text-sm font-semibold'>{category.name}</span>
                <span className='text-xs text-muted-foreground'>{category.propertiesCount} listings</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Property type split */}
      <section className='pt-8'>
        <div className='mx-auto grid max-w-7xl gap-4 px-4 sm:px-6 md:grid-cols-2 lg:px-8'>
          {saleType ? (
            <Link
              href='/properties?type=sale'
              className='glass glass-hover group relative overflow-hidden rounded-3xl p-7'
            >
              <div className='absolute -top-12 -right-10 size-44 rounded-full bg-primary/20 blur-2xl transition group-hover:scale-125' />
              <div className='relative flex items-center justify-between gap-4'>
                <div>
                  <span className='inline-flex items-center gap-2 rounded-full bg-primary/12 px-3 py-1 text-[0.68rem] font-bold tracking-wider text-primary uppercase dark:bg-primary/25'>
                    <Tag className='size-3.5' />
                    For sale
                  </span>
                  <h3 className='font-heading mt-4 text-2xl font-semibold'>Ready to buy your next home?</h3>
                  <p className='mt-1.5 text-sm text-muted-foreground'>
                    {saleType.propertiesCount} homes and investments waiting for a new owner.
                  </p>
                </div>
                <span className='flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition group-hover:translate-x-1'>
                  <ArrowUpRight className='size-5' />
                </span>
              </div>
            </Link>
          ) : null}
          {rentType ? (
            <Link
              href='/properties?type=rent'
              className='glass glass-hover group relative overflow-hidden rounded-3xl p-7'
            >
              <div className='absolute -top-12 -right-10 size-44 rounded-full bg-emerald-400/20 blur-2xl transition group-hover:scale-125' />
              <div className='relative flex items-center justify-between gap-4'>
                <div>
                  <span className='inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-[0.68rem] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300'>
                    <KeyRound className='size-3.5' />
                    For rent
                  </span>
                  <h3 className='font-heading mt-4 text-2xl font-semibold'>Looking for a place to rent?</h3>
                  <p className='mt-1.5 text-sm text-muted-foreground'>
                    {rentType.propertiesCount} thoughtfully kept rentals in sought-after neighbourhoods.
                  </p>
                </div>
                <span className='flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-700/25 transition group-hover:translate-x-1'>
                  <ArrowUpRight className='size-5' />
                </span>
              </div>
            </Link>
          ) : null}
        </div>
      </section>

      {/* Featured properties */}
      <section className='section-padding'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
          <SectionHeading
            eyebrow='Handpicked for you'
            title='Explore good places to call home'
            description='A curated selection of standout listings, chosen for their location, design and value.'
            action={
              <Button asChild variant='outline' className='h-10 rounded-xl border-white/70 bg-white/55 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
                <Link href='/properties'>
                  View all properties
                  <ArrowRight className='size-4' />
                </Link>
              </Button>
            }
          />
          <div className='grid gap-6 md:grid-cols-2 xl:grid-cols-3'>
            {home.featuredProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className='relative overflow-hidden py-4'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
          <SectionHeading
            align='center'
            eyebrow='How it works'
            title='Three simple steps to your next address'
            description='Whether you are buying, renting or listing, OakTree keeps every step clear and calm.'
          />
          <div className='relative grid gap-6 md:grid-cols-3'>
            {home.steps.map((step, index) => (
              <div key={step.number} className='glass glass-hover relative overflow-hidden rounded-3xl p-7'>
                <span className='font-heading pointer-events-none absolute -top-3 right-4 text-7xl font-bold text-primary/8 dark:text-white/5'>
                  {step.number}
                </span>
                <div className='relative flex size-13 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[#3fd68f] text-white shadow-lg shadow-primary/30'>
                  <StepIcon name={step.icon} className='size-6' />
                </div>
                <h3 className='font-heading relative mt-5 text-xl font-semibold'>{step.title}</h3>
                <p className='relative mt-2 text-sm leading-relaxed text-muted-foreground'>{step.description}</p>
                {index < home.steps.length - 1 ? (
                  <ArrowRight className='absolute top-1/2 -right-5 z-10 hidden size-6 -translate-y-1/2 text-primary/40 md:block' />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured cities */}
      <section className='section-padding'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
          <SectionHeading
            eyebrow='Popular destinations'
            title='Discover cities our clients love'
            description='Explore homes in vibrant neighbourhoods and growing communities across the country.'
            action={
              <Button asChild variant='outline' className='h-10 rounded-xl border-white/70 bg-white/55 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
                <Link href='/properties'>
                  Browse every city
                  <ArrowRight className='size-4' />
                </Link>
              </Button>
            }
          />
          <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
            {home.featuredCities.map((city, index) => (
              <Link
                key={city.id}
                href={`/properties?city=${city.slug}`}
                className='glass group relative block overflow-hidden rounded-3xl p-2'
              >
                <div className='relative aspect-[4/3] overflow-hidden rounded-[1.15rem]'>
                  <Image
                    src={mediaUrl(city.imageUrl) ?? `/images/cities/city-0${(index % 6) + 1}.jpg`}
                    alt={city.name}
                    fill
                    sizes='(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
                    className='object-cover transition-transform duration-700 group-hover:scale-110'
                  />
                  <div className='absolute inset-0 bg-gradient-to-t from-[#04180f]/85 via-[#04180f]/15 to-transparent' />
                  <span className='glass-dark absolute top-3 right-3 flex size-9 items-center justify-center rounded-full text-white opacity-0 transition duration-300 group-hover:opacity-100'>
                    <ArrowUpRight className='size-4' />
                  </span>
                  <div className='absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white'>
                    <div>
                      <p className='font-heading text-xl font-semibold'>{city.name}</p>
                      <p className='mt-0.5 flex items-center gap-1.5 text-xs text-slate-200/85'>
                        <MapPin className='size-3.5 text-[#a9e7c2]' />
                        {[city.stateName, city.stateAbbreviation, city.countryName].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <span className='glass-dark shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold text-white'>
                      {city.propertiesCount} {city.propertiesCount === 1 ? 'listing' : 'listings'}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Our Development */}
      {developmentPages && developmentPages.length > 0 ? (
        <section className='pb-4'>
          <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
            <SectionHeading
              eyebrow='Our Development'
              title='Signature places shaped by OakTree'
              description='Explore the residential developments we are creating across Zambia — thoughtfully planned for modern living and lasting value.'
              action={
                <Button asChild variant='outline' className='h-10 rounded-xl border-white/70 bg-white/55 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
                  <Link href='/pages/our-development'>
                    Learn about our developments
                    <ArrowRight className='size-4' />
                  </Link>
                </Button>
              }
            />
            <div className='grid gap-6 md:grid-cols-2'>
              {developmentPages.map((page) => {
                const image = mediaUrl(page.imageUrl)

                return (
                  <Link
                    key={page.slug}
                    href={`/pages/${page.slug}`}
                    className='glass glass-hover group relative overflow-hidden rounded-3xl p-2'
                  >
                    <div className='relative aspect-[16/10] overflow-hidden rounded-[1.15rem] bg-gradient-to-br from-primary/25 via-emerald-900/15 to-[#04180f]/20'>
                      {image ? (
                        <Image
                          src={image}
                          alt={page.title}
                          fill
                          sizes='(max-width: 768px) 100vw, 50vw'
                          className='object-cover transition duration-700 group-hover:scale-105'
                        />
                      ) : (
                        <div className='flex size-full items-center justify-center text-primary'>
                          <Building2 className='size-14' />
                        </div>
                      )}
                      <div className='absolute inset-0 bg-gradient-to-t from-[#04180f]/85 via-[#04180f]/20 to-transparent' />
                      <span className='glass-dark absolute top-3 right-3 flex size-9 items-center justify-center rounded-full text-white opacity-0 transition duration-300 group-hover:opacity-100'>
                        <ArrowUpRight className='size-4' />
                      </span>
                      <div className='absolute inset-x-0 bottom-0 p-6 text-white'>
                        <p className='font-heading text-2xl font-semibold'>{page.title}</p>
                        {page.description ? (
                          <p className='mt-1.5 line-clamp-2 max-w-lg text-sm text-slate-200/85'>{page.description}</p>
                        ) : null}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Testimonials */}
      <section className='section-padding relative overflow-hidden'>
        <div className='pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-[26rem] -translate-y-1/2 bg-gradient-to-r from-primary/10 via-transparent to-[#3fd68f]/10 blur-2xl' />
        <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
          <SectionHeading
            align='center'
            eyebrow='Client stories'
            title='Loved by homeowners and renters alike'
            description='Real words from people who found their place with OakTree Estates.'
          />
          <TestimonialsShowcase testimonials={home.testimonials} />
        </div>
      </section>

      {/* Latest news */}
      <section className='section-padding'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
          <SectionHeading
            eyebrow='News & insights'
            title='Ideas for smarter buying, selling and living'
            description='Practical guidance from our team on pricing, architecture, design and the market.'
            action={
              <Button asChild variant='outline' className='h-10 rounded-xl border-white/70 bg-white/55 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
                <Link href='/news'>
                  Read the journal
                  <ArrowRight className='size-4' />
                </Link>
              </Button>
            }
          />
          <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {home.latestPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className='pb-4'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
          <div className='relative isolate overflow-hidden rounded-[2.5rem] shadow-2xl'>
            <Image
              src={mediaUrl(s.ctaImage) ?? '/images/cta/cta-01.jpg'}
              alt='Find your next home with OakTree Estates'
              fill
              sizes='(max-width: 1280px) 100vw, 1216px'
              className='-z-10 object-cover'
            />
            <div className='absolute inset-0 -z-10 bg-gradient-to-r from-[#04180f]/94 via-[#0a281a]/82 to-[#0a281a]/45' />
            <div className='grid gap-10 p-8 text-white sm:p-12 lg:grid-cols-12 lg:p-16'>
              <div className='lg:col-span-7'>
                <span className='glass-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.68rem] font-bold tracking-[0.18em] text-[#c9f5dc] uppercase'>
                  Here to help you move
                </span>
                <h2 className='font-heading mt-5 max-w-xl text-3xl leading-tight font-semibold sm:text-4xl lg:text-[2.65rem]'>
                  {s.ctaTitle}
                </h2>
                <p className='mt-4 max-w-xl text-base leading-relaxed text-slate-200/85'>{s.ctaText}</p>
                <div className='mt-7 flex flex-wrap gap-3'>
                  <Button asChild size='lg' className='h-12 rounded-xl px-6 font-semibold shadow-lg shadow-primary/30'>
                    <Link href='/properties'>
                      Browse properties
                      <ArrowRight className='size-4' />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size='lg'
                    variant='outline'
                    className='glass-dark h-12 rounded-xl border-white/20 px-6 font-semibold text-white hover:bg-white/15 hover:text-white dark:border-white/20 dark:bg-white/10'
                  >
                    <Link href='/contact'>Talk to our team</Link>
                  </Button>
                </div>
              </div>

              <div className='flex items-center lg:col-span-5 lg:justify-end'>
                <div className='glass-dark w-full max-w-sm rounded-3xl p-6'>
                  <p className='text-xs font-bold tracking-[0.18em] text-[#a9e7c2] uppercase'>Why clients choose OakTree</p>
                  <ul className='mt-4 space-y-3.5 text-sm text-slate-100'>
                    {[
                      'Verified homes for sale and rent across Zambia',
                      'One dedicated in-house team from viewing to handover',
                      'Clear advice on buying, renting and selling',
                      'Local market knowledge you can rely on'
                    ].map((item) => (
                      <li key={item} className='flex items-start gap-2.5'>
                        <CheckCircle2 className='mt-0.5 size-4.5 shrink-0 text-[#9df5c9]' />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className='mt-6 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3'>
                    <span className='text-xs text-slate-300'>Personal buyer & renter support</span>
                    <span className='font-heading text-base font-bold text-white'>Here for you</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function HomeOffline() {
  const s = FALLBACK_SETTINGS

  return (
    <section className='relative isolate overflow-hidden'>
      <div className='absolute inset-0 -z-10'>
        <Image src={mediaUrl(s.heroImage) ?? '/images/hero/hero-01.jpg'} alt='' fill priority className='object-cover' />
        <div className='absolute inset-0 bg-gradient-to-r from-[#04180f]/94 via-[#0a2b1c]/82 to-[#0a2b1c]/55' />
      </div>
      <div className='mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-center px-4 pt-36 pb-20 text-white sm:px-6 lg:px-8'>
        <span className='glass-dark inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-[#c9f5dc] uppercase'>
          {s.heroEyebrow}
        </span>
        <h1 className='font-heading mt-5 max-w-3xl text-4xl leading-[1.05] font-semibold sm:text-5xl lg:text-6xl'>
          {s.heroTitle}
        </h1>
        <p className='mt-5 max-w-xl text-base leading-relaxed text-slate-200/85 sm:text-lg'>{s.heroSubtitle}</p>
        <div className='glass-dark mt-8 max-w-xl rounded-2xl p-5 text-sm text-slate-200'>
          <p className='font-semibold text-white'>The listing service is waking up.</p>
          <p className='mt-1 text-slate-300'>
            Start the Spring Boot API on <code className='rounded bg-white/10 px-1.5 py-0.5'>http://localhost:8080</code>{' '}
            and refresh this page to browse live listings.
          </p>
        </div>
      </div>
    </section>
  )
}
