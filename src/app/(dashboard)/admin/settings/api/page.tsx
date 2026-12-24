'use client'

import { useCallback, useEffect, useState } from 'react'
import { Check, Copy, Database, KeyRound, Loader2, PlugZap, RefreshCw, Server } from 'lucide-react'

import { SettingsHeader } from '@/components/admin/settings-header'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { PUBLIC_API_URL, TOKEN_KEY } from '@/lib/api'
import { cn } from '@/lib/utils'

const METHOD_STYLES: Record<string, string> = {
  GET: 'border-emerald-500/25 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  POST: 'border-primary/25 bg-primary/12 text-primary',
  PUT: 'border-amber-500/25 bg-amber-500/12 text-amber-700 dark:text-amber-300',
  PATCH: 'border-sky-500/25 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  DELETE: 'border-rose-500/25 bg-rose-500/12 text-rose-700 dark:text-rose-300'
}

const ENDPOINT_GROUPS: { title: string; endpoints: { method: string; path: string; description: string }[] }[] = [
  {
    title: 'Authentication',
    endpoints: [
      { method: 'POST', path: '/api/auth/register', description: 'Create a new member account and return a JWT.' },
      { method: 'POST', path: '/api/auth/login', description: 'Exchange email or username + password for a JWT.' },
      { method: 'GET', path: '/api/auth/me', description: 'Return the profile of the authenticated account.' }
    ]
  },
  {
    title: 'Public catalogue',
    endpoints: [
      { method: 'GET', path: '/api/properties', description: 'Search approved listings with filters and pagination.' },
      { method: 'GET', path: '/api/properties/{slug}', description: 'Full listing detail including gallery and author.' },
      { method: 'GET', path: '/api/categories', description: 'Property categories with listing counts.' },
      { method: 'GET', path: '/api/locations/cities', description: 'Cities with their state and listing counts.' },
      { method: 'GET', path: '/api/pages/{slug}', description: 'Published CMS page content by slug.' },
      { method: 'GET', path: '/api/blog/posts', description: 'Published news posts.' },
      { method: 'GET', path: '/api/site-settings', description: 'Public site settings (name, contact details, socials).' }
    ]
  },
  {
    title: 'Media',
    endpoints: [
      { method: 'GET', path: '/api/media/files', description: 'List uploaded media files (authenticated, filterable).' },
      { method: 'POST', path: '/api/media/upload', description: 'Upload one or more files for listings (multipart “files”).' }
    ]
  },
  {
    title: 'Administration',
    endpoints: [
      { method: 'GET', path: '/api/admin/stats', description: 'Dashboard counters and the pending moderation queue.' },
      { method: 'GET', path: '/api/admin/properties', description: 'All listings with moderation, keyword and sort filters.' },
      { method: 'PATCH', path: '/api/admin/properties/{id}/moderation', description: 'Approve, reject or reopen a listing.' },
      { method: 'GET', path: '/api/admin/accounts', description: 'List all user and agent accounts.' },
      { method: 'PUT', path: '/api/admin/accounts/{id}', description: 'Update roles, credits, featured flag and status.' },
      { method: 'GET', path: '/api/admin/settings', description: 'Raw key/value settings map.' },
      { method: 'PUT', path: '/api/admin/settings', description: 'Persist a partial map of settings keys.' },
      { method: 'GET', path: '/api/admin/pages', description: 'List all CMS pages, including drafts.' },
      { method: 'PATCH', path: '/api/admin/pages/{id}/publish', description: 'Publish or unpublish a page.' },
      { method: 'GET', path: '/api/admin/media', description: 'Media library: folders, files and totals.' },
      { method: 'POST', path: '/api/admin/media/upload', description: 'Upload files into a library folder (multipart).' },
      { method: 'PUT', path: '/api/admin/media/files/{id}', description: 'Replace a file while keeping its public URL.' },
      { method: 'GET', path: '/api/admin/platform/system', description: 'Runtime, database and storage information.' },
      { method: 'GET', path: '/api/admin/platform/cache', description: 'Cache statistics per named cache.' },
      { method: 'POST', path: '/api/admin/platform/cache/clear', description: 'Evict every application cache.' },
      { method: 'GET', path: '/api/admin/platform/logs', description: 'Paginated activity log.' },
      { method: 'GET', path: '/api/admin/platform/backups', description: 'List JSON data backups.' },
      { method: 'POST', path: '/api/admin/platform/backups', description: 'Create a new JSON data backup.' }
    ]
  }
]

