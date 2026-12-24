'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function PageHeader({
  eyebrow,
  title,
  description,
  actions
}: {
  eyebrow?: string
  title: string
  description?: string
  actions?: React.ReactNode
}) {
  return (
    <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
      <div className='min-w-0'>
        {eyebrow ? (
          <span className='text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase'>{eyebrow}</span>
        ) : null}
        <h1 className='font-heading mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl'>{title}</h1>
        {description ? <p className='mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground'>{description}</p> : null}
      </div>
      {actions ? <div className='flex shrink-0 flex-wrap items-center gap-2'>{actions}</div> : null}
    </div>
  )
}

export function DashPanel({
  children,
  className,
  ...props
}: React.ComponentProps<'section'>) {
  return (
    <section className={cn('glass rounded-3xl', className)} {...props}>
      {children}
    </section>
  )
}

export function Pagination({
  page,
  lastPage,
  total,
  onChange
}: {
  page: number
  lastPage: number
  total?: number
  onChange: (page: number) => void
}) {
  if (lastPage <= 1) return null

  return (
    <div className='flex flex-wrap items-center justify-between gap-3 pt-1'>
      <p className='text-xs text-muted-foreground'>
        Page {page} of {lastPage}
        {typeof total === 'number' ? ` · ${total} total` : ''}
      </p>
      <div className='flex items-center gap-2'>
        <Button
          variant='outline'
          size='sm'
          disabled={page <= 1}
          onClick={() => onChange(Math.max(1, page - 1))}
          className='rounded-xl'
        >
          <ChevronLeft className='size-4' />
          Previous
        </Button>
        <Button
          variant='outline'
          size='sm'
          disabled={page >= lastPage}
          onClick={() => onChange(Math.min(lastPage, page + 1))}
          className='rounded-xl'
        >
          Next
          <ChevronRight className='size-4' />
        </Button>
      </div>
    </div>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
}) {
  return (
    <label className={cn('flex items-start justify-between gap-3', disabled ? 'opacity-60' : 'cursor-pointer')}>
      {label || description ? (
        <span className='min-w-0'>
          {label ? <span className='block text-sm font-semibold'>{label}</span> : null}
          {description ? <span className='mt-0.5 block text-xs text-muted-foreground'>{description}</span> : null}
        </span>
      ) : null}
      <button
        type='button'
        role='switch'
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full border transition-colors',
          checked ? 'border-primary bg-primary' : 'border-foreground/15 bg-foreground/10'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-4.5 rounded-full bg-white shadow-sm transition-transform',
            checked && 'translate-x-5'
          )}
        />
      </button>
    </label>
  )
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

export function formatUptime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const days = Math.floor(s / 86400)
  const hours = Math.floor((s % 86400) / 3600)
  const minutes = Math.floor((s % 3600) / 60)
  const parts: string[] = []
  if (days > 0) parts.push(`${days}d`)
  if (hours > 0) parts.push(`${hours}h`)
  parts.push(`${minutes}m`)
  return parts.join(' ')
}
