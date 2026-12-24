'use client'

import { useCallback, useEffect, useState } from 'react'
import { DatabaseZap, Eraser, Loader2, RefreshCw } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/ui'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import type { CacheStats } from '@/lib/types'
import { cn } from '@/lib/utils'

export default function AdminPlatformCachePage() {
  const { toast } = useToast()
  const [stats, setStats] = useState<CacheStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [clearing, setClearing] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiFetch<CacheStats>('/api/admin/platform/cache', { cache: 'no-store' })
      setStats(result)
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function clearCache() {
    setClearing(true)
    try {
      const result = await apiFetch<CacheStats>('/api/admin/platform/cache/clear', { method: 'POST' })
      if (result) setStats(result)
      toast('Application cache cleared.')
      setConfirmOpen(false)
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setClearing(false)
    }
  }

  const caches = stats?.caches ?? []
  const hasEntries = (stats?.totalEntries ?? 0) > 0

  return (
    <div className='space-y-6'>
      <PageHeader
        eyebrow='Platform Administration'
        title='Cache management'
        description='Inspect named application caches and flush cached values when content changes unexpectedly.'
        actions={
          <>
            <Button
              variant='outline'
              onClick={load}
              disabled={loading}
              className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
            >
              <RefreshCw className={cn('size-4', loading && 'animate-spin')} />
              Refresh
            </Button>
            <Button variant='outline' onClick={() => setConfirmOpen(true)} disabled={clearing || loading || !stats} className='h-10 rounded-xl text-rose-700 dark:text-rose-300'>
              <Eraser className='size-4' />
              Clear cache
            </Button>
          </>
        }
      />

      {error ? (
        <div className='glass flex flex-col items-start gap-3 rounded-2xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={load}>
            Try again
          </Button>
        </div>
      ) : null}

      <section className='grid gap-4 sm:grid-cols-3'>
        {loading && !stats
          ? Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className='h-24 rounded-2xl' />)
          : [
              { label: 'Named caches', value: caches.length },
              { label: 'Cached entries', value: stats?.totalEntries ?? 0 },
              { label: 'Store', value: 'In-memory' }
            ].map((card) => (
              <div key={card.label} className='glass rounded-2xl p-4'>
                <p className='text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>{card.label}</p>
                <p className='font-heading mt-1 text-2xl font-semibold'>{card.value}</p>
              </div>
            ))}
      </section>

      <section className='glass overflow-hidden rounded-3xl'>
        <header className='flex items-center justify-between gap-3 border-b border-white/50 px-5 py-4 sm:px-6 dark:border-white/10'>
          <div>
            <h2 className='font-heading text-lg font-semibold'>Cache stores</h2>
            <p className='mt-0.5 text-sm text-muted-foreground'>Each store holds pre-computed values to keep pages fast.</p>
          </div>
        </header>

        {loading && !stats ? (
          <div className='space-y-3 p-4'>
            <Skeleton className='h-12 w-full rounded-xl' />
            <Skeleton className='h-12 w-full rounded-xl' />
          </div>
        ) : caches.length === 0 ? (
          <div className='px-6 py-10 text-center text-sm text-muted-foreground'>No cache stores are registered.</div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[520px] text-left text-sm'>
              <thead>
                <tr className='border-b border-white/50 bg-white/25 text-[0.68rem] tracking-wider text-muted-foreground uppercase dark:border-white/10 dark:bg-white/[0.03]'>
                  <th className='px-5 py-3 font-semibold sm:px-6'>Store</th>
                  <th className='px-3 py-3 font-semibold'>Purpose</th>
                  <th className='px-3 py-3 text-right font-semibold'>Entries</th>
                  <th className='px-5 py-3 text-right font-semibold sm:px-6'>Status</th>
                </tr>
              </thead>
              <tbody>
                {caches.map((cache) => (
                  <tr key={cache.name} className='border-b border-white/40 last:border-0 hover:bg-white/40 dark:border-white/5 dark:hover:bg-white/5'>
                    <td className='px-5 py-3.5 sm:px-6'>
                      <span className='inline-flex items-center gap-2.5 font-semibold'>
                        <span className='flex size-8 items-center justify-center rounded-lg bg-primary/12 text-primary'>
                          <DatabaseZap className='size-4' />
                        </span>
                        <code className='font-mono text-xs font-semibold sm:text-sm'>{cache.name}</code>
                      </span>
                    </td>
                    <td className='px-3 py-3.5 text-muted-foreground'>
                      {cache.name === 'settings'
                        ? 'Public site settings payload served to the Next.js frontend.'
                        : 'Application cache.'}
                    </td>
                    <td className='px-3 py-3.5 text-right'>
                      <span className='inline-flex min-w-8 justify-center rounded-full border border-foreground/10 bg-foreground/5 px-2.5 py-0.5 text-xs font-bold'>
                        {cache.entries}
                      </span>
                    </td>
                    <td className='px-5 py-3.5 text-right sm:px-6'>
                      <span className='inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/12 px-2.5 py-1 text-[0.68rem] font-bold text-emerald-700 dark:text-emerald-300'>
                        <span className='size-1.5 rounded-full bg-current' />
                        Active
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className='border-t border-white/50 px-5 py-3 text-xs text-muted-foreground sm:px-6 dark:border-white/10'>
          Saving settings from the Settings menu automatically refreshes the affected cache.
        </div>
      </section>

      <Dialog open={confirmOpen} onOpenChange={(open) => (clearing ? null : setConfirmOpen(open))}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Clear all caches?</DialogTitle>
            <DialogDescription>
              {hasEntries
                ? `This removes ${stats?.totalEntries ?? 0} cached entr${(stats?.totalEntries ?? 0) === 1 ? 'y' : 'ies'}. The next request to each part of the site rebuilds it from the database.`
                : 'The caches are already empty. You can still flush them to be sure.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setConfirmOpen(false)} disabled={clearing} className='rounded-xl'>
              Cancel
            </Button>
            <Button onClick={clearCache} disabled={clearing} className='rounded-xl'>
              {clearing ? <Loader2 className='size-4 animate-spin' /> : <Eraser className='size-4' />}
              Clear cache
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
