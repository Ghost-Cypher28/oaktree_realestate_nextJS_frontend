import type { Metadata } from 'next'

import { LegalPage } from '@/components/shared/legal-page'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Cookie policy'
}

export default async function CookiePolicyPage() {
  return (
    <LegalPage
      slug='cookie-policy'
      fallbackTitle='Cookie policy'
      eyebrow='Legal'
      description='How OakTree Estates uses cookies and local browser storage to remember your preferences.'
    />
  )
}
