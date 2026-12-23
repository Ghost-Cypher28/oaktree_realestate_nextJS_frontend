import type { Metadata } from 'next'
import Link from 'next/link'
import { BadgeCheck, CheckCircle2, CreditCard, LayoutDashboard } from 'lucide-react'

import { PageHero } from '@/components/shared/page-hero'
import { PricingCard } from '@/components/shared/pricing-card'
import { Button } from '@/components/ui/button'
import { serverGet } from '@/lib/api'
import type { PackagePlan } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Listing packages',
  description: 'Buy listing credits to publish your properties on OakTree Estates.'
}

const STEPS = [
  {
    icon: CreditCard,
    title: 'Choose your credit pack',
    text: 'Every plan adds listing credits to your account instantly. New agents start with 5 free credits.'
  },
  {
    icon: LayoutDashboard,
    title: 'Create your listing',
    text: 'Add photos, details and amenities from your dashboard. One credit is used per new property.'
  },
  {
    icon: BadgeCheck,
    title: 'We review, you go live',
    text: 'Our team checks every submission. Once approved, your home appears across search and city pages.'
  }
] as const

export default async function PackagesPage() {
  const packages = (await serverGet<PackagePlan[]>('/api/packages')) ?? []

  return (
    <>
      <PageHero
        eyebrow='Pricing'
        title='Listing plans that grow with you'
        description='Simple, one-time credit packs with no subscriptions or hidden fees. Pay only when you are ready to list.'
        crumbs={[{ label: 'Packages' }]}
      />

      <div className='mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8'>
        {packages.length > 0 ? (
          <div className='mx-auto grid max-w-5xl gap-6 md:grid-cols-3'>
            {packages.map((plan) => (
              <PricingCard key={plan.id} plan={plan} href='/account/packages' ctaLabel='Get this plan' />
            ))}
          </div>
        ) : (
          <div className='glass rounded-3xl p-10 text-center text-sm text-muted-foreground'>
            Packages are being updated right now. Please check back shortly.
          </div>
        )}

        <section className='mt-16'>
          <div className='glass relative overflow-hidden rounded-[2rem] p-8 sm:p-10'>
            <div className='pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-primary/20 blur-3xl' />
            <div className='relative'>
              <span className='text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase dark:text-[#a9bcff]'>
                How credits work
              </span>
              <h2 className='font-heading mt-2 text-2xl font-semibold sm:text-3xl'>From credit pack to live listing in minutes</h2>
              <div className='mt-8 grid gap-6 md:grid-cols-3'>
                {STEPS.map((step, index) => {
                  const Icon = step.icon

                  return (
                    <div key={step.title} className='glass-subtle relative rounded-2xl border p-6 dark:border-white/10'>
                      <span className='font-heading absolute top-4 right-5 text-4xl font-bold text-primary/10 dark:text-white/5'>
                        0{index + 1}
                      </span>
                      <span className='flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[#4f7cf7] text-white shadow-lg shadow-primary/25'>
                        <Icon className='size-5' />
                      </span>
                      <h3 className='font-heading mt-4 text-lg font-semibold'>{step.title}</h3>
                      <p className='mt-2 text-sm leading-relaxed text-muted-foreground'>{step.text}</p>
                    </div>
                  )
                })}
              </div>

              <div className='mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:flex-row sm:items-center'>
                <div className='flex items-start gap-3'>
                  <CheckCircle2 className='mt-0.5 size-5 shrink-0 text-primary' />
                  <div>
                    <p className='text-sm font-semibold'>New agents get 5 listing credits on sign-up — free.</p>
                    <p className='mt-0.5 text-xs text-muted-foreground'>Create your agent account and submit your first property in under two minutes.</p>
                  </div>
                </div>
                <Button asChild className='h-11 shrink-0 rounded-xl px-6 font-semibold shadow-lg shadow-primary/25'>
                  <Link href='/register'>Create agent account</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
