'use client'

import { AdminSettingsForm, type SettingsSectionDef } from '@/components/admin/settings-form'
import { SettingsHeader } from '@/components/admin/settings-header'

const SECTIONS: SettingsSectionDef[] = [
  {
    title: 'Google sign-in',
    description: 'Allow visitors to sign in with their Google account.',
    fields: [
      {
        key: 'social_google_enabled',
        label: 'Enable Google login',
        type: 'toggle',
        description: 'Shows a “Continue with Google” button on the login and register pages.'
      },
      { key: 'social_google_client_id', label: 'Client ID', placeholder: 'xxxxxxxx.apps.googleusercontent.com', wide: true },
      { key: 'social_google_client_secret', label: 'Client secret', type: 'password', placeholder: 'GOCSPX-…', wide: true }
    ]
  },
  {
    title: 'Facebook sign-in',
    description: 'Allow visitors to sign in with their Facebook account.',
    fields: [
      {
        key: 'social_facebook_enabled',
        label: 'Enable Facebook login',
        type: 'toggle',
        description: 'Shows a “Continue with Facebook” button on the login and register pages.'
      },
      { key: 'social_facebook_app_id', label: 'App ID', placeholder: '123456789012345', wide: true },
      { key: 'social_facebook_app_secret', label: 'App secret', type: 'password', placeholder: '••••••••••••', wide: true }
    ]
  }
]

export default function AdminSettingsSocialLoginPage() {
  return (
    <div className='space-y-6'>
      <SettingsHeader
        title='Social login'
        description='Configure OAuth credentials for third-party sign-in providers.'
      />
      <AdminSettingsForm sections={SECTIONS} />
    </div>
  )
}
