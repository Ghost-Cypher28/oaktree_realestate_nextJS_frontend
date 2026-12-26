'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Building2, ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Settings, ShieldCheck, Sparkles } from 'lucide-react'

import { Logo } from '@/components/layout/logo'
import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { useWishlist } from '@/components/providers/wishlist-provider'
import { ModeToggle } from '@/components/theme/mode-toggle'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { mediaUrl } from '@/lib/api'
import { initials } from '@/lib/format'
import { FALLBACK_SETTINGS, NAV_LINKS } from '@/lib/site-config'
import type { DevelopmentPage, SiteSettings } from '@/lib/types'
import { cn } from '@/lib/utils'

type HeaderNavItem = { href: string; label: string; children?: DevelopmentPage[] }

export function Header({
  settings,
  developmentPages = []
}: {
  settings: SiteSettings | null
  developmentPages?: DevelopmentPage[]
}) {
  const s = settings ?? FALLBACK_SETTINGS
  const pathname = usePathname()
  const router = useRouter()
  const { user, loading, logout, isAdmin } = useAuth()
  const wishlist = useWishlist()
  const { toast } = useToast()

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))
  const isHome = pathname === '/'
  const mutedTopbar = isHome ? 'text-white/55' : 'text-emerald-100/55'
  const glassControl = isHome
    ? 'glass-header text-white hover:bg-white/15'
    : 'glass-subtle text-foreground hover:bg-white/70 dark:hover:bg-white/10'

  const navItems: HeaderNavItem[] = []
  for (const link of NAV_LINKS) {
    navItems.push({ href: link.href, label: link.label })
    if (link.href === '/properties') {
      navItems.push({ href: '/pages/our-development', label: 'Our Development', children: developmentPages })
    }
  }

  const developmentActive =
    isActive('/pages/our-development') || developmentPages.some((page) => pathname === `/pages/${page.slug}`)

  const navLinkClass = (active: boolean) =>
    cn(
      'relative rounded-xl px-3.5 py-2 text-sm font-semibold transition',
      active
        ? isHome
          ? 'bg-white/20 text-white'
          : 'bg-primary/10 text-primary dark:bg-primary/20'
        : isHome
          ? 'text-white/80 hover:bg-white/10 hover:text-white'
          : 'text-foreground/75 hover:bg-foreground/5 hover:text-foreground'
    )

  function onLogout() {
    logout()
    toast('You have been signed out.', 'info')
    router.push('/')
  }

  return (
    <header className={cn('z-50', isHome ? 'absolute inset-x-0 top-0' : 'relative')}>
      <div
        className={cn(
          'text-[0.8rem]',
          isHome
            ? 'border-b border-white/10 bg-[#04180f]/40 text-white/80 backdrop-blur-md'
            : 'bg-[var(--topbar)] text-emerald-50/75'
        )}
      >
        <div className='mx-auto flex h-10 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center gap-5'>
            <a href={`tel:${s.hotline}`} className='transition hover:text-white'>
              <span className={mutedTopbar}>Call us:</span> <span className='font-medium'>{s.hotline}</span>
            </a>
            <a href={`mailto:${s.email}`} className='hidden transition hover:text-white sm:inline'>
              <span className={mutedTopbar}>Email:</span> {s.email}
            </a>
          </div>
          <div className='flex items-center gap-5'>
            <Link href='/properties?type=sale' className='hidden transition hover:text-white md:inline'>
              Buy a home
            </Link>
            <Link href='/properties?type=rent' className='hidden transition hover:text-white md:inline'>
              Rent a home
            </Link>
            <Link href='/contact' className='inline-flex items-center gap-1.5 font-medium text-white transition hover:text-[#9df5c9]'>
              <Sparkles className='size-3.5' />
              Book a viewing
            </Link>
          </div>
        </div>
      </div>

      <div className={cn('pointer-events-none z-50 px-3 pt-3 sm:px-5', isHome ? '' : 'sticky top-0')}>
        <nav
          className={cn(
            'pointer-events-auto mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 rounded-2xl px-3 shadow-lg sm:px-5',
            isHome ? 'glass-header text-white' : 'glass-strong'
          )}
        >
          <Logo light={isHome} />

          <div className='hidden items-center gap-1 lg:flex'>
            {navItems.map((item) => {
              const childPages = item.children ?? []

              if (childPages.length > 0) {
                return (
                  <DropdownMenu key={item.label}>
                    <DropdownMenuTrigger asChild>
                      <button
                        type='button'
                        className={cn(navLinkClass(developmentActive), 'inline-flex items-center gap-1')}
                      >
                        {item.label}
                        <ChevronDown className={cn('size-3.5', isHome ? 'text-white/70' : 'text-muted-foreground')} />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align='start'
                      className='glass-strong w-72 rounded-2xl border-white/50 p-1.5 dark:border-white/10'
                    >
                      {childPages.map((page) => (
                        <DropdownMenuItem key={page.slug} asChild>
                          <Link href={`/pages/${page.slug}`} className='rounded-xl'>
                            <span className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary dark:bg-primary/20'>
                              <Building2 className='size-4' />
                            </span>
                            <span className='min-w-0'>
                              <span className='block truncate text-sm font-semibold'>{page.title}</span>
                              {page.description ? (
                                <span className='block truncate text-[0.68rem] text-muted-foreground'>
                                  {page.description}
                                </span>
                              ) : null}
                            </span>
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )
              }

              return (
                <Link key={item.href} href={item.href} className={navLinkClass(isActive(item.href))}>
                  {item.label}
                </Link>
              )
            })}
          </div>

          <div className='flex items-center gap-1.5 sm:gap-2'>
            <ModeToggle tone={isHome ? 'overlay' : 'default'} />

            <Link
              href='/wishlist'
              aria-label='Saved properties'
              title='Saved properties'
              className={cn('relative flex size-10 items-center justify-center rounded-xl border transition', glassControl)}
            >
              <Heart className='size-[1.1rem]' />
              {wishlist.ready && wishlist.count > 0 ? (
                <span className='absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-[0.65rem] font-bold text-primary-foreground shadow-md'>
                  {wishlist.count > 9 ? '9+' : wishlist.count}
                </span>
              ) : null}
            </Link>

            {/* {loading ? (
              <div className={cn('size-10 animate-pulse rounded-xl', isHome ? 'bg-white/20' : 'bg-foreground/10')} />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type='button'
                    className={cn('flex h-10 items-center gap-2 rounded-xl border pr-2 pl-1.5 text-left transition', glassControl)}
                    aria-label='Account menu'
                  >
                    <Avatar className='size-7'>
                      {user.avatarUrl ? <AvatarImage src={mediaUrl(user.avatarUrl) ?? user.avatarUrl} alt={user.name} /> : null}
                      <AvatarFallback className='bg-primary text-[0.65rem] font-bold text-primary-foreground'>
                        {initials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className='hidden max-w-24 truncate text-sm font-semibold xl:inline'>{user.firstName}</span>
                    <ChevronDown className={cn('size-3.5', isHome ? 'text-white/70' : 'text-muted-foreground')} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align='end'
                  className='glass-strong w-64 rounded-2xl border-white/50 p-1.5 dark:border-white/10'
                >
                  <DropdownMenuLabel className='px-2.5 py-2'>
                    <span className='block truncate text-sm font-semibold'>{user.name}</span>
                    <span className='block truncate text-xs font-normal text-muted-foreground'>{user.email}</span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild>
                      <Link href='/account/dashboard' className='rounded-xl'>
                        <LayoutDashboard className='size-4 text-muted-foreground' />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href='/wishlist' className='rounded-xl'>
                        <Heart className='size-4 text-muted-foreground' />
                        Saved homes
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href='/account/settings' className='rounded-xl'>
                        <Settings className='size-4 text-muted-foreground' />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    {isAdmin ? (
                      <DropdownMenuItem asChild>
                        <Link href='/admin' className='rounded-xl'>
                          <ShieldCheck className='size-4 text-muted-foreground' />
                          Admin panel
                        </Link>
                      </DropdownMenuItem>
                    ) : null}
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout} className='rounded-xl text-destructive focus:text-destructive'>
                    <LogOut className='size-4' />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                asChild
                variant='ghost'
                className={cn('hidden h-10 rounded-xl px-4 font-semibold sm:inline-flex', isHome && 'text-white hover:bg-white/15 hover:text-white')}
              >
                <Link href='/login'>Sign in</Link> 
              </Button>
            )} */}

            <Button asChild className='hidden h-10 rounded-xl px-4 font-semibold shadow-lg shadow-primary/25 sm:inline-flex'>
              <Link href='/properties'>
                <Building2 className='size-4' />
                Find a home
              </Link>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label='Open navigation menu'
                  className={cn('size-10 rounded-xl border lg:hidden', glassControl)}
                >
                  <Menu className='size-5' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align='end'
                className='glass-strong w-72 rounded-2xl border-white/50 p-2 dark:border-white/10'
              >
                <DropdownMenuGroup>
                  {navItems.map((item) => {
                    const childPages = item.children ?? []

                    if (childPages.length > 0) {
                      return (
                        <div key={item.label}>
                          <div className='px-2.5 pt-2.5 pb-1 text-[0.65rem] font-bold tracking-wider text-muted-foreground uppercase'>
                            {item.label}
                          </div>
                          {childPages.map((page) => (
                            <DropdownMenuItem key={page.slug} asChild>
                              <Link href={`/pages/${page.slug}`} className='rounded-xl py-2 pl-4 text-sm font-medium'>
                                <Building2 className='size-4 text-muted-foreground' />
                                {page.title}
                              </Link>
                            </DropdownMenuItem>
                          ))}
                        </div>
                      )
                    }

                    return (
                      <DropdownMenuItem key={item.href} asChild>
                        <Link
                          href={item.href}
                          className={cn(
                            'rounded-xl py-2.5 text-sm font-semibold',
                            isActive(item.href) ? 'bg-primary/10 text-primary dark:bg-primary/20' : ''
                          )}
                        >
                          {item.label}
                        </Link>
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href='/properties' className='rounded-xl py-2.5 font-semibold'>
                    <Building2 className='size-4' />
                    Find a home
                  </Link>
                </DropdownMenuItem>
                {/* {user ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href='/account/dashboard' className='rounded-xl py-2.5'>
                        <LayoutDashboard className='size-4' />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href='/wishlist' className='rounded-xl py-2.5'>
                        <Heart className='size-4' />
                        Saved homes
                      </Link>
                    </DropdownMenuItem>
                    {isAdmin ? (
                      <DropdownMenuItem asChild>
                        <Link href='/admin' className='rounded-xl py-2.5'>
                          <ShieldCheck className='size-4' />
                          Admin panel
                        </Link>
                      </DropdownMenuItem>
                    ) : null}
                    <DropdownMenuItem onClick={onLogout} className='rounded-xl py-2.5 text-destructive'>
                      <LogOut className='size-4' />
                      Sign out
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href='/login' className='rounded-xl py-2.5 font-semibold'>
                        Sign in
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href='/register' className='rounded-xl py-2.5'>
                        Create an account
                      </Link>
                    </DropdownMenuItem>
                  </>
                )} */}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </nav>
      </div>
    </header>
  )
}
