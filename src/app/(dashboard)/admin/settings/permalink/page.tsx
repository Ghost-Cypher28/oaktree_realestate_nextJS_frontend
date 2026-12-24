'use client'

import { AdminSettingsForm, type SettingsSectionDef } from '@/components/admin/settings-form'
import { SettingsHeader } from '@/components/admin/settings-header'

const SECTIONS: SettingsSectionDef[] = [
  {
    title: 'URL structure',
    description:
      'Prefixes used when generating public URLs. Changing a prefix affects new links immediately; existing listings keep their saved slugs.',
    fields: [
      {
        key: 'permalink_property_prefix',
        label: 'Property prefix',
        placeholder: 'properties',
        description: 'Example: /properties/modern-villa-downtown'
      },
      {
        key: 'permalink_page_prefix',
        label: 'Page prefix',
        placeholder: 'pages',
        description: 'Example: /pages/privacy-policy'
      },
      {
        key: 'permalink_blog_prefix',
        label: 'News prefix',
        placeholder: 'news',
        description: 'Example: /news/market-outlook-2026'
      },
      {
        key: 'permalink_suffix',
        label: 'URL suffix',
        placeholder: '.html',
        description: 'Optional extension appended to generated URLs. Usually left empty.'
      }
    ]
  }
]

export default function AdminSettingsPermalinkPage() {
  return (
    <div className='space-y-6'>
      <SettingsHeader
        title='Permalink settings'
        description='Control how property, page and news URLs are structured.'
      />
      <AdminSettingsForm sections={SECTIONS} />
    </div>
  )
}
