import Link from 'next/link'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'

import { Logo } from '@/components/layout/logo'
import { NewsletterForm } from '@/components/shared/newsletter-form'
import { FALLBACK_SETTINGS } from '@/lib/site-config'
import type { SiteSettings } from '@/lib/types'

function SocialIcon({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target='_blank'
      rel='noreferrer noopener'
      aria-label={label}
      className='flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/10 hover:text-white'
    >
      {children}
    </a>
  )
}

export function Footer({ settings }: { settings: SiteSettings | null }) {
  const s = settings ?? FALLBACK_SETTINGS

  return (
    <footer className='relative mt-24 overflow-hidden bg-[#141b30] text-slate-300'>
      <div className='pointer-events-none absolute inset-0'>
        <div className='absolute -top-40 left-1/4 size-[30rem] rounded-full bg-primary/25 blur-3xl' />
        <div className='absolute -bottom-48 right-0 size-[26rem] rounded-full bg-[#2b7bb9]/20 blur-3xl' />
        <div className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent' />
      </div>

      <div className='relative mx-auto max-w-7xl px-4 pt-16 pb-8 sm:px-6 lg:px-8'>
        <div className='grid gap-12 lg:grid-cols-12'>
          <div className='lg:col-span-4'>
            <Logo light />
            <p className='mt-5 max-w-sm text-sm leading-relaxed text-slate-400'>{s.siteDescription}</p>
            <div className='mt-6 flex items-center gap-2.5'>
              {s.facebook ? (
                <SocialIcon href={s.facebook} label='Facebook'>
                  <svg viewBox='0 0 24 24' className='size-4' fill='currentColor' aria-hidden='true'>
                    <path d='M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4v2.2H7.6v3h2.7V21z' />
                  </svg>
                </SocialIcon>
              ) : null}
              {s.twitter ? (
                <SocialIcon href={s.twitter} label='X / Twitter'>
                  <svg viewBox='0 0 24 24' className='size-4' fill='currentColor' aria-hidden='true'>
                    <path d='M17.6 3h3.3l-7.2 8.3L22 21h-6.6l-5.2-6.8L4.3 21H1l7.7-8.8L1.4 3h6.8l4.7 6.2zm-1.2 16h1.8L7.4 4.9H5.5z' />
                  </svg>
                </SocialIcon>
              ) : null}
              {s.instagram ? (
                <SocialIcon href={s.instagram} label='Instagram'>
                  <svg viewBox='0 0 24 24' className='size-4' fill='none' stroke='currentColor' strokeWidth='1.7' aria-hidden='true'>
                    <rect x='3.5' y='3.5' width='17' height='17' rx='4.5' />
                    <circle cx='12' cy='12' r='3.8' />
                    <circle cx='17.2' cy='6.8' r='1' fill='currentColor' stroke='none' />
                  </svg>
                </SocialIcon>
              ) : null}
              {s.linkedin ? (
                <SocialIcon href={s.linkedin} label='LinkedIn'>
                  <svg viewBox='0 0 24 24' className='size-4' fill='currentColor' aria-hidden='true'>
                    <path d='M6.5 8.8H3.6V21h2.9zM5 4a1.7 1.7 0 1 0 0 3.4A1.7 1.7 0 0 0 5 4m5 4.8h2.8v1.7c.6-1 1.8-1.9 3.7-1.9 2.8 0 4 1.8 4 4.8V21h-2.9v-6.5c0-1.6-.6-2.5-1.9-2.5-1.1 0-1.8.8-2.1 1.5-.1.3-.1.7-.1 1V21H10z' />
                  </svg>
                </SocialIcon>
              ) : null}
              {s.youtube ? (
                <SocialIcon href={s.youtube} label='YouTube'>
                  <svg viewBox='0 0 24 24' className='size-4' fill='currentColor' aria-hidden='true'>
                    <path d='M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8M10 15V9l5.2 3z' />
                  </svg>
                </SocialIcon>
              ) : null}
            </div>
          </div>

          <div className='lg:col-span-2'>
            <h3 className='font-heading text-sm font-semibold tracking-[0.18em] text-white uppercase'>Explore</h3>
            <ul className='mt-5 space-y-3 text-sm text-slate-400'>
              <li>
                <Link href='/properties?type=sale' className='transition hover:text-white'>
                  Homes for sale
                </Link>
              </li>
              <li>
                <Link href='/properties?type=rent' className='transition hover:text-white'>
                  Homes for rent
                </Link>
              </li>
              <li>
                <Link href='/agents' className='transition hover:text-white'>
                  Our agents
                </Link>
              </li>
              <li>
                <Link href='/news' className='transition hover:text-white'>
                  News & insights
                </Link>
              </li>
              <li>
                <Link href='/about-us' className='transition hover:text-white'>
                  About us
                </Link>
              </li>
            </ul>
          </div>

          <div className='lg:col-span-2'>
            <h3 className='font-heading text-sm font-semibold tracking-[0.18em] text-white uppercase'>For agents</h3>
            <ul className='mt-5 space-y-3 text-sm text-slate-400'>
              <li>
                <Link href='/register' className='transition hover:text-white'>
                  Become an agent
                </Link>
              </li>
              <li>
                <Link href='/account/properties/new' className='transition hover:text-white'>
                  Submit a property
                </Link>
              </li>
              <li>
                <Link href='/packages' className='transition hover:text-white'>
                  Listing packages
                </Link>
              </li>
              <li>
                <Link href='/wishlist' className='transition hover:text-white'>
                  Saved homes
                </Link>
              </li>
              <li>
                <Link href='/contact' className='transition hover:text-white'>
                  Help & contact
                </Link>
              </li>
            </ul>
          </div>

          <div className='lg:col-span-4'>
            <h3 className='font-heading text-sm font-semibold tracking-[0.18em] text-white uppercase'>Stay in the loop</h3>
            <p className='mt-5 text-sm leading-relaxed text-slate-400'>
              Fresh listings, market notes and neighbourhood guides — delivered occasionally, never spammy.
            </p>
            <NewsletterForm tone='dark' className='mt-4' />

            <ul className='mt-6 space-y-3 text-sm text-slate-400'>
              <li className='flex items-start gap-3'>
                <MapPin className='mt-0.5 size-4 shrink-0 text-[#8aa8ff]' />
                <span>{s.address}</span>
              </li>
              <li className='flex items-center gap-3'>
                <Phone className='size-4 shrink-0 text-[#8aa8ff]' />
                <a href={`tel:${s.hotline}`} className='transition hover:text-white'>
                  {s.hotline}
                </a>
              </li>
              <li className='flex items-center gap-3'>
                <Mail className='size-4 shrink-0 text-[#8aa8ff]' />
                <a href={`mailto:${s.email}`} className='transition hover:text-white'>
                  {s.email}
                </a>
              </li>
              <li className='flex items-center gap-3'>
                <Clock className='size-4 shrink-0 text-[#8aa8ff]' />
                <span>{s.workingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className='mt-12 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 md:flex-row md:items-center'>
          <p>{s.copyright}</p>
          <div className='flex flex-wrap items-center gap-x-5 gap-y-2'>
            <Link href='/terms-conditions' className='transition hover:text-white'>
              Terms & conditions
            </Link>
            <Link href='/cookie-policy' className='transition hover:text-white'>
              Cookie policy
            </Link>
            <span className='text-slate-600'>Next.js + Spring Boot template</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
