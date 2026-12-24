'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpCircle, CheckCircle2, CircleDot, RefreshCw, Server, ShieldCheck, Sparkles } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/ui'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import type { SystemInfo } from '@/lib/types'
import { cn } from '@/lib/utils'

const RELEASES = [
  {
    version: '1.0.0',
    date: 'December 2026',
    title: 'Dashboard redesign & platform tools',
    changes: [
      'New full-screen dashboard shell with collapsible sidebar, command search and quick-create button.',
      'OakTree green brand palette across the dashboard with glass surfaces and device-aware dark mode.',
      'Properties workspace with card & list views, moderation filters, bulk actions, saved searches and CSV export.',
      'Settings suite: general, email, languages, permalink, social login and API reference.',
      'Platform administration: roles matrix, users, system information, cache management, activity logs and backups.',
      'Media library with folders, drag-and-drop uploads, file replacement and usage in the property editor.',
      'CMS pages management with publish/unpublish control and public rendering at /pages/{slug}.'
    ]
  },
  {
    version: '0.9.0',
    date: 'November 2026',
    title: 'Spring Boot backend & Next.js storefront',
    changes: [
      'REST API covering authentication, listings, locations, blog, packages, reviews and inquiries.',
      'Public storefront with search, map-style location browsing, agent profiles and property detail pages.',
      'Member dashboard for listings, packages and account settings.'
    ]
  }
]

export default function AdminPlatformUpdaterPage() {
  const { toast } = useToast()
  const [info, setInfo] = useState<SystemInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiFetch<SystemInfo>('/api/admin/platform/system', { cache: 'no-store' })
      setInfo(result)
      setLastChecked(new Date())
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function checkForUpdates() {
    setChecking(true)
    try {
      const result = await apiFetch<SystemInfo>('/api/admin/platform/system', { cache: 'no-store' })
      setInfo(result)
      setLastChecked(new Date())
      toast(`You are running the latest version (v${result.appVersion}).`)
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className='space-y-6'>
      <PageHeader
        eyebrow='Platform Administration'
        title='System updater'
        description='Check the installed version and review what changed in recent releases.'
        actions={
          <Button onClick={checkForUpdates} disabled={checking || loading} className='h-10 rounded-xl'>
            <RefreshCw className={cn('size-4', checking && 'animate-spin')} />
            Check for updates
          </Button>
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

      <section className='glass relative overflow-hidden rounded-3xl p-5 sm:p-6'>
        <div className='pointer-events-none absolute inset-y-0 right-0 w-2/3 bg-gradient-to-l from-primary/15 to-transparent' />
        {loading && !info ? (
          <Skeleton className='h-24 w-full rounded-2xl' />
        ) : info ? (
          <div className='relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex items-center gap-4'>
              <span className='flex size-14 items-center justify-center rounded-2xl bg-primary/12 text-primary'>
                <ArrowUpCircle className='size-7' />
              </span>
              <div>
                <p className='text-[0.68rem] font-bold tracking-[0.16em] text-muted-foreground uppercase'>Installed version</p>
                <h2 className='font-heading text-3xl font-semibold tracking-tight'>v{info.appVersion}</h2>
                <p className='mt-0.5 text-sm text-muted-foreground'>
                  {info.appName} · {info.javaVersion}
                </p>
              </div>
            </div>
            <div className='flex flex-col items-start gap-2 sm:items-end'>
              <span className='inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/12 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300'>
                <CheckCircle2 className='size-3.5' />
                You are on the latest version
              </span>
              {lastChecked ? (
                <span className='text-xs text-muted-foreground'>Last checked {lastChecked.toLocaleTimeString()}</span>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>

      <div className='grid gap-5 lg:grid-cols-[1.6fr_1fr]'>
        <section className='glass overflow-hidden rounded-3xl'>
          <header className='border-b border-white/50 px-5 py-4 sm:px-6 dark:border-white/10'>
            <h2 className='font-heading text-lg font-semibold'>Release history</h2>
            <p className='mt-0.5 text-sm text-muted-foreground'>What shipped in each version of the platform.</p>
          </header>
          <ol className='divide-y divide-white/50 dark:divide-white/10'>
            {RELEASES.map((release, index) => {
              const isCurrent = index === 0
              return (
                <li key={release.version} className='px-5 py-5 sm:px-6'>
                  <div className='flex flex-wrap items-center gap-2.5'>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold',
                        isCurrent
                          ? 'border-primary/30 bg-primary/12 text-primary'
                          : 'border-foreground/15 bg-foreground/5 text-muted-foreground'
                      )}
                    >
                      {isCurrent ? <Sparkles className='size-3.5' /> : <CircleDot className='size-3.5' />}
                      v{release.version}
                    </span>
                    {isCurrent ? (
                      <span className='rounded-full bg-emerald-500/12 px-2.5 py-1 text-[0.65rem] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300'>
                        Current
                      </span>
                    ) : null}
                    <span className='text-xs font-medium text-muted-foreground'>{release.date}</span>
                  </div>
                  <h3 className='font-heading mt-2 text-lg font-semibold'>{release.title}</h3>
                  <ul className='mt-2.5 space-y-1.5'>
                    {release.changes.map((change) => (
                      <li key={change} className='flex gap-2.5 text-sm leading-relaxed text-muted-foreground'>
                        <CheckCircle2 className='mt-0.5 size-3.5 shrink-0 text-primary' />
                        <span>{change}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ol>
        </section>

        <section className='glass h-fit rounded-3xl p-5 sm:p-6'>
          <header className='mb-3 flex items-center gap-3'>
            <span className='flex size-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-300'>
              <Server className='size-5' />
            </span>
            <div>
              <h2 className='font-heading font-semibold'>Applying an update</h2>
              <p className='text-xs text-muted-foreground'>Self-hosted deployment</p>
            </div>
          </header>
          <ol className='space-y-3'>
            {[
              'Create a fresh backup so you can restore data if needed.',
              'Build the backend and replace the running JAR: mvn -DskipTests package.',
              'Build the frontend and restart it: npm run build && npm run start.',
              'Confirm the new version on this page and in System information.'
            ].map((step, index) => (
              <li key={step} className='flex gap-3 text-sm leading-relaxed text-muted-foreground'>
                <span className='flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/12 text-xs font-bold text-primary'>
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className='mt-4 flex items-center gap-2 rounded-xl border border-white/60 bg-white/40 px-3 py-2.5 text-xs text-muted-foreground dark:border-white/10 dark:bg-white/5'>
            <ShieldCheck className='size-4 shrink-0 text-primary' />
            <span>
              Back up first — see{' '}
              <Link href='/admin/platform/backups' className='font-semibold text-primary underline-offset-2 hover:underline'>
                Backups
              </Link>
              .
            </span>
          </div>
        </section>
      </div>
    </div>
  )
}
