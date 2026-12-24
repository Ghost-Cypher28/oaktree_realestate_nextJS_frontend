import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, FileText, HeartHandshake, Lightbulb, LockKeyhole, ShieldCheck } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { mediaUrl, serverGet } from '@/lib/api'
import { FALLBACK_SETTINGS } from '@/lib/site-config'
import type { PageContent, SiteSettings } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'About us',
  description: 'Who we are, our mission and the values that guide OakTree Real Estate Zambia.'
}

const WHO_HEADING = 'Who We Are ?'
const MISSION_HEADING = 'Our Mission & Work Process'
const TEAM_SUBHEADING = 'Professional & Dedicated Team'
const VALUES_HEADING = 'Our Values'

const FALLBACK_STORY = [
  'OakTree Real Estate Zambia is a one-stop real estate agency based in Lusaka, Zambia. The company was established in 2014 as a registered company with the Zambia Institute of Estate Agency (ZIEA). With our unique contemporary style and total passion for connecting people with property, we aspire to provide the ultimate real estate experience for today’s modern consumer.',
  'We are not confined by traditional real estate boundaries when it comes to buying, selling, renting or asset management. Instead, we are always finding new and innovative ways to satisfy our clients’ needs and stay at the forefront of the Lusaka property market.',
  'We are also experts in conveyancing through our partnerships with various legal firms and our in-house lawyers. Whether you are looking to rent, buy, sell or lease property, OakTree Real Estate is there to look after your best interests.'
]

const FALLBACK_MISSIONS = [
  {
    title: 'Fully Secure & 24x7 Dedicated Support',
    description:
      'Our mission at Oak-Tree Real Estate Zambia is to provide fully secure and reliable services to our clients, while ensuring that buying and selling properties is as cost-effective as possible. We are committed to delivering the highest level of customer support, with our dedicated team available 24x7 to assist you at every step of the process.'
  },
  {
    title: "The Value of Oak-Tree's Real Estate Services",
    description:
      'Oak-Tree provides accurate and up-to-date information, skilled analysis and sound real estate advice.'
  },
  {
    title: 'Innovating Real Estate Transactions with New Ideas and Technologies',
    description:
      'We explore new ideas and technologies to make the selling and buying of real estate faster, less costly and easier.'
  }
]

const FALLBACK_VALUES = [
  {
    name: 'Honesty',
    description:
      'We never bend the truth in order to increase our sales; instead, we make certain that we always provide the truth when it comes to property information.'
  },
  {
    name: 'Partnership',
    description:
      'Our success as well as delivery of high-quality programs and services are heavily reliant on the collaboration we build with all of our various stakeholders.'
  },
  {
    name: 'Innovation',
    description:
      'We thrive on ingenuity and creativity. In today’s rapid technology environment, fresh ideas, concepts and processes are critical to a firm’s long-term success and growth.'
  },
  {
    name: 'Passion',
    description:
      'We engage everything we do with vigor, enthusiasm and a genuine desire to outperform expectations.'
  },
  {
    name: 'Teamwork',
    description:
      'We collaborate with an uncompromising focus on common goals, knowing that we can always achieve more through collaboration.'
  }
]

const MISSION_ICONS = [LockKeyhole, HeartHandshake, Lightbulb]

function parseAboutContent(content?: string | null) {
  const lines = (content ?? '')
    .replace(/([.!?])rn(?=[A-Z])/g, '$1 ')
    .replace(/([a-z])\.([A-Z])/g, '$1. $2')
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)

  const find = (pattern: RegExp, from = 0) => lines.findIndex((line, index) => index >= from && pattern.test(line))

  const whoIdx = find(/^who we are/i)
  const profileIdx = find(/company profile/i, Math.max(whoIdx + 1, 0))
  const missionIdx = find(/^our mission\b/i, Math.max(whoIdx + 1, 0))
  const teamIdx = find(/^professional\b/i, Math.max(missionIdx + 1, 0))
  const valuesIdx = find(/^our values\b/i, Math.max(teamIdx + 1, 0))

  const storyEnd = profileIdx > whoIdx ? profileIdx : missionIdx > whoIdx ? missionIdx : lines.length
  const story = whoIdx >= 0 ? lines.slice(whoIdx + 1, storyEnd) : []

  const missionLines = teamIdx >= 0 && valuesIdx > teamIdx ? lines.slice(teamIdx + 1, valuesIdx) : []
  const missions: { title: string; description: string }[] = []
  for (let index = 0; index + 1 < missionLines.length; index += 2) {
    missions.push({ title: missionLines[index], description: missionLines[index + 1] })
  }

  const values: { name: string; description: string }[] = []
  if (valuesIdx >= 0) {
    for (const line of lines.slice(valuesIdx + 1)) {
      const match = line.match(/^([A-Za-z][A-Za-z &/]*?)\s*[-–—]\s*(.+)$/)
      if (match) values.push({ name: match[1].trim(), description: match[2].trim() })
    }
  }

  return {
    story: story.length > 0 ? story : FALLBACK_STORY,
    missions: missions.length === 3 ? missions : FALLBACK_MISSIONS,
    values: values.length > 0 ? values : FALLBACK_VALUES,
    profileLabel: profileIdx >= 0 ? lines[profileIdx] : 'Oak Tree Real Estate Company Profile'
  }
}

