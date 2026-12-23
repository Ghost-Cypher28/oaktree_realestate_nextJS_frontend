'use client'

import { useState } from 'react'
import { Send } from 'lucide-react'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import { glassField, glassTextarea } from '@/lib/styles'
import type { ApiMessage } from '@/lib/types'

export function ContactForm() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [subject, setSubject] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)

    try {
      const response = await apiFetch<ApiMessage>('/api/contact', {
        method: 'POST',
        token: null,
        body: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          subject: subject.trim() || undefined,
          content: content.trim()
        }
      })
      toast(response.message || 'Thanks for reaching out. We will reply shortly.')
      setSubject('')
      setContent('')
    } catch (error) {
      toast(getApiErrorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className='space-y-4'>
      <div className='grid gap-4 sm:grid-cols-2'>
        <div>
          <label htmlFor='contact-name' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
            Full name
          </label>
          <Input
            id='contact-name'
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder='Your name'
            className={glassField}
          />
        </div>
        <div>
          <label htmlFor='contact-email' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
            Email address
          </label>
          <Input
            id='contact-email'
            type='email'
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder='you@email.com'
            className={glassField}
          />
        </div>
      </div>
      <div className='grid gap-4 sm:grid-cols-2'>
        <div>
          <label htmlFor='contact-phone' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
            Phone <span className='font-normal normal-case'>(optional)</span>
          </label>
          <Input
            id='contact-phone'
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder='+1 555 000 0000'
            className={glassField}
          />
        </div>
        <div>
          <label htmlFor='contact-subject' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
            Subject
          </label>
          <Input
            id='contact-subject'
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            placeholder='How can we help?'
            className={glassField}
          />
        </div>
      </div>
      <div>
        <label htmlFor='contact-message' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
          Message
        </label>
        <Textarea
          id='contact-message'
          required
          rows={6}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder='Tell us a little about what you are looking for…'
          className={glassTextarea}
        />
      </div>
      <Button type='submit' disabled={loading} size='lg' className='h-12 rounded-xl px-7 font-semibold shadow-lg shadow-primary/25'>
        {loading ? 'Sending…' : 'Send message'}
        <Send className='size-4' />
      </Button>
    </form>
  )
}
