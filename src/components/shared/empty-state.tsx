import { cn } from '@/lib/utils'

export function EmptyState({
  icon,
  title,
  description,
  action,
  className
}: {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('glass flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center', className)}>
      {icon ? (
        <div className='mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-[#a9bcff]'>
          {icon}
        </div>
      ) : null}
      <h3 className='font-heading text-xl font-semibold'>{title}</h3>
      {description ? <p className='mt-2 max-w-md text-sm leading-relaxed text-muted-foreground'>{description}</p> : null}
      {action ? <div className='mt-6'>{action}</div> : null}
    </div>
  )
}

export function StatusBadge({ moderation, published }: { moderation: string; published?: boolean }) {
  const styles =
    moderation === 'approved'
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
      : moderation === 'rejected'
        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25'
        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25'

  const label = moderation === 'approved' ? 'Approved' : moderation === 'rejected' ? 'Rejected' : 'Pending review'

  return (
    <span className='inline-flex flex-wrap items-center gap-1.5'>
      <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold', styles)}>
        <span className='size-1.5 rounded-full bg-current' />
        {label}
      </span>
      {published === false ? (
        <span className='inline-flex items-center rounded-full border border-foreground/15 bg-foreground/5 px-2.5 py-1 text-[0.68rem] font-semibold text-muted-foreground'>
          Draft
        </span>
      ) : null}
    </span>
  )
}
