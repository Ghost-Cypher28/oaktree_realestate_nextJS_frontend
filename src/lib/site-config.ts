import type { SiteSettings } from '@/lib/types'

export const CONTACT_MAP_URL =
  'https://maps.google.com/?cid=15810917014900919974&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF'

export const CONTACT_MAP_EMBED =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3846.4027987704185!2d28.275590899999997!3d-15.408796299999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1940f498a24a0cf7%3A0xdb6ba94156594ea6!2s180%20Luanshya%20Rd%2C%20Lusaka%2010101!5e0!3m2!1sen!2szm!4v1798280193189!5m2!1sen!2szm'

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
  mapEmbed: CONTACT_MAP_EMBED,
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

