'use client'

import { Heart, Share2 } from 'lucide-react'

import { useToast } from '@/components/providers/toast-provider'
import { useWishlist } from '@/components/providers/wishlist-provider'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function PropertyActions({ propertyId, name }: { propertyId: number; name: string }) {
  const wishlist = useWishlist()
  const { toast } = useToast()
  const saved = wishlist.has(propertyId)

  async function share() {
    const url = typeof window !== 'undefined' ? window.location.href : ''

    try {
      if (navigator.share) {
        await navigator.share({ title: name, text: `Take a look at ${name} on OakTree Estates`, url })
        return
      }

      await navigator.clipboard.writeText(url)
      toast('Listing link copied to clipboard.')
    } catch {
      /* user dismissed share sheet */
    }
  }

  return (
    <div className='flex items-center gap-2'>
      <Button
        type='button'
        variant='outline'
        onClick={() => wishlist.toggle(propertyId)}
        className={cn(
          'h-11 rounded-xl border-white/70 bg-white/55 px-4 font-semibold backdrop-blur-md transition dark:border-white/10 dark:bg-white/5',
          saved && 'border-rose-400/50 bg-rose-500/10 text-rose-600 hover:bg-rose-500/15 dark:text-rose-300'
        )}
      >
        <Heart className={cn('size-4', saved && 'fill-current')} />
        {saved ? 'Saved' : 'Save'}
      </Button>
      <Button
        type='button'
        variant='outline'
        onClick={share}
        className='h-11 rounded-xl border-white/70 bg-white/55 px-4 font-semibold backdrop-blur-md dark:border-white/10 dark:bg-white/5'
      >
        <Share2 className='size-4' />
        Share
      </Button>
    </div>
  )
}
