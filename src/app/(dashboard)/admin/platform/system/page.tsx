'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Clock,
  Cpu,
  Database,
  FolderOpen,
  Globe,
  HardDrive,
  KeyRound,
  Layers,
  RefreshCw,
  Server,
  Users
} from 'lucide-react'

import { PageHeader, formatBytes, formatUptime } from '@/components/dashboard/ui'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import type { SystemInfo } from '@/lib/types'
import { cn } from '@/lib/utils'

function InfoRow({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className='flex items-center justify-between gap-4 rounded-xl px-3 py-2.5 transition hover:bg-white/50 dark:hover:bg-white/5'>
      <dt className='text-sm text-muted-foreground'>{label}</dt>
      <dd className={cn('min-w-0 truncate text-sm font-semibold', mono && 'font-mono text-xs')}>{value}</dd>
    </div>
  )
}

export default function AdminPlatformSystemPage() {
  const [info, setInfo] = useState<SystemInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true)
    else setLoading(true)
    setError(null)
    try {
      const result = await apiFetch<SystemInfo>('/api/admin/platform/system', { cache: 'no-store' })
      setInfo(result)
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const memoryPercent =
    info && info.memoryMaxMb > 0 ? Math.min(100, Math.round((info.memoryUsedMb / info.memoryMaxMb) * 100)) : 0

  return (
    <div className='space-y-6'>
      <PageHeader
        eyebrow='Platform Administration'
        title='System information'
        description='Runtime environment, database and storage health of the OakTree platform.'
        actions={
          <Button variant='outline' onClick={() => load(true)} disabled={refreshing} className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'>
            <RefreshCw className={cn('size-4', refreshing && 'animate-spin')} />
            Refresh
          </Button>
        }
      />

      {error ? (
        <div className='glass flex flex-col items-start gap-3 rounded-2xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={() => load()}>
            Try again
          </Button>
        </div>
      ) : null}

      {loading && !info ? (
        <div className='space-y-5'>
          <Skeleton className='h-28 w-full rounded-3xl' />
          <div className='grid gap-5 lg:grid-cols-2'>
            <Skeleton className='h-72 rounded-3xl' />
            <Skeleton className='h-72 rounded-3xl' />
            <Skeleton className='h-72 rounded-3xl' />
            <Skeleton className='h-72 rounded-3xl' />
          </div>
        </div>
      ) : info ? (
        <>
          <section className='glass relative overflow-hidden rounded-3xl p-5 sm:p-6'>
            <div className='pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-primary/12 to-transparent' />
            <div className='relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
              <div className='flex items-center gap-4'>
                <span className='flex size-13 items-center justify-center rounded-2xl bg-primary/12 text-primary'>
                  <Server className='size-6' />
                </span>
                <div>
                  <p className='text-[0.68rem] font-bold tracking-[0.16em] text-muted-foreground uppercase'>Application</p>
                  <h2 className='font-heading text-2xl font-semibold'>{info.appName}</h2>
                  <p className='mt-0.5 text-sm text-muted-foreground'>Version {info.appVersion}</p>
                </div>
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                <span className='inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/12 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300'>
                  <span className='size-1.5 animate-pulse rounded-full bg-emerald-500' />
                  Running
                </span>
                <span className='inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/55 px-3 py-1.5 text-xs font-semibold text-muted-foreground dark:border-white/10 dark:bg-white/5'>
                  <Clock className='size-3.5' />
                  Up {formatUptime(info.uptimeSeconds)}
                </span>
              </div>
            </div>
          </section>

          <div className='grid gap-5 lg:grid-cols-2'>
            <section className='glass rounded-3xl p-5 sm:p-6'>
              <header className='mb-3 flex items-center gap-3'>
                <span className='flex size-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300'>
                  <Cpu className='size-5' />
                </span>
                <div>
                  <h2 className='font-heading font-semibold'>Runtime</h2>
                  <p className='text-xs text-muted-foreground'>Server & JVM</p>
                </div>
              </header>
              <dl className='space-y-0.5'>
                <InfoRow label='Java version' value={info.javaVersion} />
                <InfoRow label='Operating system' value={`${info.osName} ${info.osVersion}`} />
                <InfoRow label='Architecture' value={info.osArch} />
                <InfoRow label='CPU processors' value={`${info.processors} cores`} />
                <InfoRow label='Server time' value={new Date(info.serverTime).toLocaleString()} />
                <InfoRow label='Uptime' value={formatUptime(info.uptimeSeconds)} />
              </dl>

              <div className='mt-4 rounded-2xl border border-white/60 bg-white/40 p-4 dark:border-white/10 dark:bg-white/5'>
                <div className='flex items-baseline justify-between gap-2'>
                  <p className='text-sm font-semibold'>Heap memory</p>
                  <p className='text-xs text-muted-foreground'>
                    {info.memoryUsedMb} MB of {info.memoryMaxMb} MB
                  </p>
                </div>
                <div className='mt-2.5 h-2.5 overflow-hidden rounded-full bg-foreground/8'>
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      memoryPercent >= 85 ? 'bg-rose-500' : memoryPercent >= 65 ? 'bg-amber-500' : 'bg-primary'
                    )}
                    style={{ width: `${Math.max(2, memoryPercent)}%` }}
                  />
                </div>
                <p className='mt-1.5 text-right text-[0.68rem] font-semibold text-muted-foreground'>{memoryPercent}% used</p>
              </div>
            </section>

            <section className='glass rounded-3xl p-5 sm:p-6'>
              <header className='mb-3 flex items-center gap-3'>
                <span className='flex size-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-300'>
                  <Database className='size-5' />
                </span>
                <div>
                  <h2 className='font-heading font-semibold'>Database</h2>
                  <p className='text-xs text-muted-foreground'>Persistent storage</p>
                </div>
              </header>
              <dl className='space-y-0.5'>
                <InfoRow label='Engine' value={info.dbProduct} />
                <InfoRow label='Version' value={info.dbVersion} />
              </dl>
              <div className='mt-4 grid grid-cols-3 gap-3'>
                {[
                  { label: 'Properties', value: info.propertiesCount, icon: Layers },
                  { label: 'Accounts', value: info.accountsCount, icon: Users },
                  { label: 'Pages', value: info.pagesCount, icon: FolderOpen }
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.label} className='rounded-2xl border border-white/60 bg-white/40 p-3 text-center dark:border-white/10 dark:bg-white/5'>
                      <Icon className='mx-auto size-4 text-primary' />
                      <p className='font-heading mt-1.5 text-xl font-semibold'>{item.value}</p>
                      <p className='text-[0.65rem] font-semibold tracking-wider text-muted-foreground uppercase'>{item.label}</p>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className='glass rounded-3xl p-5 sm:p-6'>
              <header className='mb-3 flex items-center gap-3'>
                <span className='flex size-10 items-center justify-center rounded-xl bg-primary/12 text-primary'>
                  <HardDrive className='size-5' />
                </span>
                <div>
                  <h2 className='font-heading font-semibold'>Media storage</h2>
                  <p className='text-xs text-muted-foreground'>Uploaded files on disk</p>
                </div>
              </header>
              <dl className='space-y-0.5'>
                <InfoRow label='Files stored' value={info.mediaFilesCount} />
                <InfoRow label='Folders' value={info.mediaFoldersCount} />
                <InfoRow label='Total size' value={formatBytes(info.mediaStorageMb * 1024 * 1024)} />
              </dl>
              <p className='mt-3 rounded-xl border border-white/60 bg-white/40 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground dark:border-white/10 dark:bg-white/5'>
                Files are stored under <code className='font-mono font-semibold text-foreground'>backend/uploads/&lt;folder&gt;/</code> and served
                publicly from <code className='font-mono font-semibold text-foreground'>/uploads/**</code>.
              </p>
            </section>

            <section className='glass rounded-3xl p-5 sm:p-6'>
              <header className='mb-3 flex items-center gap-3'>
                <span className='flex size-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-700 dark:text-violet-300'>
                  <Globe className='size-5' />
                </span>
                <div>
                  <h2 className='font-heading font-semibold'>Configuration</h2>
                  <p className='text-xs text-muted-foreground'>Network & security</p>
                </div>
              </header>
              <dl className='space-y-0.5'>
                <InfoRow label='API base URL' value={info.apiBaseUrl} mono />
                <InfoRow label='Allowed CORS origins' value={info.corsOrigins} mono />
                <InfoRow label='JWT lifetime' value={`${info.jwtExpiryHours} hours`} />
              </dl>
              <div className='mt-3 flex items-center gap-2 rounded-xl border border-white/60 bg-white/40 px-3 py-2.5 text-xs text-muted-foreground dark:border-white/10 dark:bg-white/5'>
                <KeyRound className='size-3.5 shrink-0 text-primary' />
                Tokens are signed with HS256 and sent as <code className='font-mono font-semibold text-foreground'>Authorization: Bearer</code>.
              </div>
            </section>
          </div>
        </>
      ) : null}
    </div>
  )
}
