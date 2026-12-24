import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { serverGet } from '@/lib/api'
import type { DevelopmentPage, SiteSettings } from '@/lib/types'

export const dynamic = 'force-dynamic'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, developmentPages] = await Promise.all([
    serverGet<SiteSettings>('/api/site-settings'),
    serverGet<DevelopmentPage[]>('/api/pages/menu/development')
  ])

  return (
    <div className='flex min-h-screen flex-col'>
      <Header settings={settings} developmentPages={developmentPages ?? []} />
      <main className='flex-1'>{children}</main>
      <Footer settings={settings} developmentPages={developmentPages ?? []} />
    </div>
  )
}
