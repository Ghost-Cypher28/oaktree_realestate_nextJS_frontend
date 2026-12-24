'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import {
  Loader2,
  Pencil,
  Search,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users
} from 'lucide-react'

import { PageHeader } from '@/components/dashboard/ui'
import { useToast } from '@/components/providers/toast-provider'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage, mediaUrl } from '@/lib/api'
import { formatDate, formatNumber, initials } from '@/lib/format'
import { glassField, glassSelect } from '@/lib/styles'
import type { Account } from '@/lib/types'
import { cn } from '@/lib/utils'

const ROLES = ['ADMIN', 'AGENT', 'USER'] as const

type RoleFilter = 'all' | (typeof ROLES)[number]

const ROLE_STYLES: Record<string, string> = {
  ADMIN: 'border-primary/30 bg-primary/12 text-primary',
  AGENT: 'border-sky-500/25 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  USER: 'border-foreground/15 bg-foreground/5 text-foreground/75'
}

export default function AdminUsersPage() {
  const { toast } = useToast()

  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all')

  const [editTarget, setEditTarget] = useState<Account | null>(null)
  const [roles, setRoles] = useState<Set<string>>(new Set())
  const [credits, setCredits] = useState('0')
  const [featured, setFeatured] = useState(false)
  const [enabled, setEnabled] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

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

  function openEdit(account: Account) {
    setEditTarget(account)
    setRoles(new Set(account.roles ?? []))
    setCredits(String(account.credits ?? 0))
    setFeatured(account.featured)
    setEnabled(account.enabled)
    setFormError(null)
  }

  function toggleRole(role: string) {
    setRoles((prev) => {
      const next = new Set(prev)
      if (next.has(role)) next.delete(role)
      else next.add(role)
      return next
    })
  }

  async function saveAccount(event: React.FormEvent) {
    event.preventDefault()
    if (!editTarget) return
    if (roles.size === 0) {
      setFormError('Select at least one role.')
      return
    }
    const parsedCredits = Number(credits)
    if (!Number.isFinite(parsedCredits) || parsedCredits < 0) {
      setFormError('Credits must be a number of zero or more.')
      return
    }
    setSaving(true)
    setFormError(null)
    try {
      const updated = await apiFetch<Account>(`/api/admin/accounts/${editTarget.id}`, {
        method: 'PUT',
        body: { roles: [...roles], credits: Math.floor(parsedCredits), featured, enabled }
      })
      toast(`${updated.name || updated.email} was updated.`)
      setEditTarget(null)
      await load()
    } catch (err) {
      const message = getApiErrorMessage(err)
      setFormError(message)
      toast(message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return accounts.filter((account) => {
      if (roleFilter !== 'all' && !(account.roles ?? []).includes(roleFilter)) return false
      if (!needle) return true
      return (
        account.name.toLowerCase().includes(needle) ||
        account.email.toLowerCase().includes(needle) ||
        account.username.toLowerCase().includes(needle)
      )
    })
  }, [accounts, search, roleFilter])

  const summary = useMemo(() => {
    const admins = accounts.filter((account) => (account.roles ?? []).includes('ADMIN')).length
    const agents = accounts.filter((account) => (account.roles ?? []).includes('AGENT')).length
    return { total: accounts.length, admins, agents, members: Math.max(0, accounts.length - admins - agents) }
  }, [accounts])

  const statCards = [
    { label: 'Total accounts', value: summary.total, icon: Users, tone: 'bg-primary/12 text-primary' },
    { label: 'Administrators', value: summary.admins, icon: ShieldCheck, tone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
    { label: 'Agents', value: summary.agents, icon: UserCog, tone: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
    { label: 'Members', value: summary.members, icon: Sparkles, tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' }
  ]

  return (
    <div className='space-y-6'>
      <PageHeader
        eyebrow='Platform Administration'
        title='Users'
        description='Manage roles, listing credits and account status for every registered user.'
      />

      <section className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {loading && accounts.length === 0
          ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className='h-24 rounded-2xl' />)
          : statCards.map((card) => {
              const Icon = card.icon
              return (
                <div key={card.label} className='glass flex items-center justify-between rounded-2xl p-4'>
                  <div>
                    <p className='text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>{card.label}</p>
                    <p className='font-heading mt-1 text-2xl font-semibold'>{card.value}</p>
                  </div>
                  <span className={cn('flex size-10 items-center justify-center rounded-xl', card.tone)}>
                    <Icon className='size-5' />
                  </span>
                </div>
              )
            })}
      </section>

      {error ? (
        <div className='glass flex flex-col items-start gap-3 rounded-2xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={load}>
            Try again
          </Button>
        </div>
      ) : null}

      <section className='glass overflow-hidden rounded-3xl'>
        <div className='flex flex-col gap-3 border-b border-white/50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10'>
          <div className='relative w-full sm:max-w-xs'>
            <Search className='pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground' />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder='Search name, email or username…'
              aria-label='Search users'
              className={cn(glassField, 'h-10 w-full pr-3 pl-10')}
            />
          </div>
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value as RoleFilter)}
            aria-label='Filter by role'
            className={cn(glassSelect, 'h-10 w-full sm:w-48')}
          >
            <option value='all'>All roles</option>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        {loading && accounts.length === 0 ? (
          <div className='space-y-3 p-4'>
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className='h-14 w-full rounded-xl' />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            className='m-4 rounded-2xl'
            icon={<Users className='size-7' />}
            title='No users found'
            description='Try a different search term or role filter.'
          />
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[880px] text-left text-sm'>
              <thead>
                <tr className='border-b border-white/50 bg-white/25 text-[0.68rem] tracking-wider text-muted-foreground uppercase dark:border-white/10 dark:bg-white/[0.03]'>
                  <th className='px-4 py-3 font-semibold'>User</th>
                  <th className='px-3 py-3 font-semibold'>Roles</th>
                  <th className='px-3 py-3 font-semibold'>Credits</th>
                  <th className='px-3 py-3 font-semibold'>Properties</th>
                  <th className='px-3 py-3 font-semibold'>Status</th>
                  <th className='px-3 py-3 font-semibold'>Joined</th>
                  <th className='px-4 py-3 text-right font-semibold'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((account) => {
                  const avatar = mediaUrl(account.avatarUrl)
                  return (
                    <tr key={account.id} className='border-b border-white/40 transition last:border-0 hover:bg-white/40 dark:border-white/5 dark:hover:bg-white/5'>
                      <td className='px-4 py-3.5'>
                        <div className='flex items-center gap-3'>
                          <span className='relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/12 text-xs font-bold text-primary'>
                            {avatar ? (
                              <Image src={avatar} alt={account.name} width={40} height={40} className='size-10 object-cover' />
                            ) : (
                              initials(account.name || account.email)
                            )}
                          </span>
                          <div className='min-w-0'>
                            <p className='flex items-center gap-1.5 truncate font-semibold'>
                              {account.name || account.username}
                              {account.featured ? (
                                <span className='rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[0.58rem] font-bold text-amber-700 uppercase dark:text-amber-300'>
                                  Featured
                                </span>
                              ) : null}
                            </p>
                            <p className='truncate text-xs text-muted-foreground'>
                              {account.email} · @{account.username}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className='px-3 py-3.5'>
                        <div className='flex flex-wrap gap-1'>
                          {(account.roles ?? []).map((role) => (
                            <span
                              key={role}
                              className={cn(
                                'rounded-full border px-2 py-0.5 text-[0.62rem] font-bold tracking-wider uppercase',
                                ROLE_STYLES[role] ?? ROLE_STYLES.USER
                              )}
                            >
                              {role}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className='px-3 py-3.5 font-semibold'>{formatNumber(account.credits)}</td>
                      <td className='px-3 py-3.5'>{formatNumber(account.propertiesCount ?? 0)}</td>
                      <td className='px-3 py-3.5'>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold',
                            account.enabled
                              ? 'border-emerald-500/25 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'border-rose-500/25 bg-rose-500/12 text-rose-700 dark:text-rose-300'
                          )}
                        >
                          <span className='size-1.5 rounded-full bg-current' />
                          {account.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className='px-3 py-3.5 text-xs text-muted-foreground'>{formatDate(account.createdAt)}</td>
                      <td className='px-4 py-3.5 text-right'>
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() => openEdit(account)}
                          className='rounded-lg border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
                        >
                          <Pencil className='size-3.5' />
                          Edit
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className='flex items-center justify-between border-t border-white/50 px-4 py-3 text-xs text-muted-foreground dark:border-white/10'>
          <span>
            Showing {filtered.length} of {accounts.length} account{accounts.length === 1 ? '' : 's'}
          </span>
        </div>
      </section>

      <Dialog open={Boolean(editTarget)} onOpenChange={(open) => (open ? null : setEditTarget(null))}>
        <DialogContent className='glass-strong rounded-3xl'>
          {editTarget ? (
            <form onSubmit={saveAccount} className='space-y-5'>
              <DialogHeader>
                <DialogTitle>Edit user</DialogTitle>
                <DialogDescription>
                  {editTarget.name || editTarget.username} · {editTarget.email}
                </DialogDescription>
              </DialogHeader>

              {formError ? (
                <div className='rounded-xl border border-rose-500/25 bg-rose-500/8 p-3 text-sm text-rose-700 dark:text-rose-300'>
                  {formError}
                </div>
              ) : null}

              <div className='space-y-2'>
                <Label>Roles</Label>
                <div className='grid gap-2 sm:grid-cols-3'>
                  {ROLES.map((role) => {
                    const active = roles.has(role)
                    return (
                      <button
                        key={role}
                        type='button'
                        onClick={() => toggleRole(role)}
                        aria-pressed={active}
                        className={cn(
                          'flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-semibold transition',
                          active
                            ? 'border-primary/40 bg-primary/10 text-primary'
                            : 'border-white/60 bg-white/50 text-foreground/75 hover:border-primary/30 dark:border-white/10 dark:bg-white/5'
                        )}
                      >
                        {role}
                        <span
                          className={cn(
                            'flex size-4.5 items-center justify-center rounded-md border text-[0.6rem]',
                            active ? 'border-primary bg-primary text-primary-foreground' : 'border-foreground/20'
                          )}
                        >
                          {active ? '✓' : ''}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <p className='text-xs text-muted-foreground'>At least one role is required. You cannot remove your own administrator role.</p>
              </div>

              <div className='grid gap-4 sm:grid-cols-2'>
                <div className='space-y-2'>
                  <Label htmlFor='user-credits'>Listing credits</Label>
                  <Input
                    id='user-credits'
                    type='number'
                    min={0}
                    value={credits}
                    onChange={(event) => setCredits(event.target.value)}
                    className='h-11 rounded-xl'
                  />
                </div>
                <div className='space-y-2'>
                  <Label>Status & visibility</Label>
                  <div className='flex gap-2'>
                    <button
                      type='button'
                      onClick={() => setEnabled((prev) => !prev)}
                      aria-pressed={enabled}
                      className={cn(
                        'h-11 flex-1 rounded-xl border text-sm font-semibold transition',
                        enabled
                          ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : 'border-white/60 bg-white/50 text-muted-foreground dark:border-white/10 dark:bg-white/5'
                      )}
                    >
                      {enabled ? 'Enabled' : 'Disabled'}
                    </button>
                    <button
                      type='button'
                      onClick={() => setFeatured((prev) => !prev)}
                      aria-pressed={featured}
                      className={cn(
                        'h-11 flex-1 rounded-xl border text-sm font-semibold transition',
                        featured
                          ? 'border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                          : 'border-white/60 bg-white/50 text-muted-foreground dark:border-white/10 dark:bg-white/5'
                      )}
                    >
                      {featured ? 'Featured' : 'Standard'}
                    </button>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button type='button' variant='outline' onClick={() => setEditTarget(null)} disabled={saving} className='rounded-xl'>
                  Cancel
                </Button>
                <Button type='submit' disabled={saving} className='rounded-xl'>
                  {saving ? <Loader2 className='size-4 animate-spin' /> : null}
                  Save changes
                </Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
