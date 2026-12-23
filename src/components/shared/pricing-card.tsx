import Link from 'next/link'
import { Check, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { formatNumber } from '@/lib/format'
import type { PackagePlan } from '@/lib/types'
import { cn } from '@/lib/utils'

export function PricingCard({
  plan,
  href = '/account/packages',
  ctaLabel = 'Get started',
  action
}: {
  plan: PackagePlan
  href?: string
  ctaLabel?: string
  action?: React.ReactNode
}) {
  const price = plan.price === 0 ? 'Free' : `$${formatNumber(plan.price)}`

  return (
    <article
      className={cn(
        'glass glass-hover relative flex h-full flex-col overflow-hidden rounded-3xl p-7',
        plan.featured && 'border-primary/40 ring-2 ring-primary/25 dark:border-[#8aa8ff]/30'
      )}
    >
      {plan.featured ? (
        <div className='pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-primary/20 to-transparent' />
      ) : null}
      {plan.featured ? (
        <span className='absolute top-5 right-5 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[0.64rem] font-bold tracking-wider text-primary-foreground uppercase shadow-lg shadow-primary/30'>
          <Sparkles className='size-3' />
          Best value
        </span>
      ) : null}

      <div className='relative'>
        <h3 className='font-heading text-xl font-semibold'>{plan.name}</h3>
        <p className='mt-2 min-h-10 text-sm leading-relaxed text-muted-foreground'>{plan.description}</p>

        <div className='mt-6 flex items-end gap-2'>
          <span className='font-heading text-4xl font-bold tracking-tight'>{price}</span>
          {plan.price > 0 ? <span className='pb-1 text-sm text-muted-foreground'>one-time</span> : null}
        </div>

        <div className='mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold'>
          <span className='glass-subtle rounded-full border px-3 py-1.5 dark:border-white/10'>
            {plan.credits} listing {plan.credits === 1 ? 'credit' : 'credits'}
          </span>
          {plan.durationDays ? (
            <span className='glass-subtle rounded-full border px-3 py-1.5 dark:border-white/10'>
              {plan.durationDays} days visibility
            </span>
          ) : null}
          {plan.discount ? (
            <span className='rounded-full bg-emerald-500/15 px-3 py-1.5 text-emerald-700 dark:text-emerald-300'>
              Save {plan.discount}%
            </span>
          ) : null}
        </div>
      </div>

      <ul className='relative mt-7 flex-1 space-y-3 text-sm'>
        {plan.features.map((feature, index) => (
          <li key={index} className='flex items-start gap-2.5'>
            <span className='mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary dark:bg-primary/25 dark:text-[#a9bcff]'>
              <Check className='size-3.5' />
            </span>
            <span className='text-foreground/85'>{feature}</span>
          </li>
        ))}
      </ul>

      <div className='relative mt-8'>
        {action ?? (
          <Button
            asChild
            variant={plan.featured ? 'default' : 'outline'}
            className={cn(
              'h-11 w-full rounded-xl font-semibold',
              plan.featured
                ? 'shadow-lg shadow-primary/25'
                : 'border-white/70 bg-white/55 backdrop-blur-md hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10'
            )}
          >
            <Link href={href}>{ctaLabel}</Link>
          </Button>
        )}
      </div>
    </article>
  )
}
