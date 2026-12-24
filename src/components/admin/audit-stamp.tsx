'use client'

import { formatDate, formatRelative } from '@/lib/format'

export function AuditStamp({ at, by, label }: { at?: string | null; by?: string | null; label?: string }) {
  if (!at) {
    return <span className='text-xs text-muted-foreground'>—</span>
  }

  return (
    <div className='whitespace-nowrap text-xs leading-snug' title={formatRelative(at)}>
      <span className='block font-medium text-foreground/80'>
        {label ? <span className='mr-1 text-muted-foreground'>{label}</span> : null}
        {formatDate(at, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </span>
      <span className='block text-[0.68rem] text-muted-foreground'>by {by || 'system'}</span>
    </div>
  )
}
