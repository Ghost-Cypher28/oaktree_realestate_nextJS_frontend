import type { Metadata, Viewport } from 'next'
import { Jost, Mulish } from 'next/font/google'

import './globals.css'

import { AuthProvider } from '@/components/providers/auth-provider'
import { ToastProvider } from '@/components/providers/toast-provider'
import { WishlistProvider } from '@/components/providers/wishlist-provider'
import { ThemeProvider } from '@/components/theme-provider'
import { TooltipProvider } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const jost = Jost({
  subsets: ['latin'],
  variable: '--font-jost',
  display: 'swap'
})

const mulish = Mulish({
  subsets: ['latin'],
  variable: '--font-mulish',
  display: 'swap'
})

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [
      {
        url: '/favicon.ico',
        type: 'image/x-icon',
        sizes: 'any'
      }
    ]
  },
  title: {
    default: 'OakTree Estates — Find a place that feels like home',
    template: '%s | OakTree Real Estates'
  },
  description:
    'Browse curated homes for sale and rent, connect with trusted local agents and close with confidence. The modern OakTree Estates real-estate experience.',
  keywords: ['real estate', 'homes for sale', 'homes for rent', 'property listings', 'agents', 'OakTree Estates'],
  openGraph: {
    title: 'OakTree Real Estates — Find a place that feels like home',
    description:
      'Browse curated homes for sale and rent, connect with trusted local agents and close with confidence.',
    type: 'website',
    siteName: 'OakTree Real Estates'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OakTree Real Estates',
    description: 'Curated homes, trusted agents and a beautifully simple property search.'
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#137E0E' },
    { media: '(prefers-color-scheme: dark)', color: '#04180f' }
  ]
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en' suppressHydrationWarning className={cn(jost.variable, mulish.variable)}>
      <body className='min-h-screen'>
        <ThemeProvider attribute='class' defaultTheme='system' enableSystem disableTransitionOnChange>
          <TooltipProvider delayDuration={200}>
            <ToastProvider>
              <AuthProvider>
                <WishlistProvider>{children}</WishlistProvider>
              </AuthProvider>
            </ToastProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
