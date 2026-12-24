'use client'

import { AdminSettingsForm, type SettingsSectionDef } from '@/components/admin/settings-form'
import { SettingsHeader } from '@/components/admin/settings-header'

const SECTIONS: SettingsSectionDef[] = [
  {
    title: 'Outgoing mail transport',
    description: 'How the application sends transactional email such as contact form notifications.',
    fields: [
      {
        key: 'mail_driver',
        label: 'Mailer',
        type: 'select',
        options: [
          { value: 'smtp', label: 'SMTP server' },
          { value: 'sendmail', label: 'Sendmail' },
          { value: 'log', label: 'Log only (no delivery)' },
          { value: 'array', label: 'Array (in-memory)' }
        ],
        description: 'Choose “Log only” during development to write emails to the application log instead of sending them.'
      },
      {
        key: 'mail_encryption',
        label: 'Encryption',
        type: 'select',
        options: [
          { value: 'tls', label: 'STARTTLS (TLS)' },
          { value: 'ssl', label: 'SSL' }
        ]
      },
      { key: 'mail_host', label: 'SMTP host', placeholder: 'smtp.mailtrap.io' },
      { key: 'mail_port', label: 'SMTP port', type: 'number', placeholder: '2525' },
      { key: 'mail_username', label: 'SMTP username' },
      { key: 'mail_password', label: 'SMTP password', type: 'password', placeholder: '••••••••' }
    ]
  },
  {
    title: 'Sender identity',
    description: 'The name and address recipients see in the “From” field.',
    fields: [
      { key: 'mail_from_address', label: 'From address', type: 'email', placeholder: 'hello@oaktreeestate.com' },
      { key: 'mail_from_name', label: 'From name', placeholder: 'OakTree Estates' }
    ]
  }
]

export default function AdminSettingsEmailPage() {
  return (
    <div className='space-y-6'>
      <SettingsHeader
        title='Email settings'
        description='Configure the outgoing mail server and the default sender identity.'
      />
      <AdminSettingsForm sections={SECTIONS} />
    </div>
  )
}
