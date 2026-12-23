import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/auth-shell'
import { RegisterForm } from '@/components/auth/register-form'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Become an agent',
  description: 'Create a free OakTree Estates agent account with 5 listing credits included.'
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
      eyebrow='For agents & owners'
      heading='List with confidence. Reach the right people.'
      subheading='Join a network of local specialists and put your properties in front of motivated buyers and renters.'
      highlights={[
        '5 free listing credits on every new account',
        'Quality review before every listing goes live',
        'Transparent one-time packages — no subscription'
      ]}
    >
      <RegisterForm next={next} />
    </AuthShell>
  )
}
