import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Award, Building2, Mail, Phone } from 'lucide-react'

import { AgentContactForm } from '@/components/agents/agent-contact-form'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHero } from '@/components/shared/page-hero'
import { PropertyCard } from '@/components/shared/property-card'
import { SectionHeading } from '@/components/shared/section-heading'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { mediaUrl, serverGet } from '@/lib/api'
import { initials } from '@/lib/format'
import type { AgentDetail } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Agent profile'
}

export default async function AgentProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const detail = await serverGet<AgentDetail>(`/api/agents/${encodeURIComponent(username)}`)

  if (!detail) notFound()

  const { agent, properties } = detail

  return (
    <>
      <PageHero
        eyebrow='Agent profile'
        title={agent.name}
        description={
          agent.featured
            ? 'Featured OakTree agent — trusted by buyers, sellers and renters across the region.'
            : 'Your local OakTree specialist for buying, selling and renting with confidence.'
        }
        crumbs={[{ label: 'Agents', href: '/agents' }, { label: agent.name }]}
      />

      <div className='mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8'>
        <div className='grid gap-7 lg:grid-cols-[360px_minmax(0,1fr)]'>
          <aside className='space-y-6 lg:sticky lg:top-24 lg:self-start'>
            <div className='glass rounded-3xl p-6'>
              <div className='flex flex-col items-center text-center'>
                <div className='relative'>
                  <div className='absolute -inset-2 rounded-full bg-gradient-to-br from-primary/30 to-[#3fd68f]/10 blur-lg' />
                  <Avatar className='relative size-28 shadow-xl ring-4 ring-white/70 dark:ring-white/10'>
                    {agent.avatarUrl ? <AvatarImage src={mediaUrl(agent.avatarUrl) ?? agent.avatarUrl} alt={agent.name} className='object-cover' /> : null}
                    <AvatarFallback className='font-heading bg-primary/15 text-3xl font-bold text-primary'>
                      {initials(agent.name)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <h2 className='font-heading mt-4 text-2xl font-semibold'>{agent.name}</h2>
                <p className='text-xs font-bold tracking-[0.16em] text-primary uppercase'>
                  OakTree real estate agent
                </p>
                <div className='mt-3 flex flex-wrap items-center justify-center gap-2 text-xs'>
                  <span className='glass-subtle inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-semibold dark:border-white/10'>
                    <Building2 className='size-3.5 text-primary' />
                    {agent.propertiesCount} listings
                  </span>
                  {agent.featured ? (
                    <span className='inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1.5 font-semibold text-amber-700 dark:text-amber-300'>
                      <Award className='size-3.5' />
                      Top agent
                    </span>
                  ) : null}
                </div>
              </div>

              {agent.description ? (
                <p className='mt-5 text-sm leading-relaxed whitespace-pre-line text-muted-foreground'>{agent.description}</p>
              ) : null}

              <div className='mt-5 space-y-2 text-sm'>
                <a
                  href={`mailto:${agent.email}`}
                  className='glass-subtle flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition hover:text-primary dark:border-white/10'
                >
                  <Mail className='size-4 shrink-0 text-primary' />
                  <span className='truncate'>{agent.email}</span>
                </a>
                {agent.phone ? (
                  <a
                    href={`tel:${agent.phone}`}
                    className='glass-subtle flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition hover:text-primary dark:border-white/10'
                  >
                    <Phone className='size-4 text-primary' />
                    <span>{agent.phone}</span>
                  </a>
                ) : null}
              </div>

              <div className='mt-5 flex gap-2'>
                <Button asChild className='h-11 flex-1 rounded-xl font-semibold shadow-lg shadow-primary/25'>
                  <a href={`mailto:${agent.email}`}>Email agent</a>
                </Button>
                {agent.phone ? (
                  <Button
                    asChild
                    variant='outline'
                    className='h-11 rounded-xl border-white/70 bg-white/55 font-semibold backdrop-blur-md dark:border-white/10 dark:bg-white/5'
                  >
                    <a href={`tel:${agent.phone}`}>Call</a>
                  </Button>
                ) : null}
              </div>
            </div>

            <div className='glass rounded-3xl p-6'>
              <AgentContactForm agentId={agent.id} agentName={agent.name} />
            </div>
          </aside>

          <div className='min-w-0'>
            <SectionHeading
              eyebrow={`${properties.length} ${properties.length === 1 ? 'listing' : 'listings'}`}
              title={`Properties listed by ${agent.name.split(' ')[0]}`}
              description='Every live listing managed by this agent, freshly checked by our team.'
              className='mb-6'
            />

            {properties.length === 0 ? (
              <EmptyState
                title='No live listings right now'
                description={`${agent.name.split(' ')[0]} does not have any approved properties at the moment. Send a message above and they will help you find something off-market.`}
              />
            ) : (
              <div className='grid gap-6 sm:grid-cols-2'>
                {properties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
