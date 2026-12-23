import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, HeartHandshake, MapPinned, ShieldCheck, Sparkles } from 'lucide-react'

import { AgentCard } from '@/components/shared/agent-card'
import { PageHero } from '@/components/shared/page-hero'
import { ProseContent } from '@/components/shared/prose-content'
import { SectionHeading } from '@/components/shared/section-heading'
import { Button } from '@/components/ui/button'
import { serverGet } from '@/lib/api'
import { formatNumber } from '@/lib/format'
import { FALLBACK_SETTINGS } from '@/lib/site-config'
import type { Agent, HomeData, PageContent, SiteSettings } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'About us',
  description: 'Learn how OakTree Estates is reimagining the way people buy, sell and rent property.'
}

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Transparent at every step',
    text: 'Clear pricing, honest advice and listings that are checked before they go live. No surprises, no pressure.'
  },
  {
    icon: MapPinned,
    title: 'Deeply local expertise',
    text: 'Our agents live and work in the communities they serve, so their guidance goes far beyond square footage.'
  },
  {
    icon: HeartHandshake,
    title: 'People before properties',
    text: 'Whether you are buying your first flat or listing a portfolio, we measure success by how well you feel looked after.'
  }
]

export default async function AboutPage() {
  const [page, settings, home, agents] = await Promise.all([
    serverGet<PageContent>('/api/pages/about-us'),
    serverGet<SiteSettings>('/api/site-settings'),
    serverGet<HomeData>('/api/home'),
    serverGet<Agent[]>('/api/agents?featured=true')
  ])

  const s = settings ?? FALLBACK_SETTINGS
  const title = page?.title || s.aboutTitle || 'About OakTree Estates'
  const story = page?.content || s.aboutUs || s.siteDescription
  const featuredAgents = (agents && agents.length > 0 ? agents : (home?.featuredAgents ?? [])).slice(0, 4)
  const stats = home?.stats

  return (
    <>
      <PageHero
        eyebrow='Our story'
        title={title}
        description={page?.description || s.tagline}
        crumbs={[{ label: 'About us' }]}
      />

      <div className='mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8'>
        <div className='grid items-center gap-10 lg:grid-cols-2 lg:gap-14'>
          <div className='relative'>
            <div className='glass relative overflow-hidden rounded-[2rem] p-2 shadow-2xl'>
              <div className='relative aspect-[4/3] overflow-hidden rounded-[1.6rem]'>
                <Image
                  src={page?.imageUrl || '/images/about/about-01.jpg'}
                  alt='Inside an OakTree Estates home'
                  fill
                  sizes='(max-width: 1024px) 100vw, 50vw'
                  className='object-cover'
                />
              </div>
            </div>
            <div className='glass-strong animate-float absolute -right-3 -bottom-6 hidden w-56 rounded-2xl p-4 sm:block lg:-right-8'>
              <div className='flex items-center gap-2 text-xs font-bold tracking-wider text-primary uppercase dark:text-[#a9bcff]'>
                <Sparkles className='size-3.5' />
                Since day one
              </div>
              <p className='font-heading mt-2 text-3xl font-bold'>{stats ? formatNumber(stats.totalProperties) : '17'}+</p>
              <p className='text-xs text-muted-foreground'>curated homes across {stats?.totalCities ?? 12} cities</p>
            </div>
          </div>

          <div>
            <span className='glass-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase dark:text-[#a9bcff]'>
              <span className='size-1.5 rounded-full bg-primary' />
              Who we are
            </span>
            <h2 className='font-heading mt-4 text-3xl leading-tight font-semibold sm:text-4xl'>
              A calmer, clearer way to find your place
            </h2>
            <ProseContent content={story} className='mt-5' />
            <div className='mt-6 flex flex-wrap gap-3'>
              <Button asChild className='h-11 rounded-xl px-6 font-semibold shadow-lg shadow-primary/25'>
                <Link href='/properties'>
                  Explore properties
                  <ArrowRight className='size-4' />
                </Link>
              </Button>
              <Button
                asChild
                variant='outline'
                className='h-11 rounded-xl border-white/70 bg-white/55 px-6 font-semibold backdrop-blur-md dark:border-white/10 dark:bg-white/5'
              >
                <Link href='/contact'>Talk to our team</Link>
              </Button>
            </div>
          </div>
        </div>

        <section className='mt-20'>
          <SectionHeading
            align='center'
            eyebrow='What we stand for'
            title='Values that shape every listing'
            description='Three principles guide how we work with buyers, renters, sellers and agents.'
          />
          <div className='grid gap-6 md:grid-cols-3'>
            {VALUES.map((value) => {
              const Icon = value.icon

              return (
                <div key={value.title} className='glass glass-hover rounded-3xl p-7'>
                  <span className='flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[#4f7cf7] text-white shadow-lg shadow-primary/25'>
                    <Icon className='size-5.5' />
                  </span>
                  <h3 className='font-heading mt-5 text-xl font-semibold'>{value.title}</h3>
                  <p className='mt-2 text-sm leading-relaxed text-muted-foreground'>{value.text}</p>
                </div>
              )
            })}
          </div>
        </section>

        {featuredAgents.length > 0 ? (
          <section className='mt-20'>
            <SectionHeading
              eyebrow='The people behind OakTree'
              title='Meet a few of our featured agents'
              description='Experienced, approachable and genuinely invested in your move.'
              action={
                <Button asChild variant='outline' className='h-10 rounded-xl border-white/70 bg-white/55 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
                  <Link href='/agents'>
                    View all agents
                    <ArrowRight className='size-4' />
                  </Link>
                </Button>
              }
            />
            <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-4'>
              {featuredAgents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>
          </section>
        ) : null}

        <section className='mt-20'>
          <div className='glass relative overflow-hidden rounded-[2rem] p-8 text-center sm:p-12'>
            <div className='pointer-events-none absolute -top-20 left-1/3 size-64 rounded-full bg-primary/20 blur-3xl' />
            <div className='relative mx-auto max-w-2xl'>
              <h2 className='font-heading text-3xl font-semibold sm:text-4xl'>Ready to make your next move?</h2>
              <p className='mt-3 text-base leading-relaxed text-muted-foreground'>
                Browse live listings, save favourites and speak with a local specialist today.
              </p>
              <div className='mt-7 flex flex-wrap justify-center gap-3'>
                <Button asChild size='lg' className='h-12 rounded-xl px-7 font-semibold shadow-lg shadow-primary/25'>
                  <Link href='/properties'>Browse homes</Link>
                </Button>
                <Button
                  asChild
                  size='lg'
                  variant='outline'
                  className='h-12 rounded-xl border-white/70 bg-white/55 px-7 font-semibold backdrop-blur-md dark:border-white/10 dark:bg-white/5'
                >
                  <Link href='/register'>Become an agent</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
