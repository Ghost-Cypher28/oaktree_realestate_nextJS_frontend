import type { Metadata } from 'next'

import { LegalPage } from '@/components/shared/legal-page'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Terms & conditions'
}

export default async function TermsPage() {
  return (
    <LegalPage
      slug='terms-conditions'
      fallbackTitle='Terms & conditions'
      eyebrow='Legal'
      description='The ground rules for using OakTree Estates, listing properties and communicating with our agents.'
    />
  )
}
