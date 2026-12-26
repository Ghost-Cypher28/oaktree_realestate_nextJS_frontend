'use client'

import Link from 'next/link'
import { ChevronDown } from 'lucide-react'

// import { SettingsNav } from '@/components/admin/settings-nav'
import { PageHeader } from '@/components/dashboard/ui'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

export const SETTINGS_GROUPS = [
  { label: 'General', href: '/admin/settings/general' },
  { label: 'Currencies', href: '/admin/settings/currencies' },
  { label: 'Email', href: '/admin/settings/email' },
  { label: 'Languages', href: '/admin/settings/languages' },
  { label: 'Permalink', href: '/admin/settings/permalink' },
  { label: 'Social Login', href: '/admin/settings/social-login' },
  { label: 'API Settings', href: '/admin/settings/api' }
]

export function SettingsHeader({
  title,
  description,
  actions
}: {
  title: string
  description: string
  actions?: React.ReactNode
}) {
  return (
    <>
      <PageHeader
        eyebrow='Settings'
        title={title}
        description={description}
        actions={
          <div className='flex items-center gap-2'>
            {actions}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='outline' className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'>
                  Settings
                  <ChevronDown className='size-4 opacity-60' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-48 rounded-xl'>
                {SETTINGS_GROUPS.map((group) => (
                  <DropdownMenuItem key={group.href} asChild>
                    <Link href={group.href}>{group.label}</Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        }
      />
      {/* <SettingsNav /> */}
    </>
  )
}
