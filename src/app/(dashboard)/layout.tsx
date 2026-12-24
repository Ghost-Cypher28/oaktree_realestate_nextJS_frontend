import type { Metadata } from 'next'

import { DashboardShell } from '@/components/dashboard/dashboard-shell'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: {
    default: 'Dashboard',
    template: '%s · OakTree Real Estate'
  }
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>
}
