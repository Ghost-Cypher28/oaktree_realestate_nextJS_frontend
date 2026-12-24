import Image from 'next/image'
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
    <Link href='/' aria-label='OakTree Real Estate home' className={cn('group flex items-center gap-2.5', className)}>
      <span className='relative flex size-10 shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105'>
        <Image
          src='/images/brand/logo-mark.png'
          alt='OakTree Real Estate'
          width={44}
          height={44}
          priority
          className='size-10 object-contain drop-shadow-sm'
        />
      </span>
      {compact ? null : (
        <span className='flex flex-col leading-none'>
          <span
            className={cn(
              'font-heading text-[1.2rem] font-bold tracking-tight',
              light ? 'text-white' : 'text-foreground'
            )}
          >
            Oak<span className={light ? 'text-[#5fe6a1]' : 'text-[#00A759] dark:text-[#2fd58a]'}>Tree</span>
          </span>
          <span
            className={cn(
              'mt-0.5 text-[0.62rem] font-semibold tracking-[0.32em] uppercase',
              light ? 'text-slate-400' : 'text-muted-foreground'
            )}
          >
            Real Estate
          </span>
        </span>
      )}
    </Link>
  )
}
