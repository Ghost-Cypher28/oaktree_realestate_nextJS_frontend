import type { Metadata } from 'next'

import { AccountGuard } from '@/components/account/account-guard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'My account'
}

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <AccountGuard>{children}</AccountGuard>
}
