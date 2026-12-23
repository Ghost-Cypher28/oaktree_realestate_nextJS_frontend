'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Building2,
  CreditCard,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sparkles
} from 'lucide-react'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'

const ACCOUNT_NAV = [
  { href: '/account/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/account/properties', label: 'My properties', icon: Building2 },
  { href: '/account/properties/new', label: 'Add property', icon: PlusCircle },
  { href: '/account/packages', label: 'Buy credits', icon: CreditCard },
  { href: '/account/settings', label: 'Settings', icon: Settings }
] as const

function resolveActive(pathname: string): string | null {
  let best: string | null = null

  for (const item of ACCOUNT_NAV) {
    const matches = pathname === item.href || pathname.startsWith(`${item.href}/`)

    if (matches && (!best || item.href.length > best.length)) best = item.href
  }

  return best
}

export function AccountGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, isAdmin, isAgent } = useAuth()
  const { toast } = useToast()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      const next = pathname && pathname !== '/login' ? `?next=${encodeURIComponent(pathname)}` : ''
      router.replace(`/login${next}`)
    }
  }, [loading, user, pathname, router])

  if (loading) {
    return (
      <div className='mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[270px_minmax(0,1fr)] lg:px-8'>
        <div className='space-y-4'>
          <Skeleton className='h-40 w-full rounded-3xl' />
          <Skeleton className='h-64 w-full rounded-3xl' />
        </div>
        <div className='space-y-4'>
          <Skeleton className='h-28 w-full rounded-3xl' />
          <Skeleton className='h-72 w-full rounded-3xl' />
        </div>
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

  const active = resolveActive(pathname)

  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8'>
      <div className='grid gap-8 lg:grid-cols-[270px_minmax(0,1fr)]'>
        <aside className='h-fit space-y-4 lg:sticky lg:top-24'>
          <div className='glass relative overflow-hidden rounded-3xl p-5'>
            <div className='pointer-events-none absolute -top-12 -right-10 size-32 rounded-full bg-primary/20 blur-2xl' />
            <div className='relative flex items-center gap-3.5'>
              {user.avatarUrl ? (
                <Image
                  src={user.avatarUrl}
                  alt={user.name}
                  width={56}
                  height={56}
                  className='size-14 shrink-0 rounded-2xl object-cover ring-2 ring-white/50 dark:ring-white/15'
                />
              ) : (
                <span className='flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-base font-bold text-primary-foreground shadow-lg shadow-primary/25'>
                  {initials(user.name)}
                </span>
              )}
              <div className='min-w-0'>
                <p className='truncate font-heading text-base font-semibold'>{user.name}</p>
                <p className='truncate text-xs text-muted-foreground'>{user.email}</p>
                <div className='mt-1.5 flex flex-wrap gap-1'>
                  {(user.roles ?? []).map((role) => (
                    <span
                      key={role}
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[0.6rem] font-bold tracking-wider uppercase',
                        role === 'ADMIN'
                          ? 'bg-primary/15 text-primary dark:text-[#a9bcff]'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      )}
                    >
                      {role}
                    </span>
                  ))}
                  {!isAgent && !isAdmin ? (
                    <span className='rounded-full bg-foreground/8 px-2 py-0.5 text-[0.6rem] font-bold tracking-wider text-muted-foreground uppercase'>
                      Member
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className='relative mt-4 flex items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/8 px-3.5 py-3'>
              <div>
                <p className='text-[0.62rem] font-bold tracking-wider text-muted-foreground uppercase'>Listing credits</p>
                <p className='font-heading text-2xl leading-tight font-semibold text-primary dark:text-[#a9bcff]'>
                  {user.credits}
                </p>
              </div>
              <Button asChild size='sm' className='rounded-xl shadow-md shadow-primary/25'>
                <Link href='/account/packages'>
                  <Sparkles className='size-3.5' />
                  Buy credits
                </Link>
              </Button>
            </div>
          </div>

          <nav className='glass rounded-3xl p-2.5'>
            <ul className='space-y-1'>
              {ACCOUNT_NAV.map((item) => {
                const Icon = item.icon
                const isActive = active === item.href

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium transition',
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                          : 'text-foreground/75 hover:bg-white/60 hover:text-foreground dark:hover:bg-white/10'
                      )}
                    >
                      <Icon className='size-4.5 shrink-0' />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
              {isAdmin ? (
                <li>
                  <Link
                    href='/admin'
                    className='mt-1 flex items-center gap-3 rounded-2xl border border-primary/25 bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/15 dark:text-[#a9bcff]'
                  >
                    <ShieldCheck className='size-4.5 shrink-0' />
                    Admin panel
                  </Link>
                </li>
              ) : null}
            </ul>
            <div className='mt-1 border-t border-foreground/8 pt-1'>
              <button
                type='button'
                onClick={() => {
                  logout()
                  toast('You have been signed out.', 'info')
                  router.push('/')
                }}
                className='flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-300'
              >
                <LogOut className='size-4.5 shrink-0' />
                Sign out
              </button>
            </div>
          </nav>
        </aside>

        <div className='min-w-0'>{children}</div>
      </div>
    </div>
  )
}