export default async function AboutPage() {
  const [page, settings] = await Promise.all([
    serverGet<PageContent>('/api/pages/about-us'),
    serverGet<SiteSettings>('/api/site-settings')
  ])

  const s = settings ?? FALLBACK_SETTINGS
  const title = page?.title || 'About Us'
  const aboutImage = mediaUrl(page?.imageUrl || s.aboutImage) ?? '/images/about/about-01.jpg'
  const { story, missions, values, profileLabel } = parseAboutContent(page?.content)

  return (
    <div className='pb-8'>
      <section className='relative overflow-hidden pt-10 pb-8 sm:pt-14'>
        <div className='pointer-events-none absolute inset-0 -z-10'>
          <div className='absolute -top-28 right-[10%] size-80 rounded-full bg-primary/15 blur-3xl' />
          <div className='absolute top-10 left-[6%] size-56 rounded-full bg-[#3fd68f]/10 blur-3xl' />
        </div>
        <div className='mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8'>
          <span className='glass-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase'>
            <span className='size-1.5 rounded-full bg-primary shadow-[0_0_10px_2px] shadow-primary/50' />
            {s.siteName}
          </span>
          <h1 className='font-heading mt-4 text-3xl font-semibold tracking-tight capitalize sm:text-4xl lg:text-[2.8rem]'>
            {title}
          </h1>
          {page?.description ? (
            <p className='mx-auto mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground'>{page.description}</p>
          ) : null}
        </div>
      </section>

      <section id='who-we-are' className='mx-auto max-w-7xl scroll-mt-28 px-4 py-8 sm:px-6 lg:px-8'>
        <div className='grid items-center gap-10 lg:grid-cols-12 lg:gap-14'>
          <div className='lg:col-span-5'>
            <div className='glass relative overflow-hidden rounded-[2rem] p-2 shadow-2xl'>
              <div className='relative aspect-[4/3] overflow-hidden rounded-[1.6rem]'>
                <Image
                  src={aboutImage}
                  alt='Inside an OakTree Real Estate home'
                  fill
                  priority
                  sizes='(max-width: 1024px) 100vw, 42vw'
                  className='object-cover'
                />
              </div>
            </div>
          </div>

          <div className='lg:col-span-7'>
            <h2 className='font-heading text-3xl font-semibold tracking-tight sm:text-[2.1rem]'>{WHO_HEADING}</h2>
            <div className='mt-5 space-y-4'>
              {story.map((paragraph, index) => (
                <p key={index} className='text-[0.975rem] leading-[1.85] text-muted-foreground'>
                  {paragraph}
                </p>
              ))}
            </div>
            <a
              href='#our-mission'
              className='mt-6 inline-flex items-center gap-2.5 rounded-xl border border-primary/20 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary transition hover:border-primary/40 hover:bg-primary/10'
            >
              <FileText className='size-4' />
              {profileLabel}
              <ArrowRight className='size-3.5' />
            </a>
          </div>
        </div>
      </section>

      <section id='our-mission' className='mx-auto max-w-7xl scroll-mt-28 px-4 py-14 sm:px-6 sm:py-20 lg:px-8'>
        <div className='mx-auto max-w-2xl text-center'>
          <h2 className='font-heading text-3xl font-semibold tracking-tight sm:text-[2.1rem]'>{MISSION_HEADING}</h2>
          <p className='mt-2 text-base font-medium text-primary'>{TEAM_SUBHEADING}</p>
        </div>

        <div className='mt-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-10'>
          <div className='space-y-5 lg:col-span-7'>
            {missions.map((mission, index) => {
              const Icon = MISSION_ICONS[index % MISSION_ICONS.length]

              return (
                <article
                  key={mission.title}
                  className='glass glass-hover group flex gap-4 rounded-3xl p-5 sm:gap-5 sm:p-6'
                >
                  <span className='flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15 transition duration-300 group-hover:bg-primary group-hover:text-primary-foreground sm:size-14'>
                    <Icon className='size-5.5' />
                  </span>
                  <div className='min-w-0'>
                    <h3 className='font-heading text-lg leading-snug font-semibold sm:text-xl'>{mission.title}</h3>
                    <p className='mt-2 text-sm leading-relaxed text-muted-foreground'>{mission.description}</p>
                  </div>
                </article>
              )
            })}
          </div>

          <div className='lg:col-span-5'>
            <div className='glass relative overflow-hidden rounded-[2rem] p-4 sm:p-5'>
              <div className='pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-primary/15 blur-3xl' />
              <div className='relative rounded-[1.5rem] bg-white p-4 shadow-sm sm:p-6'>
                <Image
                  src='/images/about/artboard-6.png'
                  alt='OakTree Real Estate core values: trust, goals, teamwork, innovation, ethics, customers and responsibility'
                  width={550}
                  height={551}
                  sizes='(max-width: 1024px) 80vw, 420px'
                  className='h-auto w-full object-contain'
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id='our-values' className='mx-auto max-w-5xl scroll-mt-28 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8'>
        <div className='text-center'>
          <span className='glass-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase'>
            <ShieldCheck className='size-3.5' />
            What guides us
          </span>
          <h2 className='font-heading mt-4 text-3xl font-semibold tracking-tight sm:text-[2.1rem]'>{VALUES_HEADING}</h2>
        </div>

        <div className='mt-8 space-y-3.5'>
          {values.map((value, index) => (
            <div
              key={value.name}
              className='group flex gap-4 rounded-2xl border border-primary/12 bg-card/75 p-4 shadow-sm backdrop-blur-sm transition hover:border-primary/30 hover:shadow-md sm:gap-5 sm:p-5'
            >
              <span className='font-heading flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary transition group-hover:bg-primary group-hover:text-primary-foreground sm:size-10'>
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className='font-heading text-base font-semibold sm:text-lg'>{value.name}</h3>
                <p className='mt-1 text-sm leading-relaxed text-muted-foreground'>{value.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className='mt-10 flex flex-wrap justify-center gap-3'>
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
      </section>
    </div>
  )
}
