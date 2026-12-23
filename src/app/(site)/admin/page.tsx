'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  ImageOff,
  Inbox,
  Loader2,
  Mail,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  X
} from 'lucide-react'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { EmptyState, StatusBadge } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import { formatDate, formatNumber, formatPrice, formatRelative } from '@/lib/format'
import type {
  Account,
  AdminStats,
  Consultation,
  ContactMessage,
  NewsletterSubscriber,
  PageResponse,
  PropertyCard
} from '@/lib/types'
import { cn } from '@/lib/utils'

type ModerationFilter = 'all' | 'pending' | 'approved' | 'rejected'

const FILTERS: { value: ModerationFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' }
]

export default function AdminPage() {
  const router = useRouter()
  const { user, loading: authLoading, isAdmin } = useAuth()
  const { toast } = useToast()

  const [stats, setStats] = useState<AdminStats | null>(null)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [consultations, setConsultations] = useState<Consultation[]>([])
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([])
  const [overviewLoading, setOverviewLoading] = useState(true)
  const [overviewError, setOverviewError] = useState<string | null>(null)

  const [filter, setFilter] = useState<ModerationFilter>('all')
  const [page, setPage] = useState(1)
  const [properties, setProperties] = useState<PageResponse<PropertyCard> | null>(null)
  const [listLoading, setListLoading] = useState(true)
  const [listError, setListError] = useState<string | null>(null)

  const [busyId, setBusyId] = useState<number | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<PropertyCard | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login?next=%2Fadmin')
  }, [authLoading, user, router])

  const loadOverview = useCallback(async () => {
    setOverviewError(null)

    try {
      const [statsData, accountList, messageList, consultationList, subscriberList] = await Promise.all([
        apiFetch<AdminStats>('/api/admin/stats', { cache: 'no-store' }),
        apiFetch<Account[]>('/api/admin/accounts', { cache: 'no-store' }),
        apiFetch<ContactMessage[]>('/api/admin/messages', { cache: 'no-store' }),
        apiFetch<Consultation[]>('/api/admin/consultations', { cache: 'no-store' }),
        apiFetch<NewsletterSubscriber[]>('/api/admin/subscribers', { cache: 'no-store' })
      ])
      setStats(statsData)
      setAccounts(accountList ?? [])
      setMessages(messageList ?? [])
      setConsultations(consultationList ?? [])
      setSubscribers(subscriberList ?? [])
    } catch (err) {
      setOverviewError(getApiErrorMessage(err))
    } finally {
      setOverviewLoading(false)
    }
  }, [])

  const loadProperties = useCallback(async (moderation: ModerationFilter, targetPage: number) => {
    setListLoading(true)
    setListError(null)

    try {
      const result = await apiFetch<PageResponse<PropertyCard>>(
        `/api/admin/properties?moderation=${moderation}&page=${targetPage}&perPage=8`,
        { cache: 'no-store' }
      )
      setProperties(result)
    } catch (err) {
      setListError(getApiErrorMessage(err))
    } finally {
      setListLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isAdmin) return
    loadOverview()
  }, [isAdmin, loadOverview])

  useEffect(() => {
    if (!isAdmin) return
    loadProperties(filter, page)
  }, [isAdmin, filter, page, loadProperties])

  const reloadAll = useCallback(async () => {
    await Promise.all([loadOverview(), loadProperties(filter, page)])
  }, [loadOverview, loadProperties, filter, page])

  async function handleRefresh() {
    setRefreshing(true)
    await reloadAll()
    setRefreshing(false)
  }

  async function moderate(
    property: PropertyCard,
    changes: { moderation?: 'pending' | 'approved' | 'rejected'; featured?: boolean; published?: boolean },
    successMessage: string
  ) {
    setBusyId(property.id)

    try {
      await apiFetch(`/api/admin/properties/${property.id}/moderation`, {
        method: 'PATCH',
        body: {
          moderation: changes.moderation ?? property.moderation,
          featured: changes.featured,
          published: changes.published
        }
      })
      toast(successMessage)
      await reloadAll()
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      await apiFetch(`/api/account/properties/${deleteTarget.id}`, { method: 'DELETE' })
      toast(`"${deleteTarget.name}" was deleted.`)
      setDeleteTarget(null)
      if (properties && properties.data.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        await reloadAll()
      }
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  if (authLoading) {
    return (
      <div className='mx-auto max-w-7xl space-y-5 px-4 py-10 sm:px-6 lg:px-8'>
        <Skeleton className='h-24 w-full rounded-3xl' />
        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className='h-32 rounded-3xl' />
          ))}
        </div>
        <Skeleton className='h-72 w-full rounded-3xl' />
      </div>
    )
  }

  if (!user) {
    return (
      <div className='mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-4'>
        <p className='text-sm text-muted-foreground'>Redirecting to sign in…</p>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className='mx-auto max-w-3xl px-4 py-16 sm:px-6'>
        <EmptyState
          icon={<ShieldCheck className='size-7' />}
          title='Administrator access required'
          description='This area is reserved for site administrators. Sign in with an admin account to moderate listings, manage accounts and read the inbox.'
          action={
            <div className='flex flex-wrap justify-center gap-2'>
              <Button asChild className='h-11 rounded-xl px-5 font-semibold'>
                <Link href='/login?next=%2Fadmin'>Sign in as admin</Link>
              </Button>
              <Button asChild variant='outline' className='h-11 rounded-xl px-5'>
                <Link href='/'>Back to home</Link>
              </Button>
            </div>
          }
        />
      </div>
    )
  }

  const pendingList = stats?.pendingList ?? []
  const items = properties?.data ?? []
  const lastPage = properties?.lastPage ?? 1

  const primaryStats = [
    {
      label: 'Total properties',
      value: stats ? formatNumber(stats.totalProperties) : '—',
      hint: stats ? `${stats.approvedProperties} approved · ${stats.rejectedProperties} rejected` : '',
      icon: Building2,
      tone: 'bg-primary/12 text-primary dark:text-[#a9bcff]'
    },
    {
      label: 'Pending review',
      value: stats ? formatNumber(stats.pendingProperties) : '—',
      hint: 'Waiting for moderation',
      icon: Clock,
      tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
    },
    {
      label: 'Accounts',
      value: stats ? formatNumber(stats.totalAccounts) : '—',
      hint: stats ? `${stats.totalAgents} agents · ${stats.totalUsers} members` : '',
      icon: Users,
      tone: 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
    },
    {
      label: 'Inbox',
      value: stats ? formatNumber(stats.totalMessages + stats.totalConsultations) : '—',
      hint: stats ? `${stats.totalMessages} messages · ${stats.totalConsultations} consultations` : '',
      icon: Inbox,
      tone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
    }
  ]

  const miniStats = [
    { label: 'For sale', value: stats?.propertiesForSale ?? 0 },
    { label: 'For rent', value: stats?.propertiesForRent ?? 0 },
    { label: 'Blog posts', value: stats?.totalPosts ?? 0 },
    { label: 'Reviews', value: stats?.totalReviews ?? 0 },
    { label: 'Subscribers', value: stats?.totalSubscribers ?? 0 },
    { label: 'Consultations', value: stats?.totalConsultations ?? 0 }
  ]

  return (
    <div className='mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <span className='text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase dark:text-[#a9bcff]'>
            Admin studio
          </span>
          <h1 className='font-heading mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl'>Platform overview</h1>
          <p className='mt-1.5 max-w-2xl text-sm text-muted-foreground'>
            Moderate listings, promote featured homes and keep an eye on accounts, enquiries and subscribers.
          </p>
        </div>
        <div className='flex shrink-0 items-center gap-2'>
          <Button variant='outline' onClick={handleRefresh} disabled={refreshing} className='h-11 rounded-xl'>
            <RefreshCw className={cn('size-4', refreshing && 'animate-spin')} />
            Refresh
          </Button>
          <Button asChild className='h-11 rounded-xl px-5 font-semibold shadow-lg shadow-primary/25'>
            <Link href='/account/properties/new'>Add property</Link>
          </Button>
        </div>
      </div>

      {overviewError ? (
        <div className='glass flex flex-col items-start gap-3 rounded-3xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{overviewError}</span>
          <Button variant='outline' size='sm' onClick={loadOverview}>
            Try again
          </Button>
        </div>
      ) : null}

      <section className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {overviewLoading && !stats
          ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className='h-32 rounded-3xl' />)
          : primaryStats.map((card) => {
              const Icon = card.icon

              return (
                <div key={card.label} className='glass rounded-3xl p-5'>
                  <div className='flex items-start justify-between gap-3'>
                    <span className='text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>
                      {card.label}
                    </span>
                    <span className={cn('flex size-9 items-center justify-center rounded-xl', card.tone)}>
                      <Icon className='size-4.5' />
                    </span>
                  </div>
                  <p className='font-heading mt-3 text-3xl font-semibold tracking-tight'>{card.value}</p>
                  <p className='mt-1 text-xs text-muted-foreground'>{card.hint}</p>
                </div>
              )
            })}
      </section>

      <section className='glass grid grid-cols-2 gap-3 rounded-3xl p-4 sm:grid-cols-3 lg:grid-cols-6'>
        {miniStats.map((item) => (
          <div key={item.label} className='glass-subtle rounded-2xl border px-4 py-3 dark:border-white/10'>
            <p className='text-[0.62rem] font-bold tracking-wider text-muted-foreground uppercase'>{item.label}</p>
            <p className='font-heading mt-0.5 text-xl font-semibold'>{overviewLoading && !stats ? '—' : formatNumber(item.value)}</p>
          </div>
        ))}
      </section>

      <section className='glass rounded-3xl p-5 sm:p-6'>
        <div className='flex items-center justify-between gap-3'>
          <div>
            <h2 className='font-heading flex items-center gap-2 text-lg font-semibold'>
              Moderation queue
              {pendingList.length > 0 ? (
                <span className='rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300'>
                  {pendingList.length}
                </span>
              ) : null}
            </h2>
            <p className='text-xs text-muted-foreground'>Newest submissions waiting for approval</p>
          </div>
        </div>

        <div className='mt-4 space-y-2.5'>
          {overviewLoading && !stats ? (
            Array.from({ length: 2 }).map((_, index) => <Skeleton key={index} className='h-20 rounded-2xl' />)
          ) : pendingList.length === 0 ? (
            <div className='glass-subtle flex items-center gap-3 rounded-2xl border border-dashed px-4 py-6 dark:border-white/10'>
              <span className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'>
                <CheckCircle2 className='size-5' />
              </span>
              <p className='text-sm text-muted-foreground'>
                All caught up — there are no listings waiting for review right now.
              </p>
            </div>
          ) : (
            pendingList.map((property) => {
              const busy = busyId === property.id

              return (
                <div
                  key={property.id}
                  className='glass-subtle flex flex-col gap-3 rounded-2xl border p-3 dark:border-white/10 sm:flex-row sm:items-center'
                >
                  <div className='relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-foreground/5 sm:h-16 sm:w-24'>
                    {property.image ? (
                      <Image src={property.image} alt={property.name} fill sizes='96px' className='object-cover' />
                    ) : (
                      <span className='flex size-full items-center justify-center text-muted-foreground'>
                        <ImageOff className='size-5' />
                      </span>
                    )}
                  </div>
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-semibold'>{property.name}</p>
                    <p className='truncate text-xs text-muted-foreground'>
                      {property.authorName ?? 'Unknown agent'} · {property.cityName ?? 'Unknown city'} ·{' '}
                      {formatRelative(property.createdAt)}
                    </p>
                    <p className='mt-0.5 text-xs font-semibold text-primary dark:text-[#a9bcff]'>
                      {formatPrice(property.price, property.period)}
                    </p>
                  </div>
                  <div className='flex shrink-0 items-center gap-2'>
                    <Button asChild variant='ghost' size='sm' className='rounded-xl'>
                      <Link href={`/properties/${property.slug}`} target='_blank'>
                        <ExternalLink className='size-3.5' />
                        Preview
                      </Link>
                    </Button>
                    <Button
                      size='sm'
                      disabled={busy}
                      onClick={() => moderate(property, { moderation: 'approved', published: true }, `"${property.name}" is now live.`)}
                      className='rounded-xl bg-emerald-600 text-white shadow-sm hover:bg-emerald-600/85'
                    >
                      {busy ? <Loader2 className='size-3.5 animate-spin' /> : <CheckCircle2 className='size-3.5' />}
                      Approve
                    </Button>
                    <Button
                      variant='destructive'
                      size='sm'
                      disabled={busy}
                      onClick={() => moderate(property, { moderation: 'rejected' }, `"${property.name}" was rejected.`)}
                      className='rounded-xl'
                    >
                      <X className='size-3.5' />
                      Reject
                    </Button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>

      <section className='glass rounded-3xl p-5 sm:p-6'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h2 className='font-heading text-lg font-semibold'>All properties</h2>
            <p className='text-xs text-muted-foreground'>Filter by moderation status and toggle visibility or promotion</p>
          </div>
          <div className='glass-subtle inline-flex w-fit flex-wrap items-center gap-1 rounded-2xl border p-1 dark:border-white/10'>
            {FILTERS.map((option) => (
              <button
                key={option.value}
                type='button'
                onClick={() => {
                  setFilter(option.value)
                  setPage(1)
                }}
                className={cn(
                  'rounded-xl px-3.5 py-1.5 text-xs font-semibold transition',
                  filter === option.value
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                    : 'text-muted-foreground hover:bg-white/60 hover:text-foreground dark:hover:bg-white/10'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {listError ? (
          <div className='glass-subtle mt-4 flex items-center justify-between gap-3 rounded-2xl border border-rose-500/25 p-4 text-sm text-rose-700 dark:text-rose-300'>
            <span>{listError}</span>
            <Button variant='outline' size='sm' onClick={() => loadProperties(filter, page)}>
              Retry
            </Button>
          </div>
        ) : null}

        <div className='mt-4 overflow-x-auto'>
          {listLoading ? (
            <div className='space-y-2.5'>
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className='h-16 rounded-2xl' />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className='glass-subtle rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground dark:border-white/10'>
              No properties match this filter.
            </p>
          ) : (
            <table className='w-full min-w-[56rem] text-left text-sm'>
              <thead>
                <tr className='text-[0.66rem] font-bold tracking-wider text-muted-foreground uppercase'>
                  <th className='pb-2.5 font-bold'>Property</th>
                  <th className='pb-2.5 font-bold'>Agent</th>
                  <th className='pb-2.5 font-bold'>Price</th>
                  <th className='pb-2.5 font-bold'>Status</th>
                  <th className='pb-2.5 text-right font-bold'>Actions</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-foreground/8'>
                {items.map((property) => {
                  const busy = busyId === property.id

                  return (
                    <tr key={property.id}>
                      <td className='py-3 pr-3'>
                        <div className='flex items-center gap-3'>
                          <div className='relative size-12 shrink-0 overflow-hidden rounded-xl bg-foreground/5'>
                            {property.image ? (
                              <Image src={property.image} alt={property.name} fill sizes='48px' className='object-cover' />
                            ) : (
                              <span className='flex size-full items-center justify-center text-muted-foreground'>
                                <ImageOff className='size-4' />
                              </span>
                            )}
                          </div>
                          <div className='min-w-0'>
                            <p className='max-w-[16rem] truncate font-semibold'>{property.name}</p>
                            <p className='truncate text-xs text-muted-foreground'>
                              {[property.cityName, property.categoryName].filter(Boolean).join(' · ') || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className='py-3 pr-3 text-xs text-muted-foreground'>{property.authorName ?? '—'}</td>
                      <td className='py-3 pr-3 text-xs font-semibold'>{formatPrice(property.price, property.period)}</td>
                      <td className='py-3 pr-3'>
                        <StatusBadge moderation={property.moderation} published={property.published} />
                      </td>
                      <td className='py-3'>
                        <div className='flex items-center justify-end gap-1'>
                          <button
                            type='button'
                            title={property.featured ? 'Remove from featured' : 'Mark as featured'}
                            aria-label={property.featured ? 'Remove from featured' : 'Mark as featured'}
                            disabled={busy}
                            onClick={() =>
                              moderate(
                                property,
                                { featured: !property.featured },
                                property.featured ? 'Removed from featured.' : 'Marked as featured.'
                              )
                            }
                            className={cn(
                              'flex size-8 items-center justify-center rounded-lg transition disabled:opacity-50',
                              property.featured
                                ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                                : 'text-muted-foreground hover:bg-foreground/8 hover:text-foreground'
                            )}
                          >
                            <Star className={cn('size-4', property.featured && 'fill-current')} />
                          </button>
                          <button
                            type='button'
                            title={property.published ? 'Unpublish' : 'Publish'}
                            aria-label={property.published ? 'Unpublish' : 'Publish'}
                            disabled={busy}
                            onClick={() =>
                              moderate(
                                property,
                                { published: !property.published },
                                property.published ? 'Listing unpublished.' : 'Listing published.'
                              )
                            }
                            className={cn(
                              'flex size-8 items-center justify-center rounded-lg transition disabled:opacity-50',
                              property.published
                                ? 'text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300'
                                : 'text-muted-foreground hover:bg-foreground/8 hover:text-foreground'
                            )}
                          >
                            {property.published ? <CheckCircle2 className='size-4' /> : <X className='size-4' />}
                          </button>
                          {property.moderation !== 'approved' ? (
                            <button
                              type='button'
                              title='Approve'
                              aria-label='Approve listing'
                              disabled={busy}
                              onClick={() => moderate(property, { moderation: 'approved' }, `"${property.name}" approved.`)}
                              className='flex size-8 items-center justify-center rounded-lg text-emerald-700 transition hover:bg-emerald-500/15 disabled:opacity-50 dark:text-emerald-300'
                            >
                              <ShieldCheck className='size-4' />
                            </button>
                          ) : null}
                          {property.moderation !== 'rejected' ? (
                            <button
                              type='button'
                              title='Reject'
                              aria-label='Reject listing'
                              disabled={busy}
                              onClick={() => moderate(property, { moderation: 'rejected' }, `"${property.name}" rejected.`)}
                              className='flex size-8 items-center justify-center rounded-lg text-amber-700 transition hover:bg-amber-500/15 disabled:opacity-50 dark:text-amber-300'
                            >
                              <AlertTriangle className='size-4' />
                            </button>
                          ) : null}
                          <Link
                            href={`/account/properties/${property.id}/edit`}
                            title='Edit property'
                            aria-label='Edit property'
                            className='flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-foreground/8 hover:text-foreground'
                          >
                            <Pencil className='size-4' />
                          </Link>
                          <button
                            type='button'
                            title='Delete property'
                            aria-label='Delete property'
                            disabled={busy}
                            onClick={() => setDeleteTarget(property)}
                            className='flex size-8 items-center justify-center rounded-lg text-rose-600 transition hover:bg-rose-500/15 disabled:opacity-50 dark:text-rose-300'
                          >
                            <Trash2 className='size-4' />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        {lastPage > 1 ? (
          <nav className='mt-4 flex items-center justify-center gap-2' aria-label='Properties pagination'>
            <Button
              variant='outline'
              size='sm'
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className='rounded-xl'
            >
              Previous
            </Button>
            <span className='px-3 text-xs font-semibold text-muted-foreground'>
              Page {page} of {lastPage}
            </span>
            <Button
              variant='outline'
              size='sm'
              disabled={page >= lastPage}
              onClick={() => setPage((value) => Math.min(lastPage, value + 1))}
              className='rounded-xl'
            >
              Next
            </Button>
          </nav>
        ) : null}
      </section>

      <section className='glass rounded-3xl p-5 sm:p-6'>
        <div className='flex items-center gap-2.5'>
          <span className='flex size-9 items-center justify-center rounded-xl bg-primary/12 text-primary dark:text-[#a9bcff]'>
            <Users className='size-4.5' />
          </span>
          <div>
            <h2 className='font-heading text-lg font-semibold'>Accounts</h2>
            <p className='text-xs text-muted-foreground'>{accounts.length} registered account{accounts.length === 1 ? '' : 's'}</p>
          </div>
        </div>

        <div className='mt-4 max-h-[26rem] overflow-auto'>
          {overviewLoading && accounts.length === 0 ? (
            <div className='space-y-2.5'>
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className='h-12 rounded-xl' />
              ))}
            </div>
          ) : (
            <table className='w-full min-w-[44rem] text-left text-sm'>
              <thead className='sticky top-0 z-10 bg-card/80 backdrop-blur dark:bg-card/90'>
                <tr className='text-[0.66rem] font-bold tracking-wider text-muted-foreground uppercase'>
                  <th className='pb-2.5 font-bold'>Account</th>
                  <th className='pb-2.5 font-bold'>Roles</th>
                  <th className='pb-2.5 text-right font-bold'>Credits</th>
                  <th className='pb-2.5 text-right font-bold'>Listings</th>
                  <th className='pb-2.5 text-right font-bold'>Joined</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-foreground/8'>
                {accounts.map((account) => (
                  <tr key={account.id}>
                    <td className='py-3 pr-3'>
                      <p className='font-semibold'>{account.name}</p>
                      <p className='text-xs text-muted-foreground'>
                        {account.email} · @{account.username}
                      </p>
                    </td>
                    <td className='py-3 pr-3'>
                      <div className='flex flex-wrap gap-1'>
                        {(account.roles ?? []).map((role) => (
                          <span
                            key={role}
                            className={cn(
                              'rounded-full px-2 py-0.5 text-[0.6rem] font-bold tracking-wider uppercase',
                              role === 'ADMIN'
                                ? 'bg-primary/15 text-primary dark:text-[#a9bcff]'
                                : role === 'AGENT'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-foreground/8 text-muted-foreground'
                            )}
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className='py-3 pr-3 text-right font-semibold'>{account.credits}</td>
                    <td className='py-3 pr-3 text-right'>{account.propertiesCount}</td>
                    <td className='py-3 text-right text-xs text-muted-foreground'>{formatDate(account.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section className='glass rounded-3xl p-5 sm:p-6'>
        <div className='flex items-center gap-2.5'>
          <span className='flex size-9 items-center justify-center rounded-xl bg-primary/12 text-primary dark:text-[#a9bcff]'>
            <Inbox className='size-4.5' />
          </span>
          <div>
            <h2 className='font-heading text-lg font-semibold'>Inbox & audience</h2>
            <p className='text-xs text-muted-foreground'>Messages from the contact form, consultation requests and subscribers</p>
          </div>
        </div>

        <Tabs defaultValue='messages' className='mt-5 gap-0'>
          <TabsList className='glass h-11 w-fit max-w-full overflow-x-auto rounded-2xl p-1'>
            <TabsTrigger value='messages' className='h-full rounded-xl px-4 data-active:bg-primary data-active:text-primary-foreground'>
              Messages ({messages.length})
            </TabsTrigger>
            <TabsTrigger value='consultations' className='h-full rounded-xl px-4 data-active:bg-primary data-active:text-primary-foreground'>
              Consultations ({consultations.length})
            </TabsTrigger>
            <TabsTrigger value='subscribers' className='h-full rounded-xl px-4 data-active:bg-primary data-active:text-primary-foreground'>
              Subscribers ({subscribers.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value='messages' className='mt-4'>
            <div className='max-h-[28rem] space-y-3 overflow-y-auto pr-1'>
              {messages.length === 0 ? (
                <p className='glass-subtle rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground dark:border-white/10'>
                  No contact messages yet.
                </p>
              ) : (
                messages.map((message) => (
                  <article key={message.id} className='glass-subtle rounded-2xl border p-4 dark:border-white/10'>
                    <div className='flex flex-wrap items-start justify-between gap-2'>
                      <div className='min-w-0'>
                        <p className='text-sm font-semibold'>{message.subject || 'General enquiry'}</p>
                        <p className='mt-0.5 text-xs text-muted-foreground'>
                          {message.name} · {message.email}
                          {message.phone ? ` · ${message.phone}` : ''}
                        </p>
                      </div>
                      <span className='shrink-0 text-[0.68rem] text-muted-foreground'>{formatRelative(message.createdAt)}</span>
                    </div>
                    {message.content ? (
                      <p className='mt-2.5 text-sm leading-relaxed whitespace-pre-line text-foreground/85'>{message.content}</p>
                    ) : null}
                  </article>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value='consultations' className='mt-4'>
            <div className='max-h-[28rem] space-y-3 overflow-y-auto pr-1'>
              {consultations.length === 0 ? (
                <p className='glass-subtle rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground dark:border-white/10'>
                  No consultation requests yet.
                </p>
              ) : (
                consultations.map((item) => (
                  <article key={item.id} className='glass-subtle rounded-2xl border p-4 dark:border-white/10'>
                    <div className='flex flex-wrap items-start justify-between gap-2'>
                      <div className='min-w-0'>
                        <p className='text-sm font-semibold'>{item.subject || 'Consultation request'}</p>
                        <p className='mt-0.5 text-xs text-muted-foreground'>
                          {item.name} · {item.email}
                          {item.phone ? ` · ${item.phone}` : ''}
                        </p>
                      </div>
                      <span className='shrink-0 text-[0.68rem] text-muted-foreground'>{formatRelative(item.createdAt)}</span>
                    </div>
                    <div className='mt-2 flex flex-wrap gap-2 text-[0.68rem] font-semibold'>
                      {item.propertyName ? (
                        <span className='rounded-full bg-primary/12 px-2.5 py-0.5 text-primary dark:text-[#a9bcff]'>
                          Property: {item.propertyName}
                        </span>
                      ) : null}
                      {item.agentName ? (
                        <span className='rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-emerald-700 dark:text-emerald-300'>
                          Agent: {item.agentName}
                        </span>
                      ) : null}
                    </div>
                    <p className='mt-2.5 text-sm leading-relaxed whitespace-pre-line text-foreground/85'>{item.message}</p>
                  </article>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value='subscribers' className='mt-4'>
            {subscribers.length === 0 ? (
              <p className='glass-subtle rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground dark:border-white/10'>
                No newsletter subscribers yet.
              </p>
            ) : (
              <div className='grid max-h-[28rem] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2'>
                {subscribers.map((subscriber) => (
                  <div
                    key={subscriber.id}
                    className='glass-subtle flex items-center gap-3 rounded-2xl border px-3.5 py-3 dark:border-white/10'
                  >
                    <span className='flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary dark:text-[#a9bcff]'>
                      <Mail className='size-4' />
                    </span>
                    <div className='min-w-0 flex-1'>
                      <p className='truncate text-sm font-semibold'>{subscriber.email}</p>
                      <p className='text-xs text-muted-foreground'>Joined {formatRelative(subscriber.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </section>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => (!open && !deleting ? setDeleteTarget(null) : null)}>
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <div className='mb-1 flex size-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-300'>
              <Trash2 className='size-5' />
            </div>
            <DialogTitle>Delete this property?</DialogTitle>
            <DialogDescription>
              <strong className='font-semibold text-foreground'>{deleteTarget?.name}</strong> will be permanently removed
              along with its reviews and consultation requests. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className='mt-2'>
            <DialogClose asChild>
              <Button variant='outline' disabled={deleting} className='rounded-xl'>
                Cancel
              </Button>
            </DialogClose>
            <Button variant='destructive' disabled={deleting} onClick={confirmDelete} className='rounded-xl'>
              <Trash2 className='size-4' />
              {deleting ? 'Deleting…' : 'Delete property'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
