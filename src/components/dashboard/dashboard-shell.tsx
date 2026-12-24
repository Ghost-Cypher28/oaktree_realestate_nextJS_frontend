'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Archive,
  Bell,
  Building2,
  ChevronDown,
  Coins,
  CreditCard,
  Cpu,
  Database,
  FileText,
  Globe,
  Heart,
  History,
  Images,
  KeyRound,
  Languages,
  LayoutDashboard,
  Link2,
  Loader2,
  LogOut,
  Mail,
  Map,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  RefreshCw,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  Users,
  X,
  type LucideIcon
} from 'lucide-react'

import { ModeToggle } from '@/components/theme/mode-toggle'
import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { apiFetch, mediaUrl } from '@/lib/api'
import { formatRelative, initials } from '@/lib/format'
import type { AdminStats } from '@/lib/types'
import { cn } from '@/lib/utils'

interface NavLeaf {
  href: string
  label: string
  icon: LucideIcon
  exact?: boolean
}

interface NavGroup {
  id: string
  label: string
  icon: LucideIcon
  children: NavLeaf[]
}

type NavEntry = NavLeaf | NavGroup

const ADMIN_NAV: NavEntry[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/properties', label: 'Properties', icon: Building2 },
  {
    id: 'locations',
    label: 'Locations',
    icon: Globe,
    children: [
      { href: '/admin/locations/countries', label: 'Countries', icon: Globe },
      { href: '/admin/locations/states', label: 'States', icon: Map },
      { href: '/admin/locations/cities', label: 'Cities', icon: MapPin }
    ]
  },
  { href: '/account/properties/new', label: 'Add Property', icon: PlusCircle },
  { href: '/admin/pages', label: 'Pages', icon: FileText },
  { href: '/account/packages', label: 'Packages', icon: CreditCard },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    children: [
      { href: '/admin/settings/general', label: 'General', icon: SlidersHorizontal },
      { href: '/admin/settings/currencies', label: 'Currencies', icon: Coins },
      { href: '/admin/settings/email', label: 'Email', icon: Mail },
      { href: '/admin/settings/languages', label: 'Languages', icon: Languages },
      { href: '/admin/media', label: 'Media', icon: Images },
      { href: '/admin/settings/permalink', label: 'Permalink', icon: Link2 },
      { href: '/admin/settings/social-login', label: 'Social Login', icon: Share2 },
      { href: '/admin/settings/api', label: 'API Settings', icon: KeyRound }
    ]
  },
  {
    id: 'platform',
    label: 'Platform Administration',
    icon: ShieldCheck,
    children: [
      { href: '/admin/platform/roles', label: 'Roles and Permissions', icon: ShieldCheck },
      { href: '/admin/users', label: 'Users', icon: Users },
      { href: '/admin/platform/system', label: 'System information', icon: Cpu },
      { href: '/admin/platform/cache', label: 'Cache management', icon: Database },
      { href: '/admin/platform/logs', label: 'Activities Logs', icon: History },
      { href: '/admin/platform/backups', label: 'Backups', icon: Archive },
      { href: '/admin/platform/updater', label: 'System Updater', icon: RefreshCw }
    ]
  },
  { href: '/account/dashboard', label: 'My Account', icon: UserRound }
]

const ACCOUNT_NAV: NavEntry[] = [
  { href: '/account/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/account/properties', label: 'My Properties', icon: Building2 },
  { href: '/account/properties/new', label: 'Add Property', icon: PlusCircle },
  { href: '/account/packages', label: 'Packages', icon: CreditCard },
  { href: '/account/settings', label: 'Settings', icon: Settings }
]

const CUSTOMER_NAV: NavEntry[] = [
  { href: '/account/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/wishlist', label: 'Saved Homes', icon: Heart },
  { href: '/account/settings', label: 'Settings', icon: Settings }
]

function isGroup(entry: NavEntry): entry is NavGroup {
  return 'children' in entry
}

