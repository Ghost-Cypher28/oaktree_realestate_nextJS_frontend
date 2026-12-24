'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  CreditCard,
  Eye,
  Heart,
  ImageOff,
  Mail,
  PlusCircle,
  ReceiptText,
  Settings,
  Sparkles,
  Star
} from 'lucide-react'

import { useAuth } from '@/components/providers/auth-provider'
import { useWishlist } from '@/components/providers/wishlist-provider'
import { StatusBadge } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage, mediaUrl } from '@/lib/api'
import { formatDate, formatNumber, formatPrice, formatRelative } from '@/lib/format'
import type { Account, PageResponse, PropertyCard, Transaction } from '@/lib/types'
import { cn } from '@/lib/utils'

export default function AccountDashboardPage() {
  const { user, isAdmin, isAgent } = useAuth()

  if (!user) return null

  if (isAdmin || isAgent) return <ManagerDashboard user={user} />

  return <CustomerDashboard user={user} />
}

function CustomerDashboard({ user }: { user: Account }) {
  const wishlist = useWishlist()

  const statCards = [
    {
      label: 'Saved homes',
      value: formatNumber(wishlist.ready ? wishlist.count : 0),
      hint: 'Properties on your shortlist',
      icon: Heart,
      tone: 'bg-primary/12 text-primary',
      href: '/wishlist'
    },
    {
      label: 'Account type',
      value: 'Member',
      hint: 'Personal OakTree home search',
      icon: Sparkles,
      tone: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
      href: '/account/settings'
    },
    {
      label: 'Member since',
      value: formatDate(user.createdAt, { month: 'short', year: 'numeric' }),
      hint: `Signed in as ${user.username}`,
      icon: Clock,
      tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
      href: '/account/settings'
    }
  ]

  const quickActions = [
    {
      href: '/properties',
      label: 'Browse properties',
      description: 'Explore homes for sale and rent',
      icon: Compass
    },
    {
      href: '/wishlist',
      label: 'Saved homes',
      description: 'Return to your shortlisted properties',
      icon: Heart
    },
    {
      href: '/contact',
      label: 'Book a viewing',
      description: 'Speak with our in-house team',
      icon: Mail
    },
    {
      href: '/account/settings',
      label: 'Account settings',
      description: 'Update your details and password',
      icon: Settings
    }
  ]

  return (
    <div className='space-y-7'>
      <section className='glass relative overflow-hidden rounded-3xl p-6 sm:p-8'>
        <div className='pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-primary/20 blur-3xl' />
        <div className='pointer-events-none absolute -bottom-24 left-1/3 size-48 rounded-full bg-[#3fd68f]/15 blur-3xl' />
        <div className='relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <span className='text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase'>Your account</span>
            <h1 className='font-heading mt-2 text-2xl font-semibold tracking-tight sm:text-3xl'>
              Welcome back, {user.firstName}.
            </h1>
            <p className='mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground'>
              Pick up where you left off: revisit your saved homes, explore new listings or ask our team to arrange a
              viewing.
            </p>
          </div>
          <Button asChild className='h-11 shrink-0 rounded-xl px-5 font-semibold shadow-lg shadow-primary/25'>
            <Link href='/properties'>
              <Compass className='size-4' />
              Browse properties
            </Link>
          </Button>
        </div>
      </section>

      <section className='grid gap-4 sm:grid-cols-3'>
        {statCards.map((card) => {
          const Icon = card.icon

          return (
            <Link key={card.label} href={card.href} className='glass glass-hover group rounded-3xl p-5 transition'>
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
            </Link>
          )
        })}
      </section>

      <section className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {quickActions.map((action) => {
          const Icon = action.icon

          return (
            <Link
              key={action.href}
              href={action.href}
              className='glass-subtle group flex items-center gap-3.5 rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:bg-white/70 dark:border-white/10 dark:hover:bg-white/10'
            >
              <span className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground'>
                <Icon className='size-5' />
              </span>
              <span className='min-w-0 flex-1'>
                <span className='block text-sm font-semibold'>{action.label}</span>
                <span className='mt-0.5 block truncate text-xs text-muted-foreground'>{action.description}</span>
              </span>
              <ArrowRight className='size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary' />
            </Link>
          )
        })}
      </section>

      <section className='glass relative overflow-hidden rounded-3xl p-6 sm:p-8'>
        <div className='pointer-events-none absolute -top-20 -right-12 size-56 rounded-full bg-[#3fd68f]/15 blur-3xl' />
        <div className='relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center'>
          <div>
            <span className='text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase'>We are here to help</span>
            <h2 className='font-heading mt-2 text-2xl font-semibold'>Found a home you would like to see?</h2>
            <p className='mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground'>
              Our in-house team can arrange a viewing, answer questions about a neighbourhood or help you prepare an
              offer from start to finish.
            </p>
          </div>
          <Button asChild size='lg' className='h-12 shrink-0 rounded-xl px-6 font-semibold shadow-lg shadow-primary/25'>
            <Link href='/contact'>
              Book a viewing
              <ArrowRight className='size-4' />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  )
}

