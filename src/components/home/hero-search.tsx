'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MapPin, Search } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { buildQuery } from '@/lib/api'
import type { City } from '@/lib/types'
import { cn } from '@/lib/utils'

const TYPES = [
  { value: 'sale', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
  { value: '', label: 'All' }
] as const

export function HeroSearch({ cities }: { cities: City[] }) {
  const router = useRouter()
  const [keyword, setKeyword] = useState('')
  const [type, setType] = useState<string>('sale')
  const [city, setCity] = useState('')

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    const query = buildQuery({
      keyword: keyword.trim() || undefined,
      type: type || undefined,
      city: city || undefined
    })
    router.push(query ? `/properties?${query}` : '/properties')
  }

  return (
    <form onSubmit={onSubmit} className='glass-strong rounded-[1.75rem] p-3 shadow-2xl sm:p-4'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-1 pb-3'>
        <div className='glass-subtle inline-flex rounded-xl border p-1 dark:border-white/10'>
          {TYPES.map((option) => (
            <button
              key={option.value || 'all'}
              type='button'
              onClick={() => setType(option.value)}
              className={cn(
                'rounded-lg px-4 py-1.5 text-xs font-bold tracking-wide uppercase transition',
                type === option.value
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <span className='hidden text-xs font-medium text-muted-foreground sm:inline'>
          Search {cities.length || '12'}+ cities across the country
        </span>
      </div>

      <div className='grid gap-2.5 md:grid-cols-[1.4fr_1fr_auto]'>
        <div className='relative'>
          <Search className='pointer-events-none absolute top-1/2 left-3.5 size-[1.1rem] -translate-y-1/2 text-primary/80' />
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder='City, address, property name…'
            aria-label='Search keyword'
            className='h-12 w-full rounded-xl border border-white/70 bg-white/70 pr-3 pl-10 text-sm text-foreground shadow-xs outline-none backdrop-blur-md transition placeholder:text-muted-foreground/70 focus:border-primary/60 focus:ring-3 focus:ring-primary/20 dark:border-white/10 dark:bg-white/5'
          />
        </div>

        <div className='relative'>
          <MapPin className='pointer-events-none absolute top-1/2 left-3.5 size-[1.1rem] -translate-y-1/2 text-primary/80' />
          <select
            value={city}
            onChange={(event) => setCity(event.target.value)}
            aria-label='City'
            className='glass-select h-12 w-full rounded-xl border border-white/70 bg-white/70 pr-9 pl-10 text-sm text-foreground shadow-xs outline-none backdrop-blur-md transition focus:border-primary/60 focus:ring-3 focus:ring-primary/20 dark:border-white/10 dark:bg-white/5'
          >
            <option value=''>Any location</option>
            {cities.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
                {item.stateAbbreviation ? `, ${item.stateAbbreviation}` : ''}
              </option>
            ))}
          </select>
        </div>

        <Button type='submit' className='h-12 rounded-xl px-7 text-sm font-semibold shadow-lg shadow-primary/25'>
          <Search className='size-4' />
          Search
        </Button>
      </div>
    </form>
  )
}
