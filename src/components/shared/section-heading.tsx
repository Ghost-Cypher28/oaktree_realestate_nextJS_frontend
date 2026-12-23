import { cn } from '@/lib/utils'

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  action,
  className
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  align?: 'left' | 'center'
  action?: React.ReactNode
  className?: string
}) {
  const centered = align === 'center'

  return (
    <div
      className={cn(
        'mb-10 flex flex-col gap-5',
        centered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between',
        className
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        {eyebrow ? (
          <span className='glass-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase dark:text-[#a9bcff]'>
            <span className='size-1.5 rounded-full bg-primary shadow-[0_0_10px_2px] shadow-primary/50' />
            {eyebrow}
          </span>
        ) : null}
        <h2 className='font-heading mt-3.5 text-3xl leading-[1.12] font-semibold tracking-tight sm:text-4xl'>
          {title}
        </h2>
        {description ? (
          <p className='mt-4 text-[0.975rem] leading-relaxed text-muted-foreground'>{description}</p>
        ) : null}
      </div>
      {action ? <div className='flex shrink-0 items-center gap-3'>{action}</div> : null}
    </div>
  )
}
