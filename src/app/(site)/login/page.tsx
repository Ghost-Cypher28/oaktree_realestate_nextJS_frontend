import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your OakTree Estates account to manage listings, wishlist and consultations.'
}

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const rawNext = Array.isArray(sp.next) ? sp.next[0] : sp.next
  const next = rawNext && rawNext.startsWith('/') ? rawNext : undefined

  return (
    <AuthShell
      image='/images/hero/hero-02.jpg'
      eyebrow='Member access'
      heading='Your next move starts with a calm, clear dashboard.'
      subheading='Track listings, manage consultation requests and keep your favourite homes in one beautifully simple place.'
      highlights={[
        'Publish and edit properties in minutes',
        'Track views, reviews and moderation status',
        'Save homes and revisit them on any device'
      ]}
    >
      <LoginForm next={next} />
    </AuthShell>
  )
}
