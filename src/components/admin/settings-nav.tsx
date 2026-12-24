'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Coins, Code2, Globe, Link2, Mail, Palette, Share2 } from 'lucide-react'

import { cn } from '@/lib/utils'

const SETTINGS_TABS = [
  { href: '/admin/settings/general', label: 'General', icon: Palette },
  { href: '/admin/settings/currencies', label: 'Currencies', icon: Coins },
  { href: '/admin/settings/email', label: 'Email', icon: Mail },
  { href: '/admin/settings/languages', label: 'Languages', icon: Globe },
  { href: '/admin/settings/permalink', label: 'Permalink', icon: Link2 },
  { href: '/admin/settings/social-login', label: 'Social Login', icon: Share2 },
  { href: '/admin/settings/api', label: 'API Settings', icon: Code2 }
]

export function SettingsNav() {
  const pathname = usePathname()

  return (
    <nav aria-label='Settings sections' className='glass-subtle flex flex-wrap gap-1 rounded-2xl p-1.5'>
      {SETTINGS_TABS.map((tab) => {
        const active = pathname === tab.href
        const Icon = tab.icon
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition',
              active
                ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/25'
                : 'text-muted-foreground hover:bg-white/60 hover:text-foreground dark:hover:bg-white/10'
            )}
          >
            <Icon className='size-4' />
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
