'use client'

import { useState } from 'react'
import { Send } from 'lucide-react'

import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import type { ApiMessage } from '@/lib/types'
import { cn } from '@/lib/utils'

export function NewsletterForm({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()

    if (!email.trim()) return

    setLoading(true)

    try {
      const response = await apiFetch<ApiMessage>('/api/newsletter', {
        method: 'POST',
        body: { email: email.trim() },
        token: null
      })
      toast(response.message || 'You are subscribed.')
      setEmail('')
    } catch (error) {
      toast(getApiErrorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className={cn('flex flex-col gap-2 sm:flex-row', className)}>
      <Input
        type='email'
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder='Enter your email address'
        aria-label='Email address'
        className={cn(
          'h-11 flex-1 rounded-xl',
          tone === 'dark'
            ? 'border-white/15 bg-white/10 text-white placeholder:text-slate-400 focus-visible:border-white/40'
            : ''
        )}
      />
      <Button
        type='submit'
        disabled={loading}
        className='h-11 shrink-0 rounded-xl px-5 font-semibold shadow-lg shadow-primary/25'
      >
        {loading ? 'Joining…' : 'Subscribe'}
        <Send className='size-4' />
      </Button>
    </form>
  )
}
