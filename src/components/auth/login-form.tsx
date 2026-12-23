'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, Eye, EyeOff, LogIn } from 'lucide-react'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getApiErrorMessage } from '@/lib/api'
import { DEMO_ACCOUNTS } from '@/lib/site-config'
import { glassField } from '@/lib/styles'
import { cn } from '@/lib/utils'

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter()
  const { login } = useAuth()
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const account = await login(email.trim(), password)
      toast(`Welcome back, ${account.firstName}!`)
      router.push(next && next.startsWith('/') ? next : '/account/dashboard')
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <span className='text-[0.7rem] font-bold tracking-[0.18em] text-primary uppercase dark:text-[#a9bcff]'>
        Welcome back
      </span>
      <h1 className='font-heading mt-2 text-3xl font-semibold tracking-tight'>Sign in to OakTree</h1>
      <p className='mt-2 text-sm leading-relaxed text-muted-foreground'>
        Manage your listings, saved homes and consultation requests in one place.
      </p>

      {error ? (
        <div className='mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300'>
          <AlertCircle className='mt-0.5 size-4.5 shrink-0' />
          <span>{error}</span>
        </div>
      ) : null}

      <form onSubmit={onSubmit} className='mt-6 space-y-4'>
        <div>
          <label htmlFor='login-email' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
            Email address
          </label>
          <Input
            id='login-email'
            type='email'
            required
            autoComplete='email'
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder='you@email.com'
            className={cn(glassField, 'h-12')}
          />
        </div>
        <div>
          <label htmlFor='login-password' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
            Password
          </label>
          <div className='relative'>
            <Input
              id='login-password'
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete='current-password'
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder='••••••••'
              className={cn(glassField, 'h-12 pr-11')}
            />
            <button
              type='button'
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className='absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground transition hover:text-foreground'
            >
              {showPassword ? <EyeOff className='size-4' /> : <Eye className='size-4' />}
            </button>
          </div>
        </div>

        <Button type='submit' disabled={loading} className='h-12 w-full rounded-xl text-sm font-semibold shadow-lg shadow-primary/25'>
          {loading ? 'Signing in…' : 'Sign in'}
          <LogIn className='size-4' />
        </Button>
      </form>

      <div className='mt-7'>
        <div className='flex items-center gap-3 text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>
          <span className='h-px flex-1 bg-foreground/10' />
          Demo accounts
          <span className='h-px flex-1 bg-foreground/10' />
        </div>
        <div className='mt-3 grid gap-2 sm:grid-cols-3'>
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.label}
              type='button'
              onClick={() => {
                setEmail(account.email)
                setPassword(account.password)
                setError(null)
                toast(`${account.label} credentials filled — press Sign in.`, 'info')
              }}
              className='glass-subtle rounded-xl border px-3 py-2.5 text-left transition hover:-translate-y-0.5 hover:bg-white/70 dark:border-white/10 dark:hover:bg-white/10'
            >
              <span className='block text-xs font-bold'>{account.label}</span>
              <span className='mt-0.5 block truncate text-[0.65rem] text-muted-foreground'>{account.description}</span>
            </button>
          ))}
        </div>
        <p className='mt-2 text-center text-[0.68rem] text-muted-foreground'>
          Seeded local accounts for this template — no real credentials are stored.
        </p>
      </div>

      <p className='mt-7 text-center text-sm text-muted-foreground'>
        New to OakTree?{' '}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : '/register'}
          className='font-semibold text-primary underline-offset-4 hover:underline dark:text-[#a9bcff]'
        >
          Create an agent account
        </Link>
      </p>
    </div>
  )
}