function isLeafActive(pathname: string, href: string): boolean {
  if (href === '/admin' || href === '/account/dashboard') return pathname === href
  if (href === '/account/properties') {
    return pathname === href || (pathname.startsWith('/account/properties/') && !pathname.startsWith('/account/properties/new'))
  }
  if (href === '/admin/properties') return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

function groupIsActive(pathname: string, group: NavGroup): boolean {
  return group.children.some((child) => isLeafActive(pathname, child.href))
}

const SIDEBAR_KEY = 'oaktree_sidebar_collapsed'

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, isAdmin, isAgent } = useAuth()
  const { toast } = useToast()
  const pathname = usePathname()
  const router = useRouter()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  const canManageListings = isAdmin || isAgent
  const isAdminRoute = pathname.startsWith('/admin')
  const nav = isAdmin ? ADMIN_NAV : canManageListings ? ACCOUNT_NAV : CUSTOMER_NAV

  useEffect(() => {
    if (!loading && user && !canManageListings && (pathname.startsWith('/account/properties') || pathname.startsWith('/account/packages'))) {
      router.replace('/account/dashboard')
    }
  }, [loading, user, canManageListings, pathname, router])

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(SIDEBAR_KEY) === '1')
    } catch {
      /* storage unavailable */
    }
  }, [])

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(SIDEBAR_KEY, next ? '1' : '0')
      } catch {
        /* storage unavailable */
      }
      return next
    })
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    const next: Record<string, boolean> = {}
    for (const entry of nav) {
      if (isGroup(entry) && groupIsActive(pathname, entry)) next[entry.id] = true
    }
    if (Object.keys(next).length > 0) {
      setOpenGroups((prev) => ({ ...prev, ...next }))
    }
  }, [nav, pathname])

  useEffect(() => {
    if (loading) return
    if (!user) {
      const next = pathname && pathname !== '/login' ? `?next=${encodeURIComponent(pathname)}` : ''
      router.replace(`/login${next}`)
      return
    }
    if (isAdminRoute && !isAdmin) {
      router.replace('/account/dashboard')
    }
  }, [loading, user, isAdmin, isAdminRoute, pathname, router])

  useEffect(() => {
    if (!isAdmin) return
    let active = true
    apiFetch<AdminStats>('/api/admin/stats', { cache: 'no-store' })
      .then((data) => {
        if (active) setStats(data)
      })
      .catch(() => {
        /* badges are non-critical */
      })
    return () => {
      active = false
    }
  }, [isAdmin, pathname])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function submitSearch(event: React.FormEvent) {
    event.preventDefault()
    const value = query.trim()
    if (!value) return
    setQuery('')
    if (isAdmin) router.push(`/admin/properties?keyword=${encodeURIComponent(value)}`)
    else router.push(`/properties?keyword=${encodeURIComponent(value)}`)
  }

  function handleSignOut() {
    logout()
    toast('You have been signed out.', 'info')
    router.push('/')
  }

  if (loading) {
    return (
      <div className='dash-theme flex min-h-screen items-center justify-center'>
        <div className='flex flex-col items-center gap-3'>
          <Image src='/images/brand/logo-mark.png' alt='OakTree Real Estate' width={64} height={64} className='size-16' />
          <Loader2 className='size-5 animate-spin text-primary' />
        </div>
      </div>
    )
  }

  if (!user || (isAdminRoute && !isAdmin)) {
    return (
      <div className='dash-theme flex min-h-screen items-center justify-center'>
        <p className='text-sm text-muted-foreground'>Redirecting…</p>
      </div>
    )
  }

  const pendingCount = stats?.pendingProperties ?? 0
  const inboxCount = (stats?.totalMessages ?? 0) + (stats?.totalConsultations ?? 0)
  const avatarSrc = mediaUrl(user.avatarUrl)
  const roleLabel = isAdmin ? 'Administrator' : user.roles?.includes('AGENT') ? 'Agent' : 'Member'
  const sidebarWidth = collapsed ? 'lg:pl-[86px]' : 'lg:pl-[272px]'

  const sidebarBody = (mobile: boolean) => (
    <div className='flex h-full flex-col'>
      <div
        className={cn(
          'flex h-[72px] shrink-0 items-center gap-2 border-b border-white/50 px-4 dark:border-white/10',
          collapsed && !mobile ? 'justify-center px-2' : 'justify-between'
        )}
      >
        <Link href='/admin' className='flex min-w-0 items-center gap-2.5' aria-label='OakTree Real Estate dashboard'>
          <Image
            src='/images/brand/logo-mark.png'
            alt='OakTree Real Estate'
            width={40}
            height={40}
            className='size-10 shrink-0 object-contain'
          />
          {collapsed && !mobile ? null : (
            <span className='flex min-w-0 flex-col leading-none'>
              <span className='font-heading truncate text-[1.08rem] font-bold tracking-tight text-foreground'>
                Oak<span className='text-primary'>Tree</span>
              </span>
              <span className='mt-1 truncate text-[0.58rem] font-semibold tracking-[0.28em] text-muted-foreground uppercase'>
                Real Estate
              </span>
            </span>
          )}
        </Link>
        {mobile ? (
          <button
            type='button'
            onClick={() => setMobileOpen(false)}
            aria-label='Close navigation'
            className='flex size-9 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-primary/10 hover:text-primary'
          >
            <X className='size-5' />
          </button>
        ) : collapsed ? null : (
          <button
            type='button'
            onClick={toggleCollapsed}
            aria-label='Collapse sidebar'
            title='Collapse sidebar'
            className='hidden size-9 items-center justify-center rounded-xl border border-white/60 bg-white/60 text-muted-foreground transition hover:border-primary/30 hover:text-primary lg:flex dark:border-white/10 dark:bg-white/5'
          >
            <PanelLeftClose className='size-4.5' />
          </button>
        )}
      </div>

      {collapsed && !mobile ? (
        <div className='flex justify-center pt-3'>
          <button
            type='button'
            onClick={toggleCollapsed}
            aria-label='Expand sidebar'
            title='Expand sidebar'
            className='flex size-9 items-center justify-center rounded-xl border border-white/60 bg-white/60 text-muted-foreground transition hover:border-primary/30 hover:text-primary dark:border-white/10 dark:bg-white/5'
          >
            <PanelLeftOpen className='size-4.5' />
          </button>
        </div>
      ) : null}

      <nav className='no-scrollbar flex-1 overflow-y-auto px-3 py-4'>
        {!collapsed || mobile ? (
          <p className='mb-2 px-3 text-[0.62rem] font-bold tracking-[0.18em] text-muted-foreground/80 uppercase'>
            {isAdmin ? 'Administration' : 'My workspace'}
          </p>
        ) : null}
        <ul className='space-y-1'>
          {nav.map((entry) => {
            const Icon = entry.icon
            const iconOnly = collapsed && !mobile

            if (!isGroup(entry)) {
              const active = isLeafActive(pathname, entry.href)

              return (
                <li key={entry.href}>
                  <Link
                    href={entry.href}
                    title={iconOnly ? entry.label : undefined}
                    className={cn(
                      'flex items-center rounded-xl text-sm font-medium transition',
                      iconOnly ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5',
                      active
                        ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                        : 'text-foreground/75 hover:bg-primary/8 hover:text-primary'
                    )}
                  >
                    <Icon className='size-[1.1rem] shrink-0' />
                    {iconOnly ? null : <span className='truncate'>{entry.label}</span>}
                  </Link>
                </li>
              )
            }

            const groupActive = groupIsActive(pathname, entry)
            const isOpen = Boolean(openGroups[entry.id])

            if (iconOnly) {
              return (
                <li key={entry.id}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type='button'
                        title={entry.label}
                        aria-label={entry.label}
                        className={cn(
                          'flex w-full items-center justify-center rounded-xl px-0 py-2.5 text-sm font-medium transition',
                          groupActive
                            ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                            : 'text-foreground/75 hover:bg-primary/8 hover:text-primary'
                        )}
                      >
                        <Icon className='size-[1.1rem] shrink-0' />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side='right' align='start' sideOffset={10} className='glass-strong w-56 rounded-2xl border-white/50 p-1.5 dark:border-white/10'>
                      <DropdownMenuLabel className='text-[0.62rem] font-bold tracking-[0.16em] uppercase'>
                        {entry.label}
                      </DropdownMenuLabel>
                      {entry.children.map((child) => {
                        const ChildIcon = child.icon
                        return (
                          <DropdownMenuItem key={child.href} asChild className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'>
                            <Link href={child.href}>
                              <ChildIcon className='size-4 text-muted-foreground' />
                              <span>{child.label}</span>
                            </Link>
                          </DropdownMenuItem>
                        )
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              )
            }

            return (
              <li key={entry.id}>
                <button
                  type='button'
                  aria-expanded={isOpen}
                  onClick={() => setOpenGroups((prev) => ({ ...prev, [entry.id]: !prev[entry.id] }))}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition',
                    groupActive || isOpen
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground/75 hover:bg-primary/8 hover:text-primary'
                  )}
                >
                  <Icon className='size-[1.1rem] shrink-0' />
                  <span className='flex-1 truncate'>{entry.label}</span>
                  <ChevronDown className={cn('size-4 shrink-0 transition-transform duration-200', isOpen && 'rotate-180')} />
                </button>
                <div
                  className={cn(
                    'grid transition-all duration-200',
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  )}
                >
                  <ul className='ml-[1.35rem] overflow-hidden border-l border-primary/15 pl-2'>
                    {entry.children.map((child) => {
                      const ChildIcon = child.icon
                      const active = isLeafActive(pathname, child.href)

                      return (
                        <li key={child.href} className='py-0.5'>
                          <Link
                            href={child.href}
                            tabIndex={isOpen ? 0 : -1}
                            className={cn(
                              'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.83rem] font-medium transition',
                              active
                                ? 'bg-primary/12 text-primary'
                                : 'text-foreground/70 hover:bg-primary/8 hover:text-primary'
                            )}
                          >
                            <ChildIcon className='size-4 shrink-0' />
                            <span className='truncate'>{child.label}</span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className='shrink-0 border-t border-white/50 p-3 dark:border-white/10'>
        {collapsed && !mobile ? (
          <div className='flex flex-col items-center gap-1.5'>
            <Link
              href='/account/settings'
              title={user.name}
              className='flex size-9 items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-bold text-primary-foreground'
            >
              {avatarSrc ? (
                <Image src={avatarSrc} alt={user.name} width={36} height={36} className='size-9 object-cover' />
              ) : (
                initials(user.name)
              )}
            </Link>
            <button
              type='button'
              onClick={handleSignOut}
              title='Sign out'
              aria-label='Sign out'
              className='flex size-9 items-center justify-center rounded-xl text-rose-500 transition hover:bg-rose-500/10'
            >
              <LogOut className='size-4.5' />
            </button>
          </div>
        ) : (
          <div className='flex items-center gap-3 rounded-2xl border border-white/60 bg-white/55 p-2.5 dark:border-white/10 dark:bg-white/5'>
            <Link href='/account/settings' className='relative size-9 shrink-0 overflow-hidden rounded-full bg-primary text-primary-foreground'>
              {avatarSrc ? (
                <Image src={avatarSrc} alt={user.name} width={36} height={36} className='size-9 object-cover' />
              ) : (
                <span className='flex size-full items-center justify-center text-xs font-bold'>{initials(user.name)}</span>
              )}
            </Link>
            <div className='min-w-0 flex-1'>
              <p className='truncate text-sm font-semibold'>{user.name}</p>
              <p className='truncate text-[0.7rem] text-muted-foreground'>{roleLabel}</p>
            </div>
            <button
              type='button'
              onClick={handleSignOut}
              title='Sign out'
              aria-label='Sign out'
              className='flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-rose-500/10 hover:text-rose-500'
            >
              <LogOut className='size-4' />
            </button>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className='dash-theme min-h-screen text-foreground'>
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 hidden border-r border-white/60 bg-white/72 backdrop-blur-2xl transition-[width] duration-300 lg:block dark:border-white/10 dark:bg-[#0f1714]/72',
          collapsed ? 'w-[86px]' : 'w-[272px]'
        )}
      >
        {sidebarBody(false)}
      </aside>

      {mobileOpen ? (
        <div className='fixed inset-0 z-50 lg:hidden'>
          <button
            type='button'
            aria-label='Close navigation overlay'
            onClick={() => setMobileOpen(false)}
            className='absolute inset-0 bg-slate-950/40 backdrop-blur-sm'
          />
          <aside className='absolute inset-y-0 left-0 w-[280px] border-r border-white/60 bg-white/90 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0f1714]/95'>
            {sidebarBody(true)}
          </aside>
        </div>
      ) : null}

      <div className={cn('flex min-h-screen flex-col transition-[padding] duration-300', sidebarWidth)}>
        <header className='sticky top-0 z-30 flex h-[72px] shrink-0 items-center gap-3 border-b border-white/55 bg-white/65 px-4 backdrop-blur-2xl sm:px-6 dark:border-white/10 dark:bg-[#101815]/65'>
          <button
            type='button'
            onClick={() => setMobileOpen(true)}
            aria-label='Open navigation'
            className='flex size-10 items-center justify-center rounded-xl border border-white/60 bg-white/60 text-foreground transition hover:border-primary/30 hover:text-primary lg:hidden dark:border-white/10 dark:bg-white/5'
          >
            <Menu className='size-5' />
          </button>

          <form onSubmit={submitSearch} className='mx-auto hidden w-full max-w-md sm:block'>
            <div className='relative'>
              <Search className='pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground' />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={isAdmin ? 'Search properties, pages, users…' : 'Search properties…'}
                aria-label='Search dashboard'
                className='h-10 w-full rounded-full border border-white/70 bg-white/70 pr-16 pl-10 text-sm text-foreground shadow-xs outline-none backdrop-blur-md transition placeholder:text-muted-foreground/75 focus:border-primary/50 focus:ring-3 focus:ring-primary/15 dark:border-white/10 dark:bg-white/5'
              />
              <kbd className='pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md border border-foreground/10 bg-foreground/5 px-1.5 py-0.5 text-[0.65rem] font-semibold text-muted-foreground'>
                ⌘K
              </kbd>
            </div>
          </form>

          <div className='ml-auto flex items-center gap-2'>
            <ModeToggle className='size-10' />

            {isAdmin ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type='button'
                      aria-label='Notifications'
                      className='relative flex size-10 items-center justify-center rounded-xl text-foreground/75 transition hover:bg-primary/10 hover:text-primary'
                    >
                      <Bell className='size-[1.15rem]' />
                      {pendingCount > 0 ? (
                        <span className='absolute top-1 right-1 flex size-4.5 items-center justify-center rounded-full bg-primary text-[0.6rem] font-bold text-primary-foreground'>
                          {pendingCount > 9 ? '9+' : pendingCount}
                        </span>
                      ) : null}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end' className='glass-strong w-80 rounded-2xl border-white/50 p-1.5 dark:border-white/10'>
                    <DropdownMenuLabel className='flex items-center justify-between'>
                      Notifications
                      <span className='rounded-full bg-primary/12 px-2 py-0.5 text-[0.62rem] font-bold text-primary'>
                        {pendingCount} pending
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {(stats?.pendingList ?? []).slice(0, 4).map((item) => (
                      <DropdownMenuItem key={item.id} asChild className='cursor-pointer rounded-xl px-2.5 py-2'>
                        <Link href='/admin/properties?moderation=pending'>
                          <span className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300'>
                            <Building2 className='size-4' />
                          </span>
                          <span className='min-w-0 flex-1'>
                            <span className='block truncate text-sm font-semibold'>{item.name}</span>
                            <span className='block text-xs text-muted-foreground'>
                              Awaiting review · {formatRelative(item.createdAt)}
                            </span>
                          </span>
                        </Link>
                      </DropdownMenuItem>
                    ))}
                    {pendingCount === 0 ? (
                      <p className='px-2.5 py-4 text-center text-xs text-muted-foreground'>You are all caught up.</p>
                    ) : null}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className='cursor-pointer justify-center rounded-xl px-2.5 py-2 text-xs font-semibold text-primary'>
                      <Link href='/admin/properties?moderation=pending'>View moderation queue</Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type='button'
                      aria-label='Inbox'
                      className='relative flex size-10 items-center justify-center rounded-xl text-foreground/75 transition hover:bg-primary/10 hover:text-primary'
                    >
                      <Mail className='size-[1.15rem]' />
                      {inboxCount > 0 ? (
                        <span className='absolute top-1 right-1 flex size-4.5 items-center justify-center rounded-full bg-amber-500 text-[0.6rem] font-bold text-white'>
                          {inboxCount > 9 ? '9+' : inboxCount}
                        </span>
                      ) : null}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end' className='glass-strong w-64 rounded-2xl border-white/50 p-1.5 dark:border-white/10'>
                    <DropdownMenuLabel>Inbox</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className='cursor-pointer rounded-xl px-2.5 py-2'>
                      <Link href='/admin#inbox'>
                        <span className='flex size-8 items-center justify-center rounded-lg bg-primary/12 text-primary'>
                          <Mail className='size-4' />
                        </span>
                        <span className='flex-1 text-sm'>Messages</span>
                        <span className='text-xs font-bold text-muted-foreground'>{stats?.totalMessages ?? 0}</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className='cursor-pointer rounded-xl px-2.5 py-2'>
                      <Link href='/admin#inbox'>
                        <span className='flex size-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-300'>
                          <Users className='size-4' />
                        </span>
                        <span className='flex-1 text-sm'>Consultations</span>
                        <span className='text-xs font-bold text-muted-foreground'>{stats?.totalConsultations ?? 0}</span>
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : null}

            {canManageListings ? (
              <Link
                href='/account/properties/new'
                aria-label='Add property'
                title='Add property'
                className='flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/35 transition hover:-translate-y-0.5 hover:bg-primary/90'
              >
                <PlusCircle className='size-5' />
              </Link>
            ) : null}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type='button'
                  className='flex items-center gap-2 rounded-full border border-white/60 bg-white/60 py-1 pr-2 pl-1 transition hover:border-primary/30 dark:border-white/10 dark:bg-white/5'
                >
                  <span className='relative size-8 shrink-0 overflow-hidden rounded-full bg-primary text-primary-foreground'>
                    {avatarSrc ? (
                      <Image src={avatarSrc} alt={user.name} width={32} height={32} className='size-8 object-cover' />
                    ) : (
                      <span className='flex size-full items-center justify-center text-[0.68rem] font-bold'>
                        {initials(user.name)}
                      </span>
                    )}
                  </span>
                  <span className='hidden max-w-28 truncate text-sm font-semibold md:block'>{user.name}</span>
                  <ChevronDown className='size-4 text-muted-foreground' />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='glass-strong w-60 rounded-2xl border-white/50 p-1.5 dark:border-white/10'>
                <DropdownMenuLabel className='flex flex-col gap-0.5'>
                  <span className='truncate text-sm font-semibold text-foreground'>{user.name}</span>
                  <span className='truncate text-xs font-normal text-muted-foreground'>{user.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'>
                  <Link href='/account/dashboard'>
                    <LayoutDashboard className='size-4 text-muted-foreground' />
                    My dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'>
                  <Link href='/account/settings'>
                    <Settings className='size-4 text-muted-foreground' />
                    Account settings
                  </Link>
                </DropdownMenuItem>
                {isAdmin ? (
                  <DropdownMenuItem asChild className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'>
                    <Link href='/admin'>
                      <ShieldCheck className='size-4 text-muted-foreground' />
                      Admin dashboard
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem asChild className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'>
                  <Link href='/'>
                    <Building2 className='size-4 text-muted-foreground' />
                    Public website
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  variant='destructive'
                  className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'
                >
                  <LogOut className='size-4' />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className='flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8'>
          <div className='mx-auto w-full max-w-[1400px]'>{children}</div>
        </main>
      </div>
    </div>
  )
}
