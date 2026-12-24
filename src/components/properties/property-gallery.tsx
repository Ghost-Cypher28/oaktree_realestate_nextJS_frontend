'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react'

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { mediaUrl } from '@/lib/api'
import { cn } from '@/lib/utils'

const FALLBACK = '/images/hero/hero-01.jpg'

export function PropertyGallery({ images, name }: { images: string[]; name: string }) {
  const photos = (images && images.length > 0 ? images : [FALLBACK]).map((image) => mediaUrl(image) ?? image)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const move = useCallback(
    (direction: number) => {
      setActive((current) => (current + direction + photos.length) % photos.length)
    },
    [photos.length]
  )

  useEffect(() => {
    if (!open) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') move(1)
      if (event.key === 'ArrowLeft') move(-1)
    }

    window.addEventListener('keydown', onKey)

    return () => window.removeEventListener('keydown', onKey)
  }, [open, move])

  const thumbs = photos.slice(1, 5)
  const extraCount = Math.max(0, photos.length - 5)

  return (
    <>
      <div className={cn('grid gap-3', photos.length > 1 && 'lg:grid-cols-[1.65fr_1fr]')}>
        <button
          type='button'
          onClick={() => {
            setActive(0)
            setOpen(true)
          }}
          className='group relative block aspect-[16/10] w-full overflow-hidden rounded-[1.6rem] bg-muted shadow-lg'
          aria-label='Open photo gallery'
        >
          <Image
            src={photos[0]}
            alt={`${name} — photo 1`}
            fill
            priority
            sizes='(max-width: 1024px) 100vw, 60vw'
            className='object-cover transition duration-700 group-hover:scale-[1.03]'
          />
          <span className='absolute inset-0 bg-gradient-to-t from-[#04180f]/50 via-transparent to-transparent' />
          <span className='glass-dark absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-white'>
            <Images className='size-4' />
            {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
          </span>
        </button>

        {thumbs.length > 0 ? (
          <div className='grid grid-cols-2 gap-3'>
            {thumbs.map((photo, index) => {
              const isLast = index === thumbs.length - 1
              const showExtra = isLast && extraCount > 0

              return (
                <button
                  key={`${photo}-${index}`}
                  type='button'
                  onClick={() => {
                    setActive(index + 1)
                    setOpen(true)
                  }}
                  className={cn(
                    'group relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted shadow-md',
                    thumbs.length === 1 && 'col-span-2 aspect-[16/10] lg:aspect-auto lg:h-full'
                  )}
                  aria-label={`Open photo ${index + 2}`}
                >
                  <Image
                    src={photo}
                    alt={`${name} — photo ${index + 2}`}
                    fill
                    sizes='(max-width: 1024px) 50vw, 20vw'
                    className='object-cover transition duration-700 group-hover:scale-[1.06]'
                  />
                  {showExtra ? (
                    <span className='absolute inset-0 flex items-center justify-center bg-[#04180f]/55 text-lg font-bold text-white backdrop-blur-[2px]'>
                      +{extraCount}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        ) : null}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='max-w-5xl gap-3 p-3 sm:p-4' showCloseButton={false}>
          <DialogTitle className='sr-only'>{name} gallery</DialogTitle>
          <DialogDescription className='sr-only'>Browse all photos of {name}</DialogDescription>

          <div className='relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-black/40'>
            <Image
              src={photos[active] ?? photos[0]}
              alt={`${name} — photo ${active + 1}`}
              fill
              sizes='90vw'
              className='object-contain'
            />
            {photos.length > 1 ? (
              <>
                <button
                  type='button'
                  onClick={() => move(-1)}
                  aria-label='Previous photo'
                  className='glass-dark absolute top-1/2 left-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-white transition hover:bg-white/20'
                >
                  <ChevronLeft className='size-5' />
                </button>
                <button
                  type='button'
                  onClick={() => move(1)}
                  aria-label='Next photo'
                  className='glass-dark absolute top-1/2 right-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-white transition hover:bg-white/20'
                >
                  <ChevronRight className='size-5' />
                </button>
              </>
            ) : null}
            <button
              type='button'
              onClick={() => setOpen(false)}
              aria-label='Close gallery'
              className='glass-dark absolute top-3 right-3 flex size-10 items-center justify-center rounded-full text-white transition hover:bg-white/20'
            >
              <X className='size-5' />
            </button>
            <span className='glass-dark absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white'>
              {active + 1} / {photos.length}
            </span>
          </div>

          {photos.length > 1 ? (
            <div className='no-scrollbar flex gap-2 overflow-x-auto pb-1'>
              {photos.map((photo, index) => (
                <button
                  key={`${photo}-thumb-${index}`}
                  type='button'
                  onClick={() => setActive(index)}
                  className={cn(
                    'relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition',
                    index === active ? 'border-primary' : 'border-transparent opacity-60 hover:opacity-100'
                  )}
                  aria-label={`View photo ${index + 1}`}
                >
                  <Image src={photo} alt='' fill sizes='96px' className='object-cover' />
                </button>
              ))}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}
