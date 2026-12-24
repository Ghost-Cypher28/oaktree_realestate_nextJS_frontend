'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Mail, Phone } from 'lucide-react'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { apiFetch, getApiErrorMessage, mediaUrl } from '@/lib/api'
import { initials } from '@/lib/format'
import { glassField, glassTextarea } from '@/lib/styles'
import type { Agent, ApiMessage } from '@/lib/types'

export function PropertyContactCard({
  propertyId,
  propertyName,
  agent
}: {
  propertyId: number
  propertyName: string
  agent?: Agent | null
}) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) return

    setName((current) => current || user.name)
    setEmail((current) => current || user.email)
    setPhone((current) => current || user.phone || '')
  }, [user])

  useEffect(() => {
    setMessage(
      `Hi${agent ? ` ${agent.name.split(' ')[0]}` : ''}, I'm interested in ${propertyName}. Could you share more details or arrange a viewing?`
    )
  }, [agent, propertyName])

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)

    try {
      const response = await apiFetch<ApiMessage>('/api/consultations', {
        method: 'POST',
        token: null,
        body: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          subject: `Consultation request: ${propertyName}`,
          message: message.trim(),
          propertyId,
          agentId: agent?.id
        }
      })
      toast(response.message || 'Your consultation request has been sent.')
      setMessage('')
    } catch (error) {
      toast(getApiErrorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='glass rounded-3xl p-6'>
      {agent ? (
        <>
          <div className='flex items-center gap-3.5'>
            <Avatar className='size-16 ring-3 ring-white/70 dark:ring-white/10'>
              {agent.avatarUrl ? <AvatarImage src={mediaUrl(agent.avatarUrl) ?? agent.avatarUrl} alt={agent.name} /> : null}
              <AvatarFallback className='font-heading bg-primary/15 text-lg font-bold text-primary'>
                {initials(agent.name)}
              </AvatarFallback>
            </Avatar>
            <div className='min-w-0'>
              <p className='text-xs font-bold tracking-[0.16em] text-primary uppercase'>
                Your listing agent
              </p>
              <h3 className='font-heading mt-1 truncate text-lg font-semibold'>{agent.name}</h3>
              <p className='text-xs text-muted-foreground'>{agent.propertiesCount} active listings</p>
            </div>
          </div>

          {agent.description ? (
            <p className='mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground'>{agent.description}</p>
          ) : null}

          <div className='mt-4 space-y-2 text-sm'>
            {agent.phone ? (
              <a
                href={`tel:${agent.phone}`}
                className='glass-subtle flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition hover:text-primary dark:border-white/10'
              >
                <Phone className='size-4 text-primary' />
                <span className='truncate'>{agent.phone}</span>
              </a>
            ) : null}
            <a
              href={`mailto:${agent.email}`}
              className='glass-subtle flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition hover:text-primary dark:border-white/10'
            >
              <Mail className='size-4 shrink-0 text-primary' />
              <span className='truncate'>{agent.email}</span>
            </a>
          </div>

          <Button
            asChild
            variant='outline'
            className='mt-4 h-10 w-full rounded-xl border-white/70 bg-white/50 font-semibold backdrop-blur-md dark:border-white/10 dark:bg-white/5'
          >
            <Link href={`/agents/${agent.username}`}>
              View full profile
              <ArrowUpRight className='size-4' />
            </Link>
          </Button>
        </>
      ) : (
        <>
          <h3 className='font-heading text-lg font-semibold'>Your listing agent</h3>
          <p className='mt-1 text-sm text-muted-foreground'>Send us a note and our team will connect you shortly.</p>
        </>
      )}

      <div className='my-5 h-px bg-foreground/10' />

      <h3 className='font-heading text-base font-semibold'>Request a consultation</h3>
      <p className='mt-1 text-xs text-muted-foreground'>Fill in your details and we will get back within one business day.</p>

      <form onSubmit={onSubmit} className='mt-4 space-y-3'>
        <div>
          <label htmlFor='consult-name' className='mb-1 block text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>
            Full name
          </label>
          <Input
            id='consult-name'
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder='Your name'
            className={glassField}
          />
        </div>
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1'>
          <div>
            <label htmlFor='consult-email' className='mb-1 block text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>
              Email
            </label>
            <Input
              id='consult-email'
              type='email'
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder='you@email.com'
              className={glassField}
            />
          </div>
          <div>
            <label htmlFor='consult-phone' className='mb-1 block text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>
              Phone <span className='font-normal normal-case'>(optional)</span>
            </label>
            <Input
              id='consult-phone'
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder='+1 555 000 0000'
              className={glassField}
            />
          </div>
        </div>
        <div>
          <label htmlFor='consult-message' className='mb-1 block text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>
            Message
          </label>
          <Textarea
            id='consult-message'
            required
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className={glassTextarea}
          />
        </div>
        <Button type='submit' disabled={loading} className='h-11 w-full rounded-xl font-semibold shadow-lg shadow-primary/25'>
          {loading ? 'Sending…' : 'Send request'}
        </Button>
        <p className='text-center text-[0.68rem] leading-relaxed text-muted-foreground'>
          By submitting you agree to be contacted about this property. No spam, ever.
        </p>
      </form>
    </div>
  )
}
