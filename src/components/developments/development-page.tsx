import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Droplets,
  FileText,
  LandPlot,
  Lightbulb,
  Map as MapIcon,
  MapPin,
  Route,
  ShieldCheck,
  Sparkles,
  Trees,
  Users
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { splitParagraphs } from '@/components/shared/prose-content'
import { mediaUrl } from '@/lib/api'
import type { PageContent } from '@/lib/types'
import { cn } from '@/lib/utils'

type DevelopmentFeature = {
  title: string
  description: string
}

type DevelopmentHighlight = {
  value: string
  label: string
}

type DevelopmentGalleryImage = {
  src: string
  alt: string
  label: string
  ratio: string
  contain?: boolean
}

type DevelopmentGallery = {
  eyebrow: string
  heading: string
  description: string
  main: DevelopmentGalleryImage
  secondary: DevelopmentGalleryImage
  logo?: {
    src: string
    alt: string
  }
  cardTitle: string
  cardText: string
}

type DevelopmentConfig = {
  lead: string
  heroImage: string
  heroAlt: string
  heroBadge?: {
    label: string
    value: string
  }
  storyHeading: string
  highlights: DevelopmentHighlight[]
  featuresHeading: string
  featuresSubheading: string
  defaultFeatures: DevelopmentFeature[]
  gallery?: DevelopmentGallery
  ctaHeading: string
  ctaText: string
}

