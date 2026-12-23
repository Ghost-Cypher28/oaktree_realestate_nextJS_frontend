'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, Eye, EyeOff, Sparkles, UserPlus } from 'lucide-react'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getApiErrorMessage } from '@/lib/api'
import { glassField } from '@/lib/styles'
import { cn } from '@/lib/utils'

export function RegisterForm({ next }: { next?: string }) {
  const router = useRouter()
  const { register } = useAuth()
  const { toast } = useToast()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match. Please retype them.')
      return
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    try {
      const account = await register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        phone: form.phone.trim() || undefined
      })
      toast(`Welcome to OakTree Estates, ${account.firstName}! 5 listing credits added.`)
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
        Join OakTree
      </span>
      <h1 className='font-heading mt-2 text-3xl font-semibold tracking-tight'>Create your agent account</h1>
      <p className='mt-2 text-sm leading-relaxed text-muted-foreground'>
        List properties, manage enquiries and grow your portfolio. Sign-up is free and takes less than a minute.
      </p>

      <div className='glass-subtle mt-5 flex items-center gap-3 rounded-2xl border border-primary/25 bg-primary/5 px-4 py-3'>
        <span className='flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/25'>
          <Sparkles className='size-4' />
        </span>
        <p className='text-xs leading-relaxed text-foreground/85'>
          <strong className='font-semibold'>5 free listing credits</strong> are added automatically — enough to publish
          your first five properties after review.
        </p>
      </div>

      {error ? (
        <div className='mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300'>
          <AlertCircle className='mt-0.5 size-4.5 shrink-0' />
          <span>{error}</span>
        </div>
      ) : null}

      <form onSubmit={onSubmit} className='mt-6 space-y-4'>
        <div className='grid gap-4 sm:grid-cols-2'>
          <div>
            <label htmlFor='reg-first' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
              First name
            </label>
            <Input
              id='reg-first'
              required
              value={form.firstName}
              onChange={(event) => update('firstName', event.target.value)}
              placeholder='Jordan'
              className={glassField}
            />
          </div>
          <div>
            <label htmlFor='reg-last' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
              Last name
            </label>
            <Input
              id='reg-last'
              required
              value={form.lastName}
              onChange={(event) => update('lastName', event.target.value)}
              placeholder='Blake'
              className={glassField}
            />
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-2'>
          <div>
            <label htmlFor='reg-username' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
              Username
            </label>
            <Input
              id='reg-username'
              required
              minLength={3}
              maxLength={30}
              pattern='[a-zA-Z0-9._-]{3,30}'
              title='3–30 letters, numbers, dots, dashes or underscores'
              value={form.username}
              onChange={(event) => update('username', event.target.value)}
              placeholder='jordan.blake'
              className={glassField}
            />
          </div>
          <div>
            <label htmlFor='reg-phone' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
              Phone <span className='font-normal normal-case'>(optional)</span>
            </label>
            <Input
              id='reg-phone'
              value={form.phone}
              onChange={(event) => update('phone', event.target.value)}
              placeholder='+1 555 000 0000'
              className={glassField}
            />
          </div>
        </div>

        <div>
          <label htmlFor='reg-email' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
            Email address
          </label>
          <Input
            id='reg-email'
            type='email'
            required
            autoComplete='email'
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
            placeholder='you@email.com'
            className={glassField}
          />
        </div>

        <div className='grid gap-4 sm:grid-cols-2'>
          <div>
            <label htmlFor='reg-password' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
              Password
            </label>
            <div className='relative'>
              <Input
                id='reg-password'
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete='new-password'
                value={form.password}
                onChange={(event) => update('password', event.target.value)}
                placeholder='At least 6 characters'
                className={cn(glassField, 'pr-11')}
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
          <div>
            <label htmlFor='reg-confirm' className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
              Confirm password
            </label>
            <Input
              id='reg-confirm'
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete='new-password'
              value={form.confirmPassword}
              onChange={(event) => update('confirmPassword', event.target.value)}
              placeholder='Repeat password'
              className={glassField}
            />
          </div>
        </div>

        <Button type='submit' disabled={loading} className='h-12 w-full rounded-xl text-sm font-semibold shadow-lg shadow-primary/25'>
          {loading ? 'Creating account…' : 'Create my account'}
          <UserPlus className='size-4' />
        </Button>
        <p className='text-center text-[0.68rem] leading-relaxed text-muted-foreground'>
          By creating an account you agree to our{' '}
          <Link href='/terms-conditions' className='underline-offset-2 hover:underline'>
            terms & conditions
          </Link>{' '}
          and{' '}
          <Link href='/cookie-policy' className='underline-offset-2 hover:underline'>
            cookie policy
          </Link>
          .
        </p>
      </form>

      <p className='mt-6 text-center text-sm text-muted-foreground'>
        Already have an account?{' '}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : '/login'}
          className='font-semibold text-primary underline-offset-4 hover:underline dark:text-[#a9bcff]'
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
