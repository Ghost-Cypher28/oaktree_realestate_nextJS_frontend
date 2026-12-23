import Image from 'next/image'
import { CheckCircle2 } from 'lucide-react'

import { Logo } from '@/components/layout/logo'

export function AuthShell({
  image,
  eyebrow,
  heading,
  subheading,
  highlights,
  children
}: {
  image: string
  eyebrow: string
  heading: string
  subheading: string
  highlights: string[]
  children: React.ReactNode
}) {
  return (
    <section className='relative overflow-hidden py-10 sm:py-14'>
      <div className='pointer-events-none absolute inset-0 -z-10'>
        <div className='absolute -top-24 left-[10%] size-80 rounded-full bg-primary/15 blur-3xl' />
        <div className='absolute right-[6%] bottom-0 size-64 rounded-full bg-[#4f7cf7]/10 blur-3xl' />
      </div>

      <div className='mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'>
        <div className='glass grid overflow-hidden rounded-[2rem] shadow-2xl lg:grid-cols-[1.05fr_1fr]'>
          <div className='relative hidden min-h-[640px] overflow-hidden lg:block'>
            <Image src={image} alt='' fill sizes='50vw' className='object-cover' />
            <div className='absolute inset-0 bg-gradient-to-br from-[#080f24]/92 via-[#0d1736]/80 to-[#1a2f6b]/55' />
            <div className='animate-glow absolute -top-20 -left-16 size-72 rounded-full bg-primary/40 blur-3xl' />
            <div className='relative flex h-full flex-col justify-between p-10 text-white'>
              <Logo light />
              <div>
                <span className='glass-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.68rem] font-bold tracking-[0.18em] text-[#c7d6ff] uppercase'>
                  {eyebrow}
                </span>
                <h2 className='font-heading mt-4 max-w-sm text-3xl leading-tight font-semibold'>{heading}</h2>
                <p className='mt-3 max-w-sm text-sm leading-relaxed text-slate-200/85'>{subheading}</p>
                <ul className='mt-6 space-y-2.5 text-sm text-slate-100'>
                  {highlights.map((item) => (
                    <li key={item} className='flex items-start gap-2.5'>
                      <CheckCircle2 className='mt-0.5 size-4 shrink-0 text-[#8ef0c0]' />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <p className='text-xs text-slate-400'>© 2026 OakTree Estates. A Next.js + Spring Boot template.</p>
            </div>
          </div>

          <div className='flex flex-col justify-center p-7 sm:p-10 lg:p-12'>{children}</div>
        </div>
      </div>
    </section>
  )
}
