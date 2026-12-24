import type { Metadata } from 'next'
import Link from 'next/link'
import { UserSearch } from 'lucide-react'

import { AgentCard } from '@/components/shared/agent-card'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHero } from '@/components/shared/page-hero'
import { Button } from '@/components/ui/button'
import { serverGet } from '@/lib/api'
import type { Agent } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Our team',
  description: 'Meet the in-house real-estate specialists behind OakTree Estates.'
}

export default async function AgentsPage() {
  const agents = (await serverGet<Agent[]>('/api/agents')) ?? []

  return (
    <>
      <PageHero
        eyebrow='Our in-house team'
        title='The people behind your next move'
        description='Our in-house team pairs deep neighbourhood knowledge with a calm, clear process from first viewing to closing day.'
        crumbs={[{ label: 'Our team' }]}
      />

      <div className='mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8'>
        {agents.length === 0 ? (
          <EmptyState
            icon={<UserSearch className='size-7' />}
            title='Our team profiles are coming soon'
            description='In-house team profiles will appear here shortly.'
          />
        ) : (
          <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {agents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        )}

        <div className='glass relative mt-14 overflow-hidden rounded-3xl p-8 sm:p-10'>
          <div className='pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-primary/20 blur-3xl' />
          <div className='relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center'>
            <div>
              <span className='text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase'>
                Here to help
              </span>
              <h2 className='font-heading mt-2 text-2xl font-semibold sm:text-3xl'>Questions about a property or the buying process?</h2>
              <p className='mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground'>
                Talk directly with OakTree’s in-house team. We can arrange viewings, answer neighbourhood questions
                and guide you from first offer to handover.
              </p>
            </div>
            <Button asChild size='lg' className='h-12 shrink-0 rounded-xl px-7 font-semibold shadow-lg shadow-primary/25'>
              <Link href='/contact'>Talk to our team</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
