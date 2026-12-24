'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Loader2, RotateCcw, Save } from 'lucide-react'

import { SettingsHeader } from '@/components/admin/settings-header'
import { Toggle } from '@/components/dashboard/ui'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import { glassSelect } from '@/lib/styles'
import type { AdminSettings } from '@/lib/types'
import { cn } from '@/lib/utils'

const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', badge: 'EN', locked: true },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt', badge: 'VI', locked: false }
] as const

export default function AdminSettingsLanguagesPage() {
  const { toast } = useToast()
  const [initial, setInitial] = useState<{ enabled: string[]; fallback: string }>({ enabled: ['en'], fallback: 'en' })
  const [enabled, setEnabled] = useState<string[]>(['en'])
  const [defaultLanguage, setDefaultLanguage] = useState('en')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiFetch<AdminSettings>('/api/admin/settings', { cache: 'no-store' })
      const list = (result?.enabled_languages ?? 'en')
        .split(',')
        .map((code) => code.trim())
        .filter((code) => LANGUAGES.some((language) => language.code === code))
      if (!list.includes('en')) list.unshift('en')
      const fallback = list.includes(result?.default_language ?? '') ? (result?.default_language as string) : 'en'
      setEnabled(list)
      setDefaultLanguage(fallback)
      setInitial({ enabled: list, fallback })
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function toggleLanguage(code: string, next: boolean) {
    setEnabled((prev) => {
      if (next) return prev.includes(code) ? prev : [...prev, code]
      const filtered = prev.filter((item) => item !== code)
      if (defaultLanguage === code) setDefaultLanguage('en')
      return filtered.includes('en') ? filtered : ['en', ...filtered]
    })
  }

  const dirty = useMemo(() => {
    const sortedEnabled = [...enabled].sort().join(',')
    const sortedInitial = [...initial.enabled].sort().join(',')
    return sortedEnabled !== sortedInitial || defaultLanguage !== initial.fallback
  }, [enabled, defaultLanguage, initial])

  function reset() {
    setEnabled(initial.enabled)
    setDefaultLanguage(initial.fallback)
  }

  async function save() {
    setSaving(true)
    try {
      const order = LANGUAGES.map((language) => language.code).filter((code) => enabled.includes(code))
      await apiFetch<AdminSettings>('/api/admin/settings', {
        method: 'PUT',
        body: { enabled_languages: order.join(','), default_language: defaultLanguage }
      })
      setInitial({ enabled: order, fallback: defaultLanguage })
      setEnabled(order)
      toast('Language settings saved.')
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (error) {
    return (
      <div className='space-y-6'>
        <SettingsHeader title='Languages' description='Choose which languages are available on the website.' />
        <div className='glass flex flex-col items-start gap-3 rounded-2xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={load}>
            Try again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      <SettingsHeader
        title='Languages'
        description='Choose which languages are available on the website and which one is used by default.'
      />

      {loading ? (
        <Skeleton className='h-72 w-full rounded-3xl' />
      ) : (
        <>
          <section className='glass overflow-hidden rounded-3xl'>
            <header className='border-b border-white/50 px-5 py-4 sm:px-6 dark:border-white/10'>
              <h2 className='font-heading text-lg font-semibold'>Available languages</h2>
              <p className='mt-0.5 text-sm text-muted-foreground'>
                English is the base language and is always enabled. Toggle the other locales you want to publish.
              </p>
            </header>
            <ul className='divide-y divide-white/50 dark:divide-white/10'>
              {LANGUAGES.map((language) => {
                const isEnabled = enabled.includes(language.code)
                const isDefault = defaultLanguage === language.code
                return (
                  <li key={language.code} className='flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6'>
                    <div className='flex items-center gap-3.5'>
                      <span
                        className={cn(
                          'flex size-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold tracking-wider',
                          isEnabled ? 'bg-primary/12 text-primary' : 'bg-foreground/5 text-muted-foreground'
                        )}
                      >
                        {language.badge}
                      </span>
                      <div>
                        <p className='flex flex-wrap items-center gap-2 font-semibold'>
                          {language.name}
                          <span className='text-sm font-normal text-muted-foreground'>· {language.native}</span>
                          {isDefault ? (
                            <span className='inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/12 px-2 py-0.5 text-[0.62rem] font-bold tracking-wider text-primary uppercase'>
                              <Check className='size-3' />
                              Default
                            </span>
                          ) : null}
                        </p>
                        <p className='mt-0.5 text-xs text-muted-foreground'>
                          {isEnabled ? `Locale code: ${language.code}` : 'Disabled — visitors will not see this language.'}
                        </p>
                      </div>
                    </div>
                    <div className='flex items-center gap-3 pl-14 sm:pl-0'>
                      {language.locked ? (
                        <span className='rounded-full border border-foreground/10 bg-foreground/5 px-3 py-1.5 text-xs font-semibold text-muted-foreground'>
                          Always enabled
                        </span>
                      ) : (
                        <Toggle
                          checked={isEnabled}
                          onChange={(next) => toggleLanguage(language.code, next)}
                          label={isEnabled ? 'Enabled' : 'Disabled'}
                        />
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className='glass rounded-3xl p-5 sm:p-6'>
            <div className='max-w-md space-y-2'>
              <h2 className='font-heading text-lg font-semibold'>Default language</h2>
              <p className='text-sm text-muted-foreground'>The language used for new visitors and when a translation is unavailable.</p>
              <select
                value={defaultLanguage}
                onChange={(event) => setDefaultLanguage(event.target.value)}
                aria-label='Default language'
                className={cn(glassSelect, 'sm:max-w-xs')}
              >
                {LANGUAGES.filter((language) => enabled.includes(language.code)).map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.name} ({language.native})
                  </option>
                ))}
              </select>
            </div>
          </section>

          <div className='glass-strong sticky bottom-4 z-10 flex flex-col gap-3 rounded-2xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
            <p className='text-sm text-muted-foreground'>
              {dirty ? <span className='font-semibold text-primary'>Unsaved changes</span> : 'All changes are saved.'}
            </p>
            <div className='flex items-center gap-2'>
              <Button type='button' variant='outline' onClick={reset} disabled={!dirty || saving} className='rounded-xl'>
                <RotateCcw className='size-4' />
                Reset
              </Button>
              <Button type='button' onClick={save} disabled={!dirty || saving} className='rounded-xl'>
                {saving ? <Loader2 className='size-4 animate-spin' /> : <Save className='size-4' />}
                Save changes
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
