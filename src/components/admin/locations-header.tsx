'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Globe, Map, MapPin } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/ui'
import { cn } from '@/lib/utils'

const LOCATION_TABS = [
  { href: '/admin/locations/countries', label: 'Countries', icon: Globe },
  { href: '/admin/locations/states', label: 'States', icon: Map },
  { href: '/admin/locations/cities', label: 'Cities', icon: MapPin }
]

export function LocationsHeader({
  title,
  description,
  actions
}: {
  title: string
  description: string
  actions?: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <>
      <PageHeader eyebrow='Locations' title={title} description={description} actions={actions} />
      <nav aria-label='Location sections' className='glass-subtle flex flex-wrap gap-1 rounded-2xl p-1.5'>
        {LOCATION_TABS.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`)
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
    </>
  )
}
