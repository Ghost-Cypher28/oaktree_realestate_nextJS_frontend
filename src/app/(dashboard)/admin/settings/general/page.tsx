'use client'

import { AdminSettingsForm, type SettingsSectionDef } from '@/components/admin/settings-form'
import { SettingsHeader } from '@/components/admin/settings-header'

const SECTIONS: SettingsSectionDef[] = [
  {
    title: 'Site identity',
    description: 'Core details shown across the public website, footer and contact pages.',
    fields: [
      { key: 'site_name', label: 'Site name', required: true, placeholder: 'OakTree Estates' },
      { key: 'tagline', label: 'Tagline', placeholder: 'Find a home that fits your life' },
      { key: 'site_description', label: 'Site description', type: 'textarea', rows: 3 },
      { key: 'email', label: 'Contact email', type: 'email', placeholder: 'hello@oaktreeestate.com' },
      { key: 'hotline', label: 'Hotline', placeholder: '+1 246-345-0695' },
      { key: 'address', label: 'Office address', wide: true },
      { key: 'working_hours', label: 'Working hours', wide: true },
      { key: 'copyright', label: 'Copyright notice', wide: true }
    ]
  },
  {
    title: 'Homepage hero',
    description: 'The first thing visitors see on the landing page.',
    fields: [
      { key: 'hero_eyebrow', label: 'Eyebrow text', wide: true },
      { key: 'hero_title', label: 'Headline', wide: true },
      { key: 'hero_subtitle', label: 'Sub-headline', type: 'textarea', rows: 3 },
      {
        key: 'hero_image',
        label: 'Hero image',
        placeholder: '/images/hero/hero-01.jpg',
        description: 'A site-relative path (e.g. /images/hero/hero-01.jpg) or an uploaded /uploads/... URL.'
      }
    ]
  },
  {
    title: 'About & call to action',
    fields: [
      { key: 'about_title', label: 'About title', wide: true },
      { key: 'about_us', label: 'About text', type: 'textarea', rows: 4 },
      {
        key: 'about_image',
        label: 'About image',
        placeholder: '/images/about/about-01.jpg',
        description: 'A site-relative path or an uploaded /uploads/... URL.'
      },
      { key: 'cta_title', label: 'CTA title', wide: true },
      { key: 'cta_text', label: 'CTA text', type: 'textarea', rows: 3 },
      {
        key: 'cta_image',
        label: 'CTA image',
        placeholder: '/images/cta/cta-01.jpg',
        description: 'A site-relative path or an uploaded /uploads/... URL.'
      }
    ]
  },
  {
    title: 'Social links',
    description: 'Leave a field empty to hide that social icon on the public site.',
    fields: [
      { key: 'facebook', label: 'Facebook URL', placeholder: 'https://facebook.com/…' },
      { key: 'twitter', label: 'X / Twitter URL', placeholder: 'https://x.com/…' },
      { key: 'instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/…' },
      { key: 'linkedin', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/…' },
      { key: 'youtube', label: 'YouTube URL', placeholder: 'https://youtube.com/…', wide: true }
    ]
  }
]

export default function AdminSettingsGeneralPage() {
  return (
    <div className='space-y-6'>
      <SettingsHeader
        title='General settings'
        description='Manage the site name, contact details, homepage content and social profiles.'
      />
      <AdminSettingsForm sections={SECTIONS} />
    </div>
  )
}