const DEVELOPMENT_CONFIG: Record<string, DevelopmentConfig> = {
  'leopards-creek': {
    lead: 'Where luxury meets nature in Zambia’s most sought-after residential community.',
    heroImage: '/images/developments/leopards-creek-aerial.jpg',
    heroAlt: 'Aerial view of Leopards Creek surrounded by lush greenery',
    heroBadge: {
      label: 'Location',
      value: "Leopard's Hill, Lusaka"
    },
    storyHeading: 'A gated sanctuary in Leopard’s Hill',
    highlights: [
      { value: '202', label: 'Prime residential plots' },
      { value: '1,000–2,500 sqm', label: 'Plot sizes available' },
      { value: 'Gated', label: 'Secure, controlled access' },
      { value: 'Lush', label: 'Creeks & landscaped gardens' }
    ],
    featuresHeading: 'Space to build, nature all around',
    featuresSubheading: 'A limited collection of serviced plots in a secure green estate',
    defaultFeatures: [
      {
        title: 'Serviced plots',
        description:
          'Prime residential plots averaging 1,000 to 2,500 square metres, ready for you to design and build your dream home.'
      },
      {
        title: 'Gated security',
        description:
          'A secure, gated community with controlled access and tranquil surroundings for complete peace of mind.'
      },
      {
        title: 'Lush landscapes',
        description:
          'Verdant creeks, mature trees and well-maintained gardens frame every view and create a calm, natural setting.'
      },
      {
        title: 'Community living',
        description:
          'An exclusive neighbourhood that blends modern convenience with natural beauty, just minutes from the city.'
      }
    ],
    gallery: {
      eyebrow: 'Site plan & brochure',
      heading: 'Explore the layout of Leopards Creek',
      description:
        'See the individual plot positions and browse the estate brochure to compare options with our team.',
      main: {
        src: '/images/developments/leopards-creek-flyer.jpg',
        alt: 'Leopards Creek plots for sale estate map and services flyer',
        label: 'Leopards Creek estate flyer',
        ratio: '1600 / 794',
        contain: true
      },
      secondary: {
        src: '/images/developments/leopards-creek-site-plan.jpg',
        alt: 'Numbered Leopards Creek plot layout',
        label: 'Plot layout',
        ratio: '1023 / 1280',
        contain: true
      },
      logo: {
        src: '/images/developments/leopards-creek-logo.jpg',
        alt: 'Leopards Creek by OakTree logo'
      },
      cardTitle: 'Plots for sale in Leopard’s Hill',
      cardText:
        '202 prime residential plots, averaging 1,000 to 2,500 square metres, set within a secure, green estate. Speak with our team for pricing, availability and viewing arrangements.'
    },
    ctaHeading: 'Ready to find your plot at Leopards Creek?',
    ctaText: 'Book a private viewing or speak with an OakTree specialist about available plots and the next steps.'
  },
  'rb-palms': {
    lead: 'Luxury living on the edge of Lusaka — an upmarket, serviced estate designed for security and convenience.',
    heroImage: '/images/developments/rb-palms-aerial.jpg',
    heroAlt: 'Aerial view of the RB Palms estate',
    heroBadge: {
      label: 'Situated opposite',
      value: 'Former President Rupiah Banda residence'
    },
    storyHeading: 'Luxury living on the edge of Lusaka',
    highlights: [
      { value: '1,200 sqm', label: 'Generous plot size' },
      { value: 'Serviced', label: 'Roads & sewerage ready' },
      { value: '24/7', label: 'Gated security' },
      { value: 'Palm-lined', label: 'Grand estate entrance' }
    ],
    featuresHeading: 'Everything you need, already in place',
    featuresSubheading: 'Serviced plots, thoughtfully planned for secure and comfortable living',
    defaultFeatures: [
      {
        title: '24/7 Security',
        description:
          'Controlled access in a gated community gives residents peace of mind, with only residents and authorised visitors admitted.'
      },
      {
        title: 'Street Lights',
        description:
          'Well-placed street lighting keeps roads and walkways visible at night, adding safety, security and a welcoming atmosphere.'
      },
      {
        title: 'Paved roads',
        description:
          'Smooth, durable paved roads provide easy access throughout the estate and reflect the high standard of the development.'
      },
      {
        title: 'Sense of Community',
        description:
          'Shared spaces and a secure, close-knit setting make it easy for neighbours to connect and feel at home.'
      },
      {
        title: 'Sewage & reticulation',
        description:
          'A modern sewage and reticulation system supports clean, reliable waste management across the estate.'
      }
    ],
    gallery: {
      eyebrow: 'Site plan & brochure',
      heading: 'Find your place within RB Palms',
      description:
        'Review the estate layout and see how the neighbourhood is planned around security, greenery and easy access.',
      main: {
        src: '/images/developments/rb-palms-site-plan.jpg',
        alt: 'RB Palms site map showing plot layout and nearby landmarks',
        label: 'RB Palms site map',
        ratio: '1584 / 802',
        contain: true
      },
      secondary: {
        src: '/images/developments/rb-palms-entry.jpg',
        alt: 'Aerial view of the entrance to RB Palms',
        label: 'Estate entrance',
        ratio: '4 / 3'
      },
      logo: {
        src: '/images/brand/logo-mark.png',
        alt: 'OakTree Real Estate emblem'
      },
      cardTitle: '1,200 sqm serviced plots',
      cardText:
        'Each plot comes serviced with sewerage lines and paved roads, ready for construction. Palm trees handpicked by the Former President Rupiah Banda line the grand entrance.'
    },
    ctaHeading: 'Build your future at RB Palms',
    ctaText: 'Arrange a site visit or speak with our team about securing your 1,200 sqm serviced plot.'
  }
}

