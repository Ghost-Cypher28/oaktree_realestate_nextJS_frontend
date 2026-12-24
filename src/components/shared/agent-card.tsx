import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Building2, Mail, Phone } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { mediaUrl } from '@/lib/api'
import { initials } from '@/lib/format'
import type { Agent } from '@/lib/types'

export function AgentCard({ agent }: { agent: Agent }) {
  return (
    <article className='glass glass-hover group relative flex h-full flex-col items-center overflow-hidden rounded-3xl p-6 text-center'>
      {agent.featured ? (
        <span className='absolute top-4 right-4 rounded-full bg-amber-400/90 px-2.5 py-1 text-[0.62rem] font-bold tracking-wider text-amber-950 uppercase'>
          Top agent
        </span>
      ) : null}
      <div className='relative'>
        <div className='absolute -inset-2 rounded-full bg-gradient-to-br from-primary/30 to-[#3fd68f]/10 blur-lg transition group-hover:opacity-100' />
        <Avatar className='relative size-24 shadow-xl ring-4 ring-white/70 dark:ring-white/10'>
          {agent.avatarUrl ? <AvatarImage src={mediaUrl(agent.avatarUrl) ?? agent.avatarUrl} alt={agent.name} className='object-cover' /> : null}
          <AvatarFallback className='font-heading bg-primary/15 text-2xl font-bold text-primary'>
            {initials(agent.name)}
          </AvatarFallback>
        </Avatar>
      </div>

      <h3 className='font-heading mt-5 text-xl font-semibold tracking-tight'>{agent.name}</h3>
      <p className='mt-1 text-xs font-semibold tracking-[0.16em] text-primary uppercase'>
        Real estate consultant
      </p>

      <p className='mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground'>
        {agent.description || 'A trusted local specialist helping buyers and sellers move with confidence.'}
      </p>

      <div className='mt-5 flex w-full items-center justify-center gap-4 text-xs text-muted-foreground'>
        <span className='inline-flex items-center gap-1.5'>
          <Building2 className='size-3.5 text-primary' />
          <strong className='font-semibold text-foreground'>{agent.propertiesCount}</strong> listings
        </span>
        {agent.phone ? (
          <span className='inline-flex items-center gap-1.5'>
            <Phone className='size-3.5 text-primary' />
            <span className='truncate'>{agent.phone}</span>
          </span>
        ) : null}
      </div>

      <Button
        asChild
        variant='outline'
        className='mt-6 h-10 w-full rounded-xl border-white/60 bg-white/50 font-semibold backdrop-blur-md transition hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10'
      >
        <Link href={`/agents/${agent.username}`}>
          View profile
          <ArrowUpRight className='size-4' />
        </Link>
      </Button>
    </article>
  )
}

export function FeaturedAgentCard({
  name,
  role,
  avatar,
  username
}: {
  name: string
  role: string
  avatar?: string | null
  username?: string
}) {
  return (
    <Link
      href={username ? `/agents/${username}` : '/agents'}
      className='glass-subtle group flex items-center gap-4 rounded-2xl p-3.5 transition hover:-translate-y-0.5 hover:bg-white/60 dark:hover:bg-white/10'
    >
      <Avatar className='size-12 ring-2 ring-white/70 dark:ring-white/10'>
        {avatar ? <Image src={mediaUrl(avatar) ?? avatar} alt={name} width={48} height={48} className='size-full object-cover' /> : null}
        <AvatarFallback className='text-xs font-bold'>{initials(name)}</AvatarFallback>
      </Avatar>
      <div className='min-w-0 flex-1'>
        <p className='truncate text-sm font-semibold'>{name}</p>
        <p className='truncate text-xs text-muted-foreground'>{role}</p>
      </div>
      <Mail className='size-4 text-muted-foreground transition group-hover:text-primary' />
    </Link>
  )
}
