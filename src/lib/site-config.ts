import type { SiteSettings } from '@/lib/types'

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/properties', label: 'Properties' },
  { href: '/agents', label: 'Agents' },
  { href: '/news', label: 'News' },
  { href: '/about-us', label: 'About' },
  { href: '/contact', label: 'Contact' }
] as const

export const FALLBACK_SETTINGS: SiteSettings = {
  siteName: 'OakTree Estates',
  tagline: 'Trusted real estate, reimagined',
  siteDescription:
    'Browse curated homes for sale and rent, connect with local experts, and close with confidence.',
  primaryColor: '#2B4DB9',
  copyright: '© 2026 OakTree Estates. All rights reserved.',
  address: 'Collins Street West, Victoria 8007, Australia.',
  hotline: '+1 246-345-0695',
  email: 'hello@oaktreeestate.com',
  workingHours: 'Mon – Sat: 9:00 AM – 6:00 PM',
  facebook: 'https://facebook.com',
  twitter: 'https://twitter.com',
  instagram: 'https://instagram.com',
  linkedin: 'https://linkedin.com',
  youtube: 'https://youtube.com',
  heroEyebrow: 'Trusted real estate, reimagined',
  heroTitle: 'Find a place that feels like home.',
  heroSubtitle:
    'Browse curated homes for sale and rent, connect with local experts, and close with confidence — all in one beautifully simple place.',
  heroImage: '/images/hero/hero-01.jpg',
  ctaTitle: 'Ready to list your property?',
  ctaText: 'Join hundreds of local agents who trust OakTree Estates to connect their listings with the right buyers.',
  ctaImage: '/images/cta/cta-01.jpg'
}

export const DEMO_ACCOUNTS = [
  {
    label: 'Agent demo',
    description: 'Lonny Swift · 10 listing credits',
    email: 'agent@thesky9.com',
    password: 'Agent@123'
  },
  {
    label: 'Buyer demo',
    description: 'Jordan Blake · saved home seeker',
    email: 'demo@oaktreeestate.com',
    password: 'Demo@123'
  },
  {
    label: 'Admin demo',
    description: 'Avery Morgan · site administrator',
    email: 'admin@oaktreeestate.com',
    password: 'Admin@123'
  }
] as const
