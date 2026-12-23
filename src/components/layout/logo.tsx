import Link from 'next/link'

import { cn } from '@/lib/utils'

export function Logo({
  light = false,
  compact = false,
  className
}: {
  light?: boolean
  compact?: boolean
  className?: string
}) {
  return (
    <Link href='/' aria-label='OakTree Estates home' className={cn('group flex items-center gap-2.5', className)}>
      <span className='relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#3b63da] via-primary to-[#1f3a9c] text-white shadow-lg shadow-primary/30 transition-transform duration-300 group-hover:scale-105'>
        <span className='absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45),transparent_55%)]' />
        <svg viewBox='0 0 24 24' className='relative size-6' fill='none' aria-hidden='true'>
          <path
            d='M12 3.2 3.4 10.3a.9.9 0 0 0 .57 1.6H5.6v7.2c0 .5.4.9.9.9h3.1v-4.6c0-.6.5-1.1 1.1-1.1h2.6c.6 0 1.1.5 1.1 1.1V20h3.1c.5 0 .9-.4.9-.9v-7.2h1.63a.9.9 0 0 0 .57-1.6z'
            fill='currentColor'
          />
          <path d='M17.9 5.2c1.1.2 2 .9 2.5 2-1 .3-2.1-.2-2.7-1.1-.2-.3-.3-.6.2-.9Z' fill='#a7f3d0' />
        </svg>
      </span>
      {compact ? null : (
        <span className='flex flex-col leading-none'>
          <span
            className={cn(
              'font-heading text-[1.2rem] font-bold tracking-tight',
              light ? 'text-white' : 'text-foreground'
            )}
          >
            Oak<span className='text-primary dark:text-[#8aa8ff]'>Tree</span>
          </span>
          <span
            className={cn(
              'mt-0.5 text-[0.62rem] font-semibold tracking-[0.32em] uppercase',
              light ? 'text-slate-400' : 'text-muted-foreground'
            )}
          >
            Estates
          </span>
        </span>
      )}
    </Link>
  )
}
