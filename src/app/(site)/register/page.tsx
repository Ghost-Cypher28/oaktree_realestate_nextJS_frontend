import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/auth-shell'
import { RegisterForm } from '@/components/auth/register-form'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Create an account',
  description: 'Create a free OakTree Estates account to save homes and connect with our in-house team.'
}

export default async function RegisterPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const rawNext = Array.isArray(sp.next) ? sp.next[0] : sp.next
  const next = rawNext && rawNext.startsWith('/') ? rawNext : undefined

  return (
    <AuthShell
      image='/images/hero/hero-03.jpg'
      eyebrow='Join OakTree'
      heading='Find your next place with confidence.'
      subheading='Save the homes you love and speak directly with OakTree Real Estate’s in-house team.'
      highlights={[
        'Save and revisit homes you love',
        'Talk directly with our in-house team',
        'Quick viewing and consultation requests'
      ]}
    >
      <RegisterForm next={next} />
    </AuthShell>
  )
}
