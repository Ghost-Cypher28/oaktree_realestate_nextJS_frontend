import Link from 'next/link'
import { ArrowLeft, Compass } from 'lucide-react'

import { Button } from '@/components/ui/button'

export function NotFoundView() {
  return (
    <section className='relative overflow-hidden py-20 sm:py-28'>
      <div className='pointer-events-none absolute inset-0 -z-10'>
        <div className='absolute top-10 left-1/2 size-96 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl' />
      </div>
      <div className='mx-auto max-w-2xl px-4 text-center sm:px-6'>
        <div className='glass-strong rounded-[2rem] px-6 py-12 sm:px-12'>
          <span className='font-heading block text-7xl font-bold tracking-tight sm:text-8xl'>
            <span className='text-gradient'>404</span>
          </span>
          <h1 className='font-heading mt-4 text-2xl font-semibold sm:text-3xl'>This door does not open</h1>
          <p className='mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base'>
            The page you are looking for may have been moved, unlisted or never existed. Let&apos;s get you back to
            somewhere with a view.
          </p>
          <div className='mt-8 flex flex-wrap justify-center gap-3'>
            <Button asChild className='h-11 rounded-xl px-6 font-semibold shadow-lg shadow-primary/25'>
              <Link href='/'>
                <ArrowLeft className='size-4' />
                Back to home
              </Link>
            </Button>
            <Button
              asChild
              variant='outline'
              className='h-11 rounded-xl border-white/70 bg-white/55 px-6 font-semibold backdrop-blur-md dark:border-white/10 dark:bg-white/5'
            >
              <Link href='/properties'>
                <Compass className='size-4' />
                Browse properties
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
