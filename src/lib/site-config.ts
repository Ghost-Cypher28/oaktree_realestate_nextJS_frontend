import type { SiteSettings } from '@/lib/types'

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/properties', label: 'Properties' },
  { href: '/news', label: 'News' },
  { href: '/about-us', label: 'About' },
  { href: '/contact', label: 'Contact' }
] as const

export const FALLBACK_SETTINGS: SiteSettings = {
  siteName: 'OakTree Real Estates',
  tagline: 'Trusted real estate, reimagined',
  siteDescription:
    'Browse curated homes for sale and rent, connect with local experts, and close with confidence.',
  primaryColor: '#137E0E',
  copyright: '© 2026 OakTree Real Estates. All rights reserved.',
  address: 'Plot 180, Luanshya Road Lusaka, Zambia',
  hotline: '+260 9535 91531',
  email: 'info@oaktreeestate.net',
  workingHours: 'Mon – Fri: 8:00 AM – 5:00 PM',
  facebook: 'https://web.facebook.com/oaktreezambia/?_rdc=1&_rdr',
  twitter: 'https://twitter.com',
  instagram: 'https://www.instagram.com/oaktreerealestatezambia/?hl=en',
  linkedin: 'https://linkedin.com',
  youtube: 'https://youtube.com',
  heroEyebrow: 'Trusted real estate, reimagined',
  heroTitle: 'Find a place that feels like home.',
  heroSubtitle:
    'Browse curated homes for sale and rent, connect with local experts, and close with confidence — all in one beautifully simple place.',
  heroImage: '/images/hero/hero-01.jpg',
  ctaTitle: 'Ready to make your next move?',
  ctaText: 'Browse verified homes for sale and rent, or talk to our in-house team for personal guidance from your first viewing to the final handover.',
  ctaImage: '/images/cta/cta-01.jpg'
}

