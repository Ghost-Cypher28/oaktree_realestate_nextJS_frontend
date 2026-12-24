'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Check, Minus, ShieldCheck, Sparkles, UserCog, Users } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/ui'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import type { Account } from '@/lib/types'
import { cn } from '@/lib/utils'

const ROLE_CARDS = [
  {
    role: 'ADMIN',
    title: 'Administrator',
    icon: ShieldCheck,
    tone: 'bg-primary/12 text-primary',
    accent: 'from-primary/15',
    description: 'Full access to the platform. Moderates listings, manages pages, settings, users and platform tools.'
  },
  {
    role: 'AGENT',
    title: 'Agent',
    icon: UserCog,
    tone: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    accent: 'from-sky-500/12',
    description: 'OakTree in-house real-estate specialist who manages listings and handles client inquiries.'
  },
  {
    role: 'USER',
    title: 'Member',
    icon: Users,
    tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    accent: 'from-amber-500/12',
    description: 'OakTree client who saves homes, manages their account and contacts the in-house team.'
  }
] as const

const PERMISSIONS: { feature: string; description: string; roles: Record<string, boolean> }[] = [
  {
    feature: 'Browse listings & pages',
    description: 'Search, filter and view approved properties, news and published CMS pages.',
    roles: { ADMIN: true, AGENT: true, USER: true }
  },
  {
    feature: 'Post & manage own listings',
    description: 'Create, edit and delete property listings managed by OakTree’s in-house team.',
    roles: { ADMIN: true, AGENT: true, USER: false }
  },
  {
    feature: 'Buy listing packages',
    description: 'Internal listing teams can add credits to their account from the available packages.',
    roles: { ADMIN: true, AGENT: true, USER: false }
  },
  {
    feature: 'Upload listing images',
    description: 'Upload files through the authenticated media API and attach them to a listing.',
    roles: { ADMIN: true, AGENT: true, USER: false }
  },
  {
    feature: 'Moderate all listings',
    description: 'Approve, reject, feature or remove any listing in the moderation queue.',
    roles: { ADMIN: true, AGENT: false, USER: false }
  },
  {
    feature: 'Manage CMS pages',
    description: 'Create, edit, publish and delete public pages.',
    roles: { ADMIN: true, AGENT: false, USER: false }
  },
  {
    feature: 'Manage media library',
    description: 'Organise folders, upload, replace and delete files in the shared media library.',
    roles: { ADMIN: true, AGENT: false, USER: false }
  },
  {
    feature: 'Manage site settings',
    description: 'Update general, email, language, permalink, social login and API settings.',
    roles: { ADMIN: true, AGENT: false, USER: false }
  },
  {
    feature: 'Manage users & roles',
    description: 'Assign roles, adjust credits, and enable or disable accounts.',
    roles: { ADMIN: true, AGENT: false, USER: false }
  },
  {
    feature: 'Platform tools',
    description: 'Inspect system information, clear caches, review activity logs and manage backups.',
    roles: { ADMIN: true, AGENT: false, USER: false }
  }
]

export default function AdminPlatformRolesPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiFetch<Account[]>('/api/admin/accounts', { cache: 'no-store' })
      setAccounts(result ?? [])
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const counts = useMemo(() => {
    const map: Record<string, number> = { ADMIN: 0, AGENT: 0, USER: 0 }
    for (const account of accounts) {
      for (const role of account.roles ?? []) {
        if (role in map) map[role] += 1
      }
    }
    return map
  }, [accounts])

  return (
    <div className='space-y-6'>
      <PageHeader
        eyebrow='Platform Administration'
        title='Roles and permissions'
        description='Roles determine what each account can see and do. An account can hold more than one role.'
        actions={
          <Button asChild className='h-10 rounded-xl'>
            <Link href='/admin/users'>
              <Users className='size-4' />
              Manage users
            </Link>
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

      <section className='grid gap-4 lg:grid-cols-3'>
        {ROLE_CARDS.map((card) => {
          const Icon = card.icon
          return (
            <article key={card.role} className='glass relative overflow-hidden rounded-3xl p-5 sm:p-6'>
              <div className={cn('pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b to-transparent', card.accent)} />
              <div className='relative flex items-start justify-between gap-3'>
                <span className={cn('flex size-11 items-center justify-center rounded-2xl', card.tone)}>
                  <Icon className='size-5' />
                </span>
                <span className='rounded-full border border-white/60 bg-white/60 px-2.5 py-1 text-[0.65rem] font-bold tracking-wider uppercase dark:border-white/10 dark:bg-white/5'>
                  {card.role}
                </span>
              </div>
              <h2 className='font-heading relative mt-4 text-xl font-semibold'>{card.title}</h2>
              <p className='relative mt-1.5 text-sm leading-relaxed text-muted-foreground'>{card.description}</p>
              <div className='relative mt-4 flex items-baseline gap-1.5'>
                {loading ? (
                  <Skeleton className='h-7 w-16 rounded-lg' />
                ) : (
                  <span className='font-heading text-2xl font-semibold'>{counts[card.role] ?? 0}</span>
                )}
                <span className='text-xs text-muted-foreground'>account{counts[card.role] === 1 ? '' : 's'} with this role</span>
              </div>
            </article>
          )
        })}
      </section>

      <section className='glass overflow-hidden rounded-3xl'>
        <header className='flex flex-col gap-2 border-b border-white/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-white/10'>
          <div>
            <h2 className='font-heading text-lg font-semibold'>Permission matrix</h2>
            <p className='mt-0.5 text-sm text-muted-foreground'>Capabilities enforced by the API for each role.</p>
          </div>
          <span className='inline-flex items-center gap-1.5 text-xs text-muted-foreground'>
            <Sparkles className='size-3.5 text-primary' />
            Roles are assigned from Users
          </span>
        </header>
        <div className='overflow-x-auto'>
          <table className='w-full min-w-[640px] text-left text-sm'>
            <thead>
              <tr className='border-b border-white/50 bg-white/25 text-[0.68rem] tracking-wider text-muted-foreground uppercase dark:border-white/10 dark:bg-white/[0.03]'>
                <th className='px-5 py-3 font-semibold sm:px-6'>Capability</th>
                {ROLE_CARDS.map((card) => (
                  <th key={card.role} className='w-28 px-3 py-3 text-center font-semibold'>
                    {card.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((permission) => (
                <tr key={permission.feature} className='border-b border-white/40 last:border-0 hover:bg-white/40 dark:border-white/5 dark:hover:bg-white/5'>
                  <td className='px-5 py-3.5 sm:px-6'>
                    <p className='font-semibold'>{permission.feature}</p>
                    <p className='mt-0.5 text-xs text-muted-foreground'>{permission.description}</p>
                  </td>
                  {ROLE_CARDS.map((card) => {
                    const allowed = permission.roles[card.role]
                    return (
                      <td key={card.role} className='px-3 py-3.5 text-center'>
                        <span
                          aria-label={allowed ? 'Allowed' : 'Not allowed'}
                          className={cn(
                            'inline-flex size-7 items-center justify-center rounded-lg',
                            allowed ? 'bg-primary/12 text-primary' : 'bg-foreground/5 text-muted-foreground/60'
                          )}
                        >
                          {allowed ? <Check className='size-4' strokeWidth={2.5} /> : <Minus className='size-4' />}
                        </span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className='border-t border-white/50 px-5 py-3 text-xs text-muted-foreground sm:px-6 dark:border-white/10'>
          New registrations receive the Member role. The last remaining administrator cannot be demoted or disabled.
        </div>
      </section>
    </div>
  )
}
