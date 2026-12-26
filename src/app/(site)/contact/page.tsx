import type { Metadata } from 'next'
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react'

import { ContactForm } from '@/components/shared/contact-form'
import { PageHero } from '@/components/shared/page-hero'
import { serverGet } from '@/lib/api'
import { CONTACT_MAP_EMBED, CONTACT_MAP_URL, FALLBACK_SETTINGS } from '@/lib/site-config'
import type { SiteSettings } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Get in touch with the OakTree Estates team — call, email or send us a message.'
}

export default async function ContactPage() {
  const settings = await serverGet<SiteSettings>('/api/site-settings')
  const s = settings ?? FALLBACK_SETTINGS

  const cards = [
    { icon: Phone, label: 'Call our team', value: s.hotline, href: `tel:${s.hotline}` },
    { icon: Mail, label: 'Email us anytime', value: s.email, href: `mailto:${s.email}` },
    { icon: MapPin, label: 'Visit our office', value: s.address, href: CONTACT_MAP_URL, external: true },
    { icon: Clock, label: 'Office hours', value: s.workingHours }
  ]

  const mapSrc = s.mapEmbed || CONTACT_MAP_EMBED

  return (
    <>
      <PageHero
        eyebrow='Contact'
        title='We would love to hear from you'
        description='Questions about buying, renting or selling a home? Reach out and a real person from our team will reply.'
        crumbs={[{ label: 'Contact' }]}
      />

      <div className='mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8'>
        <div className='grid gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]'>
          <div className='glass rounded-3xl p-6 sm:p-8'>
            <span className='text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase'>
              Send a message
            </span>
            <h2 className='font-heading mt-2 text-2xl font-semibold'>How can we help?</h2>
            <p className='mt-2 mb-6 text-sm leading-relaxed text-muted-foreground'>
              Fill in the form and our team will get back to you within one business day.
            </p>
            <ContactForm />
          </div>

          <div className='space-y-6'>
            <div className='grid gap-4 sm:grid-cols-2'>
              {cards.map((card) => {
                const Icon = card.icon
                const content = (
                  <>
                    <span className='flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary dark:bg-primary/25'>
                      <Icon className='size-5' />
                    </span>
                    <span className='mt-4 block text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>
                      {card.label}
                    </span>
                    <span className='mt-1 block text-sm leading-snug font-semibold'>{card.value}</span>
                  </>
                )

                return card.href ? (
                  <a
                    key={card.label}
                    href={card.href}
                    target={card.external ? '_blank' : undefined}
                    rel={card.external ? 'noreferrer' : undefined}
                    className='glass glass-hover block rounded-3xl p-5 transition'
                  >
                    {content}
                  </a>
                ) : (
                  <div key={card.label} className='glass rounded-3xl p-5'>
                    {content}
                  </div>
                )
              })}
            </div>

            <div className='glass overflow-hidden rounded-3xl p-2'>
              <div className='relative aspect-[4/3] overflow-hidden rounded-[1.15rem] bg-muted'>
                <iframe
                  src={mapSrc}
                  title='OakTree Estates office location'
                  loading='lazy'
                  allowFullScreen
                  referrerPolicy='strict-origin-when-cross-origin'
                  className='absolute inset-0 size-full border-0'
                />
              </div>
              <div className='flex items-center justify-between gap-3 px-3 pt-3 pb-1'>
                <p className='text-xs font-semibold text-muted-foreground'>Our office on Google Maps</p>
                <a
                  href={CONTACT_MAP_URL}
                  target='_blank'
                  rel='noreferrer'
                  className='inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-primary transition hover:text-primary/80'
                >
                  Open in Google Maps
                  <ArrowUpRight className='size-3.5' />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}