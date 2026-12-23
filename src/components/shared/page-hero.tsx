import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

import { cn } from '@/lib/utils'

export interface Crumb {
  label: string
  href?: string
}

export function PageHero({
  eyebrow,
  title,
  description,
  crumbs,
  children,
  className
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  crumbs?: Crumb[]
  children?: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn('relative overflow-hidden pt-10 pb-10 sm:pt-14 sm:pb-12', className)}>
      <div className='pointer-events-none absolute inset-0 -z-10'>
        <div className='absolute -top-28 right-[8%] size-80 rounded-full bg-primary/15 blur-3xl' />
        <div className='absolute top-10 left-[5%] size-56 rounded-full bg-[#4f7cf7]/10 blur-3xl' />
      </div>

      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {crumbs && crumbs.length > 0 ? (
          <nav aria-label='Breadcrumb' className='glass-subtle inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground'>
            <Link href='/' className='inline-flex items-center gap-1 transition hover:text-primary'>
              <Home className='size-3.5' />
              Home
            </Link>
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className='inline-flex items-center gap-1.5'>
                <ChevronRight className='size-3.5 text-foreground/30' />
                {crumb.href ? (
                  <Link href={crumb.href} className='transition hover:text-primary'>
                    {crumb.label}
                  </Link>
                ) : (
                  <span className='max-w-[14rem] truncate text-foreground sm:max-w-xs'>{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        {eyebrow ? (
          <span className='glass-subtle mt-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase dark:text-[#a9bcff]'>
            <span className='size-1.5 rounded-full bg-primary shadow-[0_0_10px_2px] shadow-primary/50' />
            {eyebrow}
          </span>
        ) : null}

        <h1 className='font-heading mt-4 max-w-4xl text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl'>
          {title}
        </h1>
        {description ? (
          <p className='mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg'>{description}</p>
        ) : null}

        {children ? <div className='mt-8'>{children}</div> : null}
      </div>
    </section>
  )
}