const IGNORED_PARAGRAPH =
  /^(?:oak[\s-]?tree(?:'s|’s)?(?:\s+real\s+estate|\s+estate)?|leopards?\s+creek|rb\s+palms|plots?|read more|serviced plots)$/i

function cleanParagraph(value: string): string {
  return value
    .replace(/\s+/g, ' ')
    .replace(/([a-z0-9])([.!?])([A-Z])/g, '$1$2 $3')
    .replace(/,([A-Z0-9])/g, ', $1')
    .trim()
}

function chunkLongParagraph(paragraph: string, targetLength = 430): string[] {
  if (paragraph.length <= targetLength * 1.35) return [paragraph]

  const sentences = paragraph.match(/[^.!?]+[.!?]+["'”’)]*|\S[^.!?]*$/g)?.map((sentence) => sentence.trim()).filter(Boolean)
  if (!sentences || sentences.length <= 1) return [paragraph]

  const chunks: string[] = []
  let current = ''

  for (const sentence of sentences) {
    if (current && current.length + sentence.length + 1 > targetLength) {
      chunks.push(current)
      current = sentence
    } else {
      current = current ? `${current} ${sentence}` : sentence
    }
  }

  if (current) chunks.push(current)
  return chunks
}

function parseDevelopmentContent(content: string | null | undefined, title: string) {
  const paragraphs = splitParagraphs(content).map(cleanParagraph).filter(Boolean)
  const titleLower = title.trim().toLowerCase()
  const filtered = paragraphs.filter((paragraph) => paragraph.toLowerCase() !== titleLower)
  const firstLongIndex = filtered.findIndex((paragraph) => paragraph.length > 90)

  if (firstLongIndex === -1) {
    return {
      story: filtered.filter((paragraph) => !IGNORED_PARAGRAPH.test(paragraph)).flatMap((paragraph) => chunkLongParagraph(paragraph)),
      features: [] as DevelopmentFeature[]
    }
  }

  const features = new Map<string, DevelopmentFeature>()
  const consumed = new Set<number>()
  let index = firstLongIndex + 1

  while (index < filtered.length) {
    const heading = filtered[index]
    const body = filtered[index + 1]

    if (
      body &&
      heading.length <= 70 &&
      body.length > 80 &&
      !IGNORED_PARAGRAPH.test(heading) &&
      !IGNORED_PARAGRAPH.test(body)
    ) {
      const key = heading.toLowerCase()
      const existing = features.get(key)

      if (!existing || body.length > existing.description.length) {
        features.set(key, { title: heading, description: body })
      }

      consumed.add(index)
      consumed.add(index + 1)
      index += 2
      continue
    }

    index += 1
  }

  const firstFeatureIndex = consumed.size > 0 ? Math.min(...consumed) : filtered.length
  const storySource = filtered
    .slice(firstLongIndex, firstFeatureIndex)
    .filter((paragraph) => paragraph.length > 90 && !IGNORED_PARAGRAPH.test(paragraph))
  const story = (storySource.length > 0 ? storySource : [filtered[firstLongIndex]]).flatMap((paragraph) =>
    chunkLongParagraph(paragraph)
  )

  return { story, features: Array.from(features.values()) }
}

function getFeatureIcon(title: string): typeof ShieldCheck {
  const normalized = title.toLowerCase()

  if (normalized.includes('security')) return ShieldCheck
  if (normalized.includes('light')) return Lightbulb
  if (normalized.includes('road') || normalized.includes('traffic')) return Route
  if (normalized.includes('communit')) return Users
  if (normalized.includes('sewage') || normalized.includes('water') || normalized.includes('reticulation')) {
    return Droplets
  }
  if (normalized.includes('plot') || normalized.includes('serviced')) return LandPlot
  if (normalized.includes('nature') || normalized.includes('green') || normalized.includes('garden')) return Trees
  if (normalized.includes('design') || normalized.includes('guideline')) return FileText
  if (normalized.includes('value') || normalized.includes('investment')) return Building2

  return CheckCircle2
}

export function DevelopmentPage({ page, siteName }: { page: PageContent; siteName: string }) {
  const config = DEVELOPMENT_CONFIG[page.slug]
  const parsed = parseDevelopmentContent(page.content, page.title)

  const cover = mediaUrl(page.imageUrl) ?? config?.heroImage ?? null
  const lead =
    config?.lead ||
    page.description?.trim() ||
    'A thoughtfully planned OakTree Real Estate development built for modern living.'
  const story =
    parsed.story.length > 0
      ? parsed.story
      : config
        ? [config.lead]
        : page.description
          ? [page.description]
          : []
  const features = parsed.features.length > 0 ? parsed.features : (config?.defaultFeatures ?? [])
  const highlights = config?.highlights ?? []
  const gallery = config?.gallery
  const ctaHeading = config?.ctaHeading ?? `Interested in ${page.title}?`
  const ctaText =
    config?.ctaText ??
    'Book a private viewing or speak with an OakTree specialist to learn more about this development.'
  const storyHeading = config?.storyHeading ?? `Discover ${page.title}`

  return (
    <div className='pb-8'>
      <section className='relative overflow-hidden pt-10 pb-8 sm:pt-14'>
        <div className='pointer-events-none absolute inset-0 -z-10'>
          <div className='absolute -top-28 right-[10%] size-80 rounded-full bg-primary/15 blur-3xl' />
          <div className='absolute top-10 left-[6%] size-56 rounded-full bg-[#3fd68f]/10 blur-3xl' />
        </div>
        <div className='mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8'>
          <Link
            href='/pages/our-development'
            className='glass-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase transition hover:border-primary/40 hover:text-primary/80'
          >
            <Building2 className='size-3.5' />
            {siteName} Development
          </Link>
          <h1 className='font-heading mt-4 text-3xl font-semibold tracking-tight capitalize sm:text-4xl lg:text-[2.8rem]'>
            {page.title}
          </h1>
          <p className='mx-auto mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground'>{lead}</p>
        </div>
      </section>

      <section id='overview' className='mx-auto max-w-7xl scroll-mt-28 px-4 py-8 sm:px-6 lg:px-8'>
        <div className='grid items-center gap-10 lg:grid-cols-12 lg:gap-14'>
          <div className='lg:col-span-5'>
            <div className='glass relative overflow-hidden rounded-[2rem] p-2 shadow-2xl'>
              <div className='relative aspect-[4/3] overflow-hidden rounded-[1.6rem]'>
                {cover ? (
                  <>
                    <Image
                      src={cover}
                      alt={config?.heroAlt ?? page.title}
                      fill
                      priority
                      sizes='(max-width: 1024px) 100vw, 42vw'
                      className='object-cover'
                      unoptimized={cover.startsWith('http')}
                    />
                    <div className='pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent' />
                  </>
                ) : (
                  <div className='flex h-full w-full items-center justify-center bg-primary/5'>
                    <Building2 className='size-12 text-primary/40' />
                  </div>
                )}

                {cover && config?.heroBadge ? (
                  <div className='absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4'>
                    <div className='glass-strong flex items-center gap-3 rounded-2xl px-3.5 py-3 shadow-lg sm:px-4'>
                      <span className='flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground'>
                        <MapPin className='size-4' />
                      </span>
                      <div className='min-w-0'>
                        <p className='text-[0.62rem] font-bold tracking-[0.16em] text-primary uppercase'>
                          {config.heroBadge.label}
                        </p>
                        <p className='text-sm leading-snug font-semibold text-foreground'>
                          {config.heroBadge.value}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            {highlights.length > 0 ? (
              <div className='mt-4 grid grid-cols-2 gap-3'>
                {highlights.map((highlight) => (
                  <div
                    key={highlight.label}
                    className='glass flex min-h-[5.25rem] flex-col justify-center rounded-2xl px-3.5 py-3.5 sm:px-4'
                  >
                    <p className='font-heading text-base leading-tight font-semibold text-primary sm:text-[1.05rem]'>
                      {highlight.value}
                    </p>
                    <p className='mt-1 text-[0.7rem] leading-snug text-muted-foreground sm:text-xs'>
                      {highlight.label}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className='lg:col-span-7'>
            <span className='glass-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase'>
              <Sparkles className='size-3.5' />
              Development overview
            </span>
            <h2 className='font-heading mt-4 text-3xl font-semibold tracking-tight sm:text-[2.1rem]'>
              {storyHeading}
            </h2>
            {story.length > 0 ? (
              <div className='mt-5 space-y-4'>
                {story.map((paragraph, index) => (
                  <p key={index} className='text-[0.975rem] leading-[1.85] text-muted-foreground'>
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : null}

            <div className='mt-6 flex flex-wrap items-center gap-3'>
              {gallery ? (
                <a
                  href='#site-plan'
                  className='inline-flex items-center gap-2.5 rounded-xl border border-primary/20 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary transition hover:border-primary/40 hover:bg-primary/10'
                >
                  <MapIcon className='size-4' />
                  Site plan & brochure
                  <ArrowRight className='size-3.5' />
                </a>
              ) : null}
              <Button asChild className='h-11 rounded-xl px-5 font-semibold shadow-lg shadow-primary/25'>
                <Link href='/contact'>
                  Book a viewing
                  <ArrowRight className='size-4' />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {features.length > 0 ? (
        <section id='features' className='mx-auto max-w-7xl scroll-mt-28 px-4 py-14 sm:px-6 sm:py-20 lg:px-8'>
          <div className='mx-auto max-w-2xl text-center'>
            <span className='glass-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase'>
              <Sparkles className='size-3.5' />
              Estate features
            </span>
            <h2 className='font-heading mt-4 text-3xl font-semibold tracking-tight sm:text-[2.1rem]'>
              {config?.featuresHeading ?? `Why choose ${page.title}`}
            </h2>
            <p className='mt-2 text-base font-medium text-primary'>
              {config?.featuresSubheading ?? 'Thoughtfully planned for modern living'}
            </p>
          </div>

          <div className='mt-10 grid gap-5 md:grid-cols-2 lg:gap-6'>
            {features.map((feature, index) => {
              const Icon = getFeatureIcon(feature.title)

              return (
                <article
                  key={`${feature.title}-${index}`}
                  className={cn(
                    'glass glass-hover group flex gap-4 rounded-3xl p-5 sm:gap-5 sm:p-6',
                    features.length % 2 === 1 && index === features.length - 1 && 'md:col-span-2'
                  )}
                >
                  <span className='flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15 transition duration-300 group-hover:bg-primary group-hover:text-primary-foreground sm:size-14'>
                    <Icon className='size-5.5' />
                  </span>
                  <div className='min-w-0'>
                    <h3 className='font-heading text-lg leading-snug font-semibold sm:text-xl'>{feature.title}</h3>
                    <p className='mt-2 text-sm leading-relaxed text-muted-foreground'>{feature.description}</p>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ) : null}

      {gallery ? (
        <section id='site-plan' className='mx-auto max-w-7xl scroll-mt-28 px-4 py-14 sm:px-6 sm:py-20 lg:px-8'>
          <div className='mx-auto max-w-2xl text-center'>
            <span className='glass-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase'>
              <LandPlot className='size-3.5' />
              {gallery.eyebrow}
            </span>
            <h2 className='font-heading mt-4 text-3xl font-semibold tracking-tight sm:text-[2.1rem]'>
              {gallery.heading}
            </h2>
            <p className='mt-3 text-[0.975rem] leading-relaxed text-muted-foreground'>{gallery.description}</p>
          </div>

          <div className='mt-10 space-y-5 lg:space-y-6'>
            <div className='glass mx-auto max-w-5xl overflow-hidden rounded-[2rem] p-2 shadow-2xl'>
              <div
                className='relative overflow-hidden rounded-[1.6rem] bg-white'
                style={{ aspectRatio: gallery.main.ratio }}
              >
                <Image
                  src={gallery.main.src}
                  alt={gallery.main.alt}
                  fill
                  sizes='(max-width: 1024px) 100vw, 960px'
                  className={gallery.main.contain ? 'object-contain p-3 sm:p-5' : 'object-cover'}
                />
              </div>
              <div className='flex items-center justify-between gap-3 px-3 pt-3 pb-2 sm:px-4'>
                <p className='text-sm font-semibold'>{gallery.main.label}</p>
                <a
                  href={gallery.main.src}
                  target='_blank'
                  rel='noreferrer'
                  className='inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-primary transition hover:text-primary/80'
                >
                  Open full size
                  <ArrowRight className='size-3.5' />
                </a>
              </div>
            </div>

            <div className='grid gap-5 lg:grid-cols-12 lg:gap-6'>
              <div className='lg:col-span-4'>
                <div className='glass relative overflow-hidden rounded-[2rem] p-2 shadow-xl'>
                  <div
                    className='relative overflow-hidden rounded-[1.6rem] bg-white'
                    style={{ aspectRatio: gallery.secondary.ratio }}
                  >
                    <Image
                      src={gallery.secondary.src}
                      alt={gallery.secondary.alt}
                      fill
                      sizes='(max-width: 1024px) 100vw, 380px'
                      className={gallery.secondary.contain ? 'object-contain p-2' : 'object-cover'}
                    />
                  </div>
                  <span className='glass-strong absolute top-4 left-4 rounded-full px-3 py-1.5 text-[0.65rem] font-bold tracking-[0.14em] text-primary uppercase'>
                    {gallery.secondary.label}
                  </span>
                </div>
              </div>

              <div className='lg:col-span-8'>
                <div className='glass relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] p-5 shadow-xl sm:p-6 lg:p-8'>
                  <div className='pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-primary/15 blur-3xl' />
                  <div className='relative'>
                    <div className='flex flex-col gap-4 sm:flex-row sm:items-center'>
                      {gallery.logo ? (
                        <div className='relative size-16 shrink-0 overflow-hidden rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-black/5 sm:size-20'>
                          <Image
                            src={gallery.logo.src}
                            alt={gallery.logo.alt}
                            fill
                            sizes='80px'
                            className='object-contain p-1'
                          />
                        </div>
                      ) : (
                        <span className='flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15'>
                          <Building2 className='size-5.5' />
                        </span>
                      )}
                      <div>
                        <p className='text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase'>
                          Inside the estate
                        </p>
                        <h3 className='font-heading mt-1 text-xl leading-snug font-semibold sm:text-2xl'>
                          {gallery.cardTitle}
                        </h3>
                      </div>
                    </div>
                    <p className='mt-4 text-sm leading-[1.8] text-muted-foreground sm:text-[0.95rem]'>
                      {gallery.cardText}
                    </p>
                  </div>

                  <div className='relative mt-6 flex flex-wrap gap-2.5'>
                    <Button asChild className='h-10 rounded-xl px-5 font-semibold shadow-lg shadow-primary/25'>
                      <Link href='/contact'>
                        Enquire now
                        <ArrowRight className='size-4' />
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant='outline'
                      className='h-10 rounded-xl border-white/70 bg-white/55 px-5 font-semibold backdrop-blur-md dark:border-white/10 dark:bg-white/5'
                    >
                      <Link href='/pages/our-development'>All developments</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className='mx-auto max-w-7xl px-4 pt-2 pb-16 sm:px-6 sm:pb-20 lg:px-8'>
        <div className='glass relative overflow-hidden rounded-[2rem] p-6 sm:p-10'>
          <div className='pointer-events-none absolute -top-24 -right-20 size-64 rounded-full bg-primary/15 blur-3xl' />
          <div className='pointer-events-none absolute -bottom-24 -left-16 size-56 rounded-full bg-[#3fd68f]/10 blur-3xl' />
          <div className='relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center'>
            <div className='max-w-2xl'>
              <span className='glass-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase'>
                <Sparkles className='size-3.5' />
                Enquire about {page.title}
              </span>
              <h2 className='font-heading mt-4 text-2xl font-semibold tracking-tight sm:text-[2rem]'>
                {ctaHeading}
              </h2>
              <p className='mt-2 text-[0.975rem] leading-relaxed text-muted-foreground'>{ctaText}</p>
            </div>
            <div className='flex shrink-0 flex-wrap gap-2.5'>
              <Button asChild className='h-11 rounded-xl px-6 font-semibold shadow-lg shadow-primary/25'>
                <Link href='/contact'>
                  Book a viewing
                  <ArrowRight className='size-4' />
                </Link>
              </Button>
              <Button
                asChild
                variant='outline'
                className='h-11 rounded-xl border-white/70 bg-white/55 px-6 font-semibold backdrop-blur-md dark:border-white/10 dark:bg-white/5'
              >
                <Link href='/properties'>Browse properties</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