function ManagerDashboard({ user }: { user: Account }) {
  const [properties, setProperties] = useState<PropertyCard[]>([])
  const [total, setTotal] = useState(0)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const [propertyPage, transactionPage] = await Promise.all([
        apiFetch<PageResponse<PropertyCard>>('/api/account/properties?perPage=100', { cache: 'no-store' }),
        apiFetch<PageResponse<Transaction>>('/api/account/transactions?perPage=5', { cache: 'no-store' })
      ])
      setProperties(propertyPage.data ?? [])
      setTotal(propertyPage.total ?? 0)
      setTransactions(transactionPage.data ?? [])
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const approved = properties.filter((item) => item.moderation === 'approved').length
  const pending = properties.filter((item) => item.moderation === 'pending').length
  const totalViews = properties.reduce((sum, item) => sum + ((item as PropertyCard & { viewCount?: number }).viewCount ?? 0), 0)
  const recent = properties.slice(0, 5)

  const statCards = [
    {
      label: 'Listing credits',
      value: formatNumber(user.credits),
      hint: 'Available to publish listings',
      icon: Sparkles,
      tone: 'bg-primary/12 text-primary',
      href: '/account/packages'
    },
    {
      label: 'My properties',
      value: formatNumber(total),
      hint: `${approved} live · ${pending} awaiting review`,
      icon: Building2,
      tone: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
      href: '/account/properties'
    },
    {
      label: 'Total views',
      value: formatNumber(totalViews),
      hint: 'Across all of your listings',
      icon: Eye,
      tone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
      href: '/account/properties'
    },
    {
      label: 'Member since',
      value: formatDate(user.createdAt, { month: 'short', year: 'numeric' }),
      hint: `Signed in as ${user.username}`,
      icon: Clock,
      tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
      href: '/account/settings'
    }
  ]

  const quickActions = [
    { href: '/account/properties/new', label: 'Add a property', description: 'Publish a new sale or rental listing', icon: PlusCircle },
    { href: '/account/packages', label: 'Buy credits', description: 'Top up credits with a one-time package', icon: CreditCard },
    { href: '/properties', label: 'Browse properties', description: 'Explore the public marketplace', icon: Compass },
    { href: '/wishlist', label: 'Saved homes', description: 'Revisit your shortlisted favourites', icon: Heart }
  ]

  return (
    <div className='space-y-7'>
      <section className='glass relative overflow-hidden rounded-3xl p-6 sm:p-8'>
        <div className='pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-primary/20 blur-3xl' />
        <div className='pointer-events-none absolute -bottom-24 left-1/3 size-48 rounded-full bg-[#3fd68f]/15 blur-3xl' />
        <div className='relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <span className='text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase'>
              Listing dashboard
            </span>
            <h1 className='font-heading mt-2 text-2xl font-semibold tracking-tight sm:text-3xl'>
              Welcome back, {user.firstName}.
            </h1>
            <p className='mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground'>
              {pending > 0
                ? `You have ${pending} listing${pending === 1 ? '' : 's'} waiting for review. Approved listings appear on the public site right away.`
                : 'Everything looks up to date. Track your listings, credits and enquiries here.'}
            </p>
          </div>
          <Button asChild className='h-11 shrink-0 rounded-xl px-5 font-semibold shadow-lg shadow-primary/25'>
            <Link href='/account/properties/new'>
              <PlusCircle className='size-4' />
              Add property
            </Link>
          </Button>
        </div>
      </section>

      {error ? (
        <div className='glass flex flex-col items-start gap-3 rounded-3xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={load}>
            Try again
          </Button>
        </div>
      ) : null}

      <section className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {loading
          ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className='h-32 rounded-3xl' />)
          : statCards.map((card) => {
              const Icon = card.icon

              return (
                <Link
                  key={card.label}
                  href={card.href}
                  className='glass glass-hover group rounded-3xl p-5 transition'
                >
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
                </Link>
              )
            })}
      </section>

      <section className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {quickActions.map((action) => {
          const Icon = action.icon

          return (
            <Link
              key={action.href}
              href={action.href}
              className='glass-subtle group flex items-center gap-3.5 rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:bg-white/70 dark:border-white/10 dark:hover:bg-white/10'
            >
              <span className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground'>
                <Icon className='size-5' />
              </span>
              <span className='min-w-0 flex-1'>
                <span className='block text-sm font-semibold'>{action.label}</span>
                <span className='mt-0.5 block truncate text-xs text-muted-foreground'>{action.description}</span>
              </span>
              <ArrowRight className='size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary' />
            </Link>
          )
        })}
      </section>

      <div className='grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]'>
        <section className='glass rounded-3xl p-5 sm:p-6'>
          <div className='flex items-center justify-between gap-3'>
            <div>
              <h2 className='font-heading text-lg font-semibold'>Recent properties</h2>
              <p className='text-xs text-muted-foreground'>Your latest listings and their status</p>
            </div>
            <Button asChild variant='ghost' size='sm' className='rounded-xl'>
              <Link href='/account/properties'>
                View all
                <ArrowRight className='size-3.5' />
              </Link>
            </Button>
          </div>

          <div className='mt-4 space-y-2.5'>
            {loading ? (
              Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className='h-20 rounded-2xl' />)
            ) : recent.length === 0 ? (
              <div className='glass-subtle flex flex-col items-center rounded-2xl border border-dashed px-4 py-10 text-center dark:border-white/10'>
                <span className='flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary'>
                  <Building2 className='size-5' />
                </span>
                <p className='mt-3 text-sm font-semibold'>No properties yet</p>
                <p className='mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground'>
                  Publish your first listing from the OakTree team dashboard.
                </p>
                <Button asChild size='sm' className='mt-4 rounded-xl'>
                  <Link href='/account/properties/new'>
                    <PlusCircle className='size-3.5' />
                    Add property
                  </Link>
                </Button>
              </div>
            ) : (
              recent.map((property) => (
                <Link
                  key={property.id}
                  href={`/account/properties/${property.id}/edit`}
                  className='glass-subtle group flex items-center gap-3.5 rounded-2xl border p-3 transition hover:bg-white/70 dark:border-white/10 dark:hover:bg-white/10'
                >
                  <div className='relative size-16 shrink-0 overflow-hidden rounded-xl bg-foreground/5'>
                    {property.image ? (
                      <Image src={mediaUrl(property.image) ?? property.image} alt={property.name} fill sizes='64px' className='object-cover' />
                    ) : (
                      <span className='flex size-full items-center justify-center text-muted-foreground'>
                        <ImageOff className='size-5' />
                      </span>
                    )}
                  </div>
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-semibold group-hover:text-primary'>{property.name}</p>
                    <p className='mt-0.5 truncate text-xs text-muted-foreground'>
                      {[property.cityName, property.stateAbbreviation].filter(Boolean).join(', ') || 'Location not set'}
                    </p>
                    <div className='mt-1.5 flex flex-wrap items-center gap-2'>
                      <StatusBadge moderation={property.moderation} published={property.published} />
                      <span className='text-xs font-semibold text-primary'>
                        {formatPrice(property.price, property.period, property.currency)}
                      </span>
                    </div>
                  </div>
                  <div className='hidden shrink-0 flex-col items-end gap-1 text-right text-[0.7rem] text-muted-foreground sm:flex'>
                    <span className='inline-flex items-center gap-1'>
                      <Star className='size-3.5 fill-amber-400 text-amber-400' />
                      {property.rating ? Number(property.rating).toFixed(1) : 'New'}
                      {property.reviewCount > 0 ? ` (${property.reviewCount})` : ''}
                    </span>
                    <span>{formatRelative(property.createdAt)}</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className='glass rounded-3xl p-5 sm:p-6'>
          <div className='flex items-center justify-between gap-3'>
            <div>
              <h2 className='font-heading text-lg font-semibold'>Recent transactions</h2>
              <p className='text-xs text-muted-foreground'>Credit purchases on your account</p>
            </div>
            <Button asChild variant='ghost' size='sm' className='rounded-xl'>
              <Link href='/account/packages'>
                Packages
                <ArrowRight className='size-3.5' />
              </Link>
            </Button>
          </div>

          <div className='mt-4 space-y-2.5'>
            {loading ? (
              Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className='h-14 rounded-2xl' />)
            ) : transactions.length === 0 ? (
              <div className='glass-subtle flex flex-col items-center rounded-2xl border border-dashed px-4 py-10 text-center dark:border-white/10'>
                <span className='flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary'>
                  <ReceiptText className='size-5' />
                </span>
                <p className='mt-3 text-sm font-semibold'>No transactions yet</p>
                <p className='mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground'>
                  Purchase a credit package to keep your listings live.
                </p>
                <Button asChild size='sm' className='mt-4 rounded-xl'>
                  <Link href='/account/packages'>
                    <Sparkles className='size-3.5' />
                    View packages
                  </Link>
                </Button>
              </div>
            ) : (
              transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className='glass-subtle flex items-center gap-3 rounded-2xl border px-3.5 py-3 dark:border-white/10'
                >
                  <span className='flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'>
                    <CheckCircle2 className='size-4.5' />
                  </span>
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-semibold'>{transaction.packageName}</p>
                    <p className='text-xs text-muted-foreground'>{formatRelative(transaction.createdAt)}</p>
                  </div>
                  <div className='shrink-0 text-right'>
                    <p className='text-sm font-semibold'>{formatPrice(transaction.amount)}</p>
                    <p className='text-[0.68rem] font-semibold text-emerald-700 dark:text-emerald-300'>
                      +{transaction.credits} credit{transaction.credits === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
