'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Plus, Settings, ShieldCheck, Sparkles } from 'lucide-react'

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
import { initials } from '@/lib/format'
import { FALLBACK_SETTINGS, NAV_LINKS } from '@/lib/site-config'
import type { SiteSettings } from '@/lib/types'
import { cn } from '@/lib/utils'

export function Header({ settings }: { settings: SiteSettings | null }) {
  const s = settings ?? FALLBACK_SETTINGS
  const pathname = usePathname()
  const router = useRouter()
  const { user, loading, logout, isAdmin } = useAuth()
  const wishlist = useWishlist()
  const { toast } = useToast()

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))

  function onLogout() {
    logout()
    toast('You have been signed out.', 'info')
    router.push('/')
  }

  return (
    <header className='relative z-50'>
      <div className='bg-[#252c41] text-[0.8rem] text-slate-300'>
        <div className='mx-auto flex h-10 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center gap-5'>
            <a href={`tel:${s.hotline}`} className='transition hover:text-white'>
              <span className='text-slate-500'>Call us:</span> <span className='font-medium'>{s.hotline}</span>
            </a>
            <a href={`mailto:${s.email}`} className='hidden transition hover:text-white sm:inline'>
              <span className='text-slate-500'>Email:</span> {s.email}
            </a>
          </div>
          <div className='flex items-center gap-5'>
            <Link href='/properties?type=sale' className='hidden transition hover:text-white md:inline'>
              Buy a home
            </Link>
            <Link href='/properties?type=rent' className='hidden transition hover:text-white md:inline'>
              Rent a home
            </Link>
            <Link href='/register' className='inline-flex items-center gap-1.5 font-medium text-white transition hover:text-[#a9bcff]'>
              <Sparkles className='size-3.5' />
              Become an agent
            </Link>
          </div>
        </div>
      </div>

      <div className='pointer-events-none sticky top-0 z-50 px-3 pt-3 sm:px-5'>
        <nav className='glass-strong pointer-events-auto mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 rounded-2xl px-3 shadow-lg sm:px-5'>
          <Logo />

          <div className='hidden items-center gap-1 lg:flex'>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'relative rounded-xl px-3.5 py-2 text-sm font-semibold transition',
                  isActive(link.href)
                    ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-[#b8c9ff]'
                    : 'text-foreground/75 hover:bg-foreground/5 hover:text-foreground'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className='flex items-center gap-1.5 sm:gap-2'>
            <ModeToggle />

            <Link
              href='/wishlist'
              aria-label='Saved properties'
              title='Saved properties'
              className='glass-subtle relative flex size-10 items-center justify-center rounded-xl border text-foreground transition hover:bg-white/70 dark:hover:bg-white/10'
            >
              <Heart className='size-[1.1rem]' />
              {wishlist.ready && wishlist.count > 0 ? (
                <span className='absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-[0.65rem] font-bold text-primary-foreground shadow-md'>
                  {wishlist.count > 9 ? '9+' : wishlist.count}
                </span>
              ) : null}
            </Link>

            {loading ? (
              <div className='size-10 animate-pulse rounded-xl bg-foreground/10' />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type='button'
                    className='glass-subtle flex h-10 items-center gap-2 rounded-xl border pr-2 pl-1.5 text-left transition hover:bg-white/70 dark:hover:bg-white/10'
                    aria-label='Account menu'
                  >
                    <Avatar className='size-7'>
                      {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.name} /> : null}
                      <AvatarFallback className='bg-primary text-[0.65rem] font-bold text-primary-foreground'>
                        {initials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className='hidden max-w-24 truncate text-sm font-semibold xl:inline'>{user.firstName}</span>
                    <ChevronDown className='size-3.5 text-muted-foreground' />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align='end'
                  className='glass-strong w-64 rounded-2xl border-white/50 p-1.5 dark:border-white/10'
                >
                  <DropdownMenuLabel className='px-2.5 py-2'>
                    <span className='block truncate text-sm font-semibold'>{user.name}</span>
                    <span className='block truncate text-xs font-normal text-muted-foreground'>{user.email}</span>
                    <span className='mt-2 inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[0.68rem] font-semibold text-primary dark:bg-primary/20 dark:text-[#b8c9ff]'>
                      {user.credits} listing {user.credits === 1 ? 'credit' : 'credits'}
                    </span>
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
                      <Link href='/account/properties' className='rounded-xl'>
                        <Sparkles className='size-4 text-muted-foreground' />
                        My properties
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href='/account/packages' className='rounded-xl'>
                        <Plus className='size-4 text-muted-foreground' />
                        Buy credits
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
              <Button asChild variant='ghost' className='hidden h-10 rounded-xl px-4 font-semibold sm:inline-flex'>
                <Link href='/login'>Sign in</Link>
              </Button>
            )}

            <Button asChild className='hidden h-10 rounded-xl px-4 font-semibold shadow-lg shadow-primary/25 sm:inline-flex'>
              <Link href='/account/properties/new'>
                <Plus className='size-4' />
                Add Property
              </Link>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label='Open navigation menu'
                  className='glass-subtle size-10 rounded-xl border lg:hidden'
                >
                  <Menu className='size-5' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align='end'
                className='glass-strong w-72 rounded-2xl border-white/50 p-2 dark:border-white/10'
              >
                <DropdownMenuGroup>
                  {NAV_LINKS.map((link) => (
                    <DropdownMenuItem key={link.href} asChild>
                      <Link
                        href={link.href}
                        className={cn(
                          'rounded-xl py-2.5 text-sm font-semibold',
                          isActive(link.href) ? 'bg-primary/10 text-primary dark:bg-primary/20' : ''
                        )}
                      >
                        {link.label}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href='/account/properties/new' className='rounded-xl py-2.5 font-semibold'>
                    <Plus className='size-4' />
                    Add Property
                  </Link>
                </DropdownMenuItem>
                {user ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href='/account/dashboard' className='rounded-xl py-2.5'>
                        <LayoutDashboard className='size-4' />
                        Dashboard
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
                        Become an agent
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </nav>
      </div>
    </header>
  )
}
