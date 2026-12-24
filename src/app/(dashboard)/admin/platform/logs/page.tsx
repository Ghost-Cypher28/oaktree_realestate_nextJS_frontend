'use client'

import { useCallback, useEffect, useState } from 'react'
import { History, RefreshCw } from 'lucide-react'

import { PageHeader, Pagination } from '@/components/dashboard/ui'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import { formatRelative, initials } from '@/lib/format'
import type { ActivityLog, PageResponse } from '@/lib/types'
import { cn } from '@/lib/utils'

const PER_PAGE = 15

const PREFIX_STYLES: Record<string, string> = {
  property: 'border-primary/25 bg-primary/12 text-primary',
  page: 'border-amber-500/25 bg-amber-500/12 text-amber-700 dark:text-amber-300',
  user: 'border-sky-500/25 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  account: 'border-sky-500/25 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  settings: 'border-violet-500/25 bg-violet-500/12 text-violet-700 dark:text-violet-300',
  media: 'border-pink-500/25 bg-pink-500/12 text-pink-700 dark:text-pink-300',
  backup: 'border-emerald-500/25 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  cache: 'border-orange-500/25 bg-orange-500/12 text-orange-700 dark:text-orange-300'
}

function actionLabel(action: string): string {
  return action
    .split('.')
    .map((part) => part.replace(/_/g, ' '))
    .join(' · ')
}

export default function AdminPlatformLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (targetPage: number) => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiFetch<PageResponse<ActivityLog>>(
        `/api/admin/platform/logs?page=${targetPage}&perPage=${PER_PAGE}`,
        { cache: 'no-store' }
      )
      setLogs(result?.data ?? [])
      setPage(result?.page ?? targetPage)
      setLastPage(result?.lastPage ?? 1)
      setTotal(result?.total ?? 0)
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load(page)
  }, [load, page])

  return (
    <div className='space-y-6'>
      <PageHeader
        eyebrow='Platform Administration'
        title='Activities logs'
        description='An audit trail of moderation decisions, account changes, settings updates and platform actions.'
        actions={
          <Button
            variant='outline'
            onClick={() => load(page)}
            disabled={loading}
            className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
          >
            <RefreshCw className={cn('size-4', loading && 'animate-spin')} />
            Refresh
          </Button>
        }
      />

      {error ? (
        <div className='glass flex flex-col items-start gap-3 rounded-2xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={() => load(page)}>
            Try again
          </Button>
        </div>
      ) : null}

      <section className='glass overflow-hidden rounded-3xl'>
        <header className='flex items-center justify-between gap-3 border-b border-white/50 px-5 py-4 sm:px-6 dark:border-white/10'>
          <div>
            <h2 className='font-heading text-lg font-semibold'>Activity timeline</h2>
            <p className='mt-0.5 text-sm text-muted-foreground'>
              {total} recorded event{total === 1 ? '' : 's'} · newest first
            </p>
          </div>
          <span className='hidden items-center gap-1.5 rounded-full border border-white/60 bg-white/55 px-3 py-1.5 text-xs font-semibold text-muted-foreground sm:inline-flex dark:border-white/10 dark:bg-white/5'>
            <History className='size-3.5 text-primary' />
            Live audit
          </span>
        </header>

        {loading && logs.length === 0 ? (
          <div className='space-y-3 p-4'>
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className='h-14 w-full rounded-xl' />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <EmptyState
            className='m-4 rounded-2xl'
            icon={<History className='size-7' />}
            title='No activity yet'
            description='Actions like approving a listing or updating settings will appear here.'
          />
        ) : (
          <ol className='divide-y divide-white/40 dark:divide-white/5'>
            {logs.map((log) => {
              const prefix = log.action.split('.')[0]?.toLowerCase() ?? ''
              const actor = log.actorName || 'System'
              return (
                <li key={log.id} className='flex flex-col gap-2.5 px-5 py-3.5 transition hover:bg-white/40 sm:flex-row sm:items-center sm:gap-4 sm:px-6 dark:hover:bg-white/5'>
                  <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[0.68rem] font-bold text-primary'>
                    {log.actorName ? initials(log.actorName) : <History className='size-4' />}
                  </span>
                  <div className='min-w-0 flex-1'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span
                        className={cn(
                          'inline-flex items-center rounded-md border px-2 py-0.5 text-[0.62rem] font-bold tracking-wider uppercase',
                          PREFIX_STYLES[prefix] ?? 'border-foreground/15 bg-foreground/5 text-foreground/70'
                        )}
                      >
                        {actionLabel(log.action)}
                      </span>
                      <span className='text-sm font-semibold'>{actor}</span>
                    </div>
                    <p className='mt-1 text-sm leading-relaxed text-muted-foreground'>{log.description || 'No description recorded.'}</p>
                  </div>
                  <time
                    dateTime={log.createdAt ?? undefined}
                    title={log.createdAt ? new Date(log.createdAt).toLocaleString() : undefined}
                    className='shrink-0 text-xs font-medium text-muted-foreground'
                  >
                    {log.createdAt ? formatRelative(log.createdAt) : '—'}
                  </time>
                </li>
              )
            })}
          </ol>
        )}

        <div className='border-t border-white/50 px-5 py-3 sm:px-6 dark:border-white/10'>
          <Pagination page={page} lastPage={lastPage} total={total} onChange={setPage} />
        </div>
      </section>
    </div>
  )
}