type HealthState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'online'; latency: number; body: string }
  | { status: 'offline'; message: string }

export default function AdminSettingsApiPage() {
  const { toast } = useToast()
  const [health, setHealth] = useState<HealthState>({ status: 'idle' })
  const [copied, setCopied] = useState<string | null>(null)

  const copy = useCallback(
    async (value: string, label = 'Copied to clipboard.') => {
      try {
        await navigator.clipboard.writeText(value)
        setCopied(value)
        toast(label)
        window.setTimeout(() => setCopied((current) => (current === value ? null : current)), 1600)
      } catch {
        toast('Could not copy to clipboard.', 'error')
      }
    },
    [toast]
  )

  const testConnection = useCallback(async () => {
    setHealth({ status: 'checking' })
    const started = performance.now()
    try {
      const response = await fetch(`${PUBLIC_API_URL}/api/health`, { cache: 'no-store' })
      const latency = Math.round(performance.now() - started)
      const text = await response.text()
      if (!response.ok) {
        setHealth({ status: 'offline', message: `HTTP ${response.status} ${response.statusText}` })
        return
      }
      setHealth({ status: 'online', latency, body: text })
    } catch {
      setHealth({ status: 'offline', message: 'Could not reach the API server.' })
    }
  }, [])

  useEffect(() => {
    testConnection()
  }, [testConnection])

  return (
    <div className='space-y-6'>
      <SettingsHeader
        title='API settings'
        description='Connection details, authentication scheme and endpoint reference for the Spring Boot backend.'
      />

      <div className='grid gap-5 lg:grid-cols-3'>
        <section className='glass rounded-3xl p-5 sm:p-6'>
          <div className='flex items-center gap-3'>
            <span className='flex size-10 items-center justify-center rounded-xl bg-primary/12 text-primary'>
              <Server className='size-5' />
            </span>
            <div>
              <h2 className='font-heading font-semibold'>Base URL</h2>
              <p className='text-xs text-muted-foreground'>NEXT_PUBLIC_API_URL</p>
            </div>
          </div>
          <div className='mt-4 flex items-center gap-2 rounded-xl border border-white/60 bg-white/50 py-2 pr-1.5 pl-3 dark:border-white/10 dark:bg-white/5'>
            <code className='min-w-0 flex-1 truncate font-mono text-sm font-semibold'>{PUBLIC_API_URL}</code>
            <button
              type='button'
              onClick={() => copy(PUBLIC_API_URL, 'Base URL copied.')}
              aria-label='Copy base URL'
              className='flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground'
            >
              {copied === PUBLIC_API_URL ? <Check className='size-4 text-primary' /> : <Copy className='size-4' />}
            </button>
          </div>
          <div className='mt-4 flex items-center justify-between gap-2'>
            <div className='text-sm'>
              {health.status === 'idle' || health.status === 'checking' ? (
                <span className='inline-flex items-center gap-1.5 text-muted-foreground'>
                  <Loader2 className='size-3.5 animate-spin' />
                  Checking connection…
                </span>
              ) : health.status === 'online' ? (
                <span className='inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300'>
                  <span className='size-2 rounded-full bg-emerald-500' />
                  Online · {health.latency} ms
                </span>
              ) : (
                <span className='inline-flex items-center gap-1.5 font-semibold text-rose-700 dark:text-rose-300'>
                  <span className='size-2 rounded-full bg-rose-500' />
                  Offline
                </span>
              )}
            </div>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={testConnection}
              disabled={health.status === 'checking'}
              className='rounded-xl'
            >
              <RefreshCw className={cn('size-3.5', health.status === 'checking' && 'animate-spin')} />
              Test
            </Button>
          </div>
          {health.status === 'offline' ? <p className='mt-2 text-xs text-rose-700 dark:text-rose-300'>{health.message}</p> : null}
        </section>

        <section className='glass rounded-3xl p-5 sm:p-6'>
          <div className='flex items-center gap-3'>
            <span className='flex size-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300'>
              <KeyRound className='size-5' />
            </span>
            <div>
              <h2 className='font-heading font-semibold'>Authentication</h2>
              <p className='text-xs text-muted-foreground'>JSON Web Tokens</p>
            </div>
          </div>
          <dl className='mt-4 space-y-2.5 text-sm'>
            <div className='flex items-center justify-between gap-3'>
              <dt className='text-muted-foreground'>Scheme</dt>
              <dd className='font-semibold'>Bearer</dd>
            </div>
            <div className='flex items-center justify-between gap-3'>
              <dt className='text-muted-foreground'>Header</dt>
              <dd className='font-mono text-xs font-semibold'>Authorization</dd>
            </div>
            <div className='flex items-center justify-between gap-3'>
              <dt className='text-muted-foreground'>Client storage</dt>
              <dd className='font-mono text-xs font-semibold'>localStorage · {TOKEN_KEY}</dd>
            </div>
            <div className='flex items-center justify-between gap-3'>
              <dt className='text-muted-foreground'>Admin routes</dt>
              <dd className='rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[0.65rem] font-bold text-primary uppercase'>
                ADMIN role
              </dd>
            </div>
          </dl>
        </section>

        <section className='glass rounded-3xl p-5 sm:p-6'>
          <div className='flex items-center gap-3'>
            <span className='flex size-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-300'>
              <Database className='size-5' />
            </span>
            <div>
              <h2 className='font-heading font-semibold'>Conventions</h2>
              <p className='text-xs text-muted-foreground'>Request & response format</p>
            </div>
          </div>
          <ul className='mt-4 space-y-2.5 text-sm text-muted-foreground'>
            <li className='flex gap-2'>
              <PlugZap className='mt-0.5 size-3.5 shrink-0 text-primary' />
              JSON bodies with <code className='font-mono text-xs font-semibold text-foreground'>camelCase</code> fields.
            </li>
            <li className='flex gap-2'>
              <PlugZap className='mt-0.5 size-3.5 shrink-0 text-primary' />
              Lists return{' '}
              <code className='font-mono text-xs font-semibold text-foreground'>{'{ data, page, perPage, total, lastPage, hasMore }'}</code>.
            </li>
            <li className='flex gap-2'>
              <PlugZap className='mt-0.5 size-3.5 shrink-0 text-primary' />
              Uploads accept <code className='font-mono text-xs font-semibold text-foreground'>multipart/form-data</code>; files are served from{' '}
              <code className='font-mono text-xs font-semibold text-foreground'>/uploads/**</code>.
            </li>
            <li className='flex gap-2'>
              <PlugZap className='mt-0.5 size-3.5 shrink-0 text-primary' />
              Errors return <code className='font-mono text-xs font-semibold text-foreground'>{'{ status, message, errors? }'}</code>.
            </li>
          </ul>
        </section>
      </div>

      <section className='glass overflow-hidden rounded-3xl'>
        <header className='border-b border-white/50 px-5 py-4 sm:px-6 dark:border-white/10'>
          <h2 className='font-heading text-lg font-semibold'>Endpoint reference</h2>
          <p className='mt-0.5 text-sm text-muted-foreground'>
            Every route exposed by the backend. Paths are relative to the base URL above.
          </p>
        </header>
        <div className='divide-y divide-white/50 dark:divide-white/10'>
          {ENDPOINT_GROUPS.map((group) => (
            <div key={group.title} className='px-5 py-4 sm:px-6'>
              <h3 className='mb-2 text-[0.68rem] font-bold tracking-[0.16em] text-muted-foreground uppercase'>{group.title}</h3>
              <ul className='space-y-1'>
                {group.endpoints.map((endpoint) => (
                  <li
                    key={`${endpoint.method} ${endpoint.path}`}
                    className='group flex items-start gap-3 rounded-xl px-2 py-2 transition hover:bg-white/50 sm:items-center dark:hover:bg-white/5'
                  >
                    <span
                      className={cn(
                        'mt-0.5 inline-flex w-16 shrink-0 justify-center rounded-md border px-2 py-0.5 text-[0.62rem] font-extrabold tracking-wider sm:mt-0',
                        METHOD_STYLES[endpoint.method] ?? METHOD_STYLES.GET
                      )}
                    >
                      {endpoint.method}
                    </span>
                    <code className='shrink-0 font-mono text-xs font-semibold sm:text-sm'>{endpoint.path}</code>
                    <span className='hidden min-w-0 flex-1 truncate text-xs text-muted-foreground sm:block'>{endpoint.description}</span>
                    <button
                      type='button'
                      onClick={() => copy(`${PUBLIC_API_URL}${endpoint.path}`, 'Endpoint URL copied.')}
                      aria-label={`Copy ${endpoint.method} ${endpoint.path}`}
                      className='ml-auto flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground opacity-60 transition hover:bg-foreground/5 hover:text-foreground group-hover:opacity-100'
                    >
                      {copied === `${PUBLIC_API_URL}${endpoint.path}` ? (
                        <Check className='size-3.5 text-primary' />
                      ) : (
                        <Copy className='size-3.5' />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
