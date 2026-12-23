'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import {
  AlertCircle,
  Check,
  KeyRound,
  Loader2,
  Save,
  ShieldCheck,
  Sparkles,
  UserRound
} from 'lucide-react'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import { formatDate } from '@/lib/format'
import { AVATAR_PRESETS, glassField, glassTextarea } from '@/lib/styles'
import type { Account, ApiMessage } from '@/lib/types'
import { cn } from '@/lib/utils'

function FieldLabel({ htmlFor, children, hint }: { htmlFor: string; children: React.ReactNode; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
      {children}
      {hint ? <span className='ml-1 font-normal tracking-normal normal-case'>{hint}</span> : null}
    </label>
  )
}

export default function AccountSettingsPage() {
  const { user, setUser } = useAuth()
  const { toast } = useToast()

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phone: '',
    dob: '',
    avatarUrl: '',
    description: ''
  })
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return

    setProfile({
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      username: user.username ?? '',
      email: user.email ?? '',
      phone: user.phone ?? '',
      dob: user.dob ?? '',
      avatarUrl: user.avatarUrl ?? '',
      description: user.description ?? ''
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  if (!user) return null

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault()
    setProfileError(null)
    setSavingProfile(true)

    try {
      const updated = await apiFetch<Account>('/api/account/profile', {
        method: 'PUT',
        body: {
          firstName: profile.firstName.trim(),
          lastName: profile.lastName.trim(),
          username: profile.username.trim(),
          email: profile.email.trim(),
          phone: profile.phone.trim() || undefined,
          description: profile.description.trim() || undefined,
          avatarUrl: profile.avatarUrl.trim() || undefined,
          dob: profile.dob || undefined
        }
      })
      setUser(updated)
      toast('Profile updated successfully.')
    } catch (err) {
      setProfileError(getApiErrorMessage(err))
    } finally {
      setSavingProfile(false)
    }
  }

  async function savePassword(event: React.FormEvent) {
    event.preventDefault()
    setPasswordError(null)

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    if (passwords.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.')
      return
    }

    setSavingPassword(true)

    try {
      const result = await apiFetch<ApiMessage>('/api/account/password', {
        method: 'PUT',
        body: passwords
      })
      toast(result?.message ?? 'Your password has been updated.')
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPasswordError(getApiErrorMessage(err))
    } finally {
      setSavingPassword(false)
    }
  }

  function toggleAvatar(src: string) {
    setProfile((prev) => ({ ...prev, avatarUrl: prev.avatarUrl === src ? '' : src }))
  }

  return (
    <div className='space-y-6'>
      <div>
        <span className='text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase dark:text-[#a9bcff]'>
          Account
        </span>
        <h1 className='font-heading mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl'>Settings</h1>
        <p className='mt-1.5 text-sm text-muted-foreground'>
          Keep your public agent profile and sign-in details up to date.
        </p>
      </div>

      <section className='glass grid gap-4 rounded-3xl p-5 sm:grid-cols-3'>
        <div className='glass-subtle rounded-2xl border p-4 dark:border-white/10'>
          <p className='text-[0.66rem] font-bold tracking-wider text-muted-foreground uppercase'>Signed in as</p>
          <p className='mt-1 truncate text-sm font-semibold'>{user.email}</p>
          <p className='mt-0.5 truncate text-xs text-muted-foreground'>@{user.username}</p>
        </div>
        <div className='glass-subtle rounded-2xl border p-4 dark:border-white/10'>
          <p className='text-[0.66rem] font-bold tracking-wider text-muted-foreground uppercase'>Roles</p>
          <div className='mt-1.5 flex flex-wrap gap-1.5'>
            {(user.roles ?? []).map((role) => (
              <span
                key={role}
                className='rounded-full bg-primary/12 px-2.5 py-0.5 text-[0.66rem] font-bold tracking-wider text-primary uppercase dark:text-[#a9bcff]'
              >
                {role}
              </span>
            ))}
          </div>
        </div>
        <div className='glass-subtle rounded-2xl border p-4 dark:border-white/10'>
          <p className='text-[0.66rem] font-bold tracking-wider text-muted-foreground uppercase'>Credits & join date</p>
          <p className='mt-1 flex items-center gap-1.5 text-sm font-semibold'>
            <Sparkles className='size-4 text-primary dark:text-[#a9bcff]' />
            {user.credits} credit{user.credits === 1 ? '' : 's'}
            <span className='font-normal text-muted-foreground'>· joined {formatDate(user.createdAt)}</span>
          </p>
        </div>
      </section>

      <Tabs defaultValue='profile' className='gap-0'>
        <TabsList className='glass h-11 rounded-2xl p-1'>
          <TabsTrigger value='profile' className='h-full gap-1.5 rounded-xl px-4 data-active:bg-primary data-active:text-primary-foreground'>
            <UserRound className='size-4' />
            Profile
          </TabsTrigger>
          <TabsTrigger value='security' className='h-full gap-1.5 rounded-xl px-4 data-active:bg-primary data-active:text-primary-foreground'>
            <KeyRound className='size-4' />
            Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value='profile' className='mt-5'>
          <form onSubmit={saveProfile} className='glass space-y-5 rounded-3xl p-5 sm:p-6'>
            <div>
              <h2 className='font-heading text-lg font-semibold'>Public profile</h2>
              <p className='mt-1 text-xs text-muted-foreground'>
                Shown on your agent page and beside any listing you publish.
              </p>
            </div>

            {profileError ? (
              <div className='flex items-start gap-2.5 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300'>
                <AlertCircle className='mt-0.5 size-4.5 shrink-0' />
                <span>{profileError}</span>
              </div>
            ) : null}

            <div className='glass-subtle rounded-2xl border p-4 dark:border-white/10'>
              <FieldLabel htmlFor='set-avatar'>Profile photo</FieldLabel>
              <div className='flex flex-col gap-4 sm:flex-row sm:items-center'>
                <div className='relative size-20 shrink-0 overflow-hidden rounded-2xl bg-primary/12'>
                  {profile.avatarUrl ? (
                    <Image
                      src={profile.avatarUrl}
                      alt='Avatar preview'
                      fill
                      sizes='80px'
                      className='object-cover'
                    />
                  ) : (
                    <span className='flex size-full items-center justify-center text-primary dark:text-[#a9bcff]'>
                      <UserRound className='size-8' />
                    </span>
                  )}
                </div>
                <div className='min-w-0 flex-1 space-y-2'>
                  <Input
                    id='set-avatar'
                    value={profile.avatarUrl}
                    onChange={(event) => setProfile((prev) => ({ ...prev, avatarUrl: event.target.value }))}
                    placeholder='https://… or pick a preset below'
                    className={glassField}
                  />
                  <p className='text-xs text-muted-foreground'>Paste an image URL or choose one of the presets.</p>
                </div>
              </div>
              <div className='mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10'>
                {AVATAR_PRESETS.map((src) => {
                  const selected = profile.avatarUrl === src

                  return (
                    <button
                      key={src}
                      type='button'
                      onClick={() => toggleAvatar(src)}
                      aria-pressed={selected}
                      aria-label={`Use avatar preset ${src}`}
                      className={cn(
                        'relative aspect-square overflow-hidden rounded-xl ring-2 transition',
                        selected ? 'ring-primary' : 'ring-transparent hover:ring-primary/40'
                      )}
                    >
                      <Image src={src} alt='' fill sizes='64px' className='object-cover' />
                      {selected ? (
                        <span className='absolute inset-0 flex items-center justify-center bg-primary/45 text-primary-foreground'>
                          <Check className='size-4' />
                        </span>
                      ) : null}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div>
                <FieldLabel htmlFor='set-first'>First name</FieldLabel>
                <Input
                  id='set-first'
                  required
                  value={profile.firstName}
                  onChange={(event) => setProfile((prev) => ({ ...prev, firstName: event.target.value }))}
                  className={glassField}
                />
              </div>
              <div>
                <FieldLabel htmlFor='set-last'>Last name</FieldLabel>
                <Input
                  id='set-last'
                  required
                  value={profile.lastName}
                  onChange={(event) => setProfile((prev) => ({ ...prev, lastName: event.target.value }))}
                  className={glassField}
                />
              </div>
              <div>
                <FieldLabel htmlFor='set-username'>Username</FieldLabel>
                <Input
                  id='set-username'
                  required
                  minLength={3}
                  maxLength={30}
                  value={profile.username}
                  onChange={(event) => setProfile((prev) => ({ ...prev, username: event.target.value }))}
                  className={glassField}
                />
              </div>
              <div>
                <FieldLabel htmlFor='set-email'>Email address</FieldLabel>
                <Input
                  id='set-email'
                  type='email'
                  required
                  value={profile.email}
                  onChange={(event) => setProfile((prev) => ({ ...prev, email: event.target.value }))}
                  className={glassField}
                />
              </div>
              <div>
                <FieldLabel htmlFor='set-phone' hint='(optional)'>
                  Phone
                </FieldLabel>
                <Input
                  id='set-phone'
                  value={profile.phone}
                  onChange={(event) => setProfile((prev) => ({ ...prev, phone: event.target.value }))}
                  placeholder='+1 555 000 0000'
                  className={glassField}
                />
              </div>
              <div>
                <FieldLabel htmlFor='set-dob' hint='(optional)'>
                  Date of birth
                </FieldLabel>
                <Input
                  id='set-dob'
                  type='date'
                  value={profile.dob}
                  onChange={(event) => setProfile((prev) => ({ ...prev, dob: event.target.value }))}
                  className={glassField}
                />
              </div>
            </div>

            <div>
              <FieldLabel htmlFor='set-bio' hint='(optional)'>
                About you
              </FieldLabel>
              <textarea
                id='set-bio'
                rows={4}
                value={profile.description}
                onChange={(event) => setProfile((prev) => ({ ...prev, description: event.target.value }))}
                placeholder='Share your experience, specialities and the areas you serve.'
                className={glassTextarea}
              />
            </div>

            <div className='flex justify-end'>
              <Button type='submit' disabled={savingProfile} className='h-11 rounded-xl px-6 font-semibold shadow-lg shadow-primary/25'>
                {savingProfile ? <Loader2 className='size-4 animate-spin' /> : <Save className='size-4' />}
                {savingProfile ? 'Saving…' : 'Save profile'}
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value='security' className='mt-5'>
          <form onSubmit={savePassword} className='glass space-y-5 rounded-3xl p-5 sm:p-6'>
            <div className='flex items-start gap-3'>
              <span className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary dark:text-[#a9bcff]'>
                <ShieldCheck className='size-5' />
              </span>
              <div>
                <h2 className='font-heading text-lg font-semibold'>Change password</h2>
                <p className='mt-1 text-xs leading-relaxed text-muted-foreground'>
                  Choose a strong password with at least 6 characters. You will stay signed in on this device.
                </p>
              </div>
            </div>

            {passwordError ? (
              <div className='flex items-start gap-2.5 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300'>
                <AlertCircle className='mt-0.5 size-4.5 shrink-0' />
                <span>{passwordError}</span>
              </div>
            ) : null}

            <div className='grid gap-4 sm:max-w-md'>
              <div>
                <FieldLabel htmlFor='pw-current'>Current password</FieldLabel>
                <Input
                  id='pw-current'
                  type='password'
                  required
                  autoComplete='current-password'
                  value={passwords.currentPassword}
                  onChange={(event) => setPasswords((prev) => ({ ...prev, currentPassword: event.target.value }))}
                  className={glassField}
                />
              </div>
              <div>
                <FieldLabel htmlFor='pw-new'>New password</FieldLabel>
                <Input
                  id='pw-new'
                  type='password'
                  required
                  minLength={6}
                  autoComplete='new-password'
                  value={passwords.newPassword}
                  onChange={(event) => setPasswords((prev) => ({ ...prev, newPassword: event.target.value }))}
                  className={glassField}
                />
              </div>
              <div>
                <FieldLabel htmlFor='pw-confirm'>Confirm new password</FieldLabel>
                <Input
                  id='pw-confirm'
                  type='password'
                  required
                  minLength={6}
                  autoComplete='new-password'
                  value={passwords.confirmPassword}
                  onChange={(event) => setPasswords((prev) => ({ ...prev, confirmPassword: event.target.value }))}
                  className={glassField}
                />
              </div>
            </div>

            <div className='flex justify-end'>
              <Button type='submit' disabled={savingPassword} className='h-11 rounded-xl px-6 font-semibold shadow-lg shadow-primary/25'>
                {savingPassword ? <Loader2 className='size-4 animate-spin' /> : <KeyRound className='size-4' />}
                {savingPassword ? 'Updating…' : 'Update password'}
              </Button>
            </div>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  )
}
