import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { serverGet } from '@/lib/api'
import type { SiteSettings } from '@/lib/types'

export const dynamic = 'force-dynamic'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await serverGet<SiteSettings>('/api/site-settings')

  return (
    <div className='flex min-h-screen flex-col'>
      <Header settings={settings} />
      <main className='flex-1'>{children}</main>
      <Footer settings={settings} />
    </div>
  )
}
