'use client'

import { useEffect, useState } from 'react'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import { glassField, glassTextarea } from '@/lib/styles'
import type { ApiMessage } from '@/lib/types'

export function AgentContactForm({ agentId, agentName }: { agentId: number; agentName: string }) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) return

    setName((current) => current || user.name)
    setEmail((current) => current || user.email)
    setPhone((current) => current || user.phone || '')
  }, [user])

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
          subject: subject.trim() || `General inquiry for ${agentName}`,
          message: message.trim(),
          agentId
        }
      })
      toast(response.message || 'Your message has been sent.')
      setMessage('')
      setSubject('')
    } catch (error) {
      toast(getApiErrorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className='space-y-3'>
      <h3 className='font-heading text-base font-semibold'>Message {agentName.split(' ')[0]}</h3>
      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-1'>
        <Input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder='Your full name'
          aria-label='Full name'
          className={glassField}
        />
        <Input
          type='email'
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder='Email address'
          aria-label='Email address'
          className={glassField}
        />
      </div>
      <Input
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        placeholder='Phone (optional)'
        aria-label='Phone'
        className={glassField}
      />
      <Input
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
        placeholder='Subject (optional)'
        aria-label='Subject'
        className={glassField}
      />
      <Textarea
        required
        rows={4}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder={`Hi ${agentName.split(' ')[0]}, I would love to talk about…`}
        aria-label='Message'
        className={glassTextarea}
      />
      <Button type='submit' disabled={loading} className='h-11 w-full rounded-xl font-semibold shadow-lg shadow-primary/25'>
        {loading ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  )
}
