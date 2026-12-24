'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, EyeOff, Loader2, RotateCcw, Save } from 'lucide-react'

import { Toggle } from '@/components/dashboard/ui'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import { glassField, glassSelect, glassTextarea } from '@/lib/styles'
import type { AdminSettings } from '@/lib/types'
import { cn } from '@/lib/utils'

export interface SettingsFieldDef {
  key: string
  label: string
  type?: 'text' | 'url' | 'email' | 'number' | 'password' | 'textarea' | 'select' | 'toggle'
  placeholder?: string
  description?: string
  options?: { value: string; label: string }[]
  rows?: number
  wide?: boolean
  required?: boolean
}

export interface SettingsSectionDef {
  title?: string
  description?: string
  fields: SettingsFieldDef[]
}

export function AdminSettingsForm({
  sections,
  onSaved
}: {
  sections: SettingsSectionDef[]
  onSaved?: (saved: AdminSettings) => void
}) {
  const { toast } = useToast()
  const [values, setValues] = useState<AdminSettings>({})
  const [initial, setInitial] = useState<AdminSettings>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiFetch<AdminSettings>('/api/admin/settings', { cache: 'no-store' })
      setValues(result ?? {})
      setInitial(result ?? {})
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const fieldKeys = useMemo(() => sections.flatMap((section) => section.fields.map((field) => field.key)), [sections])

  const dirtyKeys = useMemo(
    () => fieldKeys.filter((key) => (values[key] ?? '') !== (initial[key] ?? '')),
    [fieldKeys, values, initial]
  )

  function setValue(key: string, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function reset() {
    const restored: AdminSettings = { ...values }
    for (const key of dirtyKeys) restored[key] = initial[key] ?? ''
    setValues(restored)
  }

  async function save(event: React.FormEvent) {
    event.preventDefault()
    const missing = sections
      .flatMap((section) => section.fields)
      .find((field) => field.required && !(values[field.key] ?? '').trim())
    if (missing) {
      toast(`${missing.label} is required.`, 'error')
      return
    }
    if (dirtyKeys.length === 0) {
      toast('No changes to save.', 'info')
      return
    }
    setSaving(true)
    try {
      const payload: AdminSettings = {}
      for (const key of dirtyKeys) payload[key] = values[key] ?? ''
      const saved = await apiFetch<AdminSettings>('/api/admin/settings', { method: 'PUT', body: payload })
      const next = saved ?? values
      setValues(next)
      setInitial(next)
      toast('Settings saved.')
      onSaved?.(next)
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (error) {
    return (
      <div className='glass flex flex-col items-start gap-3 rounded-2xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
        <span>{error}</span>
        <Button variant='outline' size='sm' onClick={load}>
          Try again
        </Button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className='space-y-5'>
        {Array.from({ length: 2 }).map((_, index) => (
          <Skeleton key={index} className='h-56 w-full rounded-3xl' />
        ))}
      </div>
    )
  }

  return (
    <form onSubmit={save} className='space-y-5'>
      {sections.map((section, sectionIndex) => (
        <section key={section.title ?? sectionIndex} className='glass overflow-hidden rounded-3xl'>
          {section.title ? (
            <header className='border-b border-white/50 px-5 py-4 sm:px-6 dark:border-white/10'>
              <h2 className='font-heading text-lg font-semibold'>{section.title}</h2>
              {section.description ? <p className='mt-0.5 text-sm text-muted-foreground'>{section.description}</p> : null}
            </header>
          ) : null}
          <div className='grid gap-x-5 gap-y-5 p-5 sm:grid-cols-2 sm:p-6'>
            {section.fields.map((field) => {
              const value = values[field.key] ?? ''
              const id = `setting-${field.key}`
              const isToggle = field.type === 'toggle'
              const isWide = field.wide || field.type === 'textarea'

              if (isToggle) {
                return (
                  <div key={field.key} className='sm:col-span-2'>
                    <Toggle
                      checked={value === 'true' || value === '1'}
                      onChange={(checked) => setValue(field.key, checked ? 'true' : 'false')}
                      label={field.label}
                      description={field.description}
                    />
                  </div>
                )
              }

              return (
                <div key={field.key} className={cn('space-y-2', isWide && 'sm:col-span-2')}>
                  <Label htmlFor={id}>{field.label}</Label>
                  {field.type === 'textarea' ? (
                    <Textarea
                      id={id}
                      rows={field.rows ?? 4}
                      value={value}
                      placeholder={field.placeholder}
                      onChange={(event) => setValue(field.key, event.target.value)}
                      className={cn(glassTextarea, 'min-h-24')}
                    />
                  ) : field.type === 'select' ? (
                    <select
                      id={id}
                      value={value}
                      onChange={(event) => setValue(field.key, event.target.value)}
                      className={glassSelect}
                    >
                      {(field.options ?? []).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'password' ? (
                    <div className='relative'>
                      <Input
                        id={id}
                        type={revealed[field.key] ? 'text' : 'password'}
                        value={value}
                        placeholder={field.placeholder}
                        autoComplete='new-password'
                        onChange={(event) => setValue(field.key, event.target.value)}
                        className={cn(glassField, 'pr-11')}
                      />
                      <button
                        type='button'
                        onClick={() => setRevealed((prev) => ({ ...prev, [field.key]: !prev[field.key] }))}
                        aria-label={revealed[field.key] ? 'Hide value' : 'Show value'}
                        className='absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground'
                      >
                        {revealed[field.key] ? <EyeOff className='size-4' /> : <Eye className='size-4' />}
                      </button>
                    </div>
                  ) : (
                    <Input
                      id={id}
                      type={field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : 'text'}
                      value={value}
                      placeholder={field.placeholder}
                      inputMode={field.type === 'url' ? 'url' : undefined}
                      onChange={(event) => setValue(field.key, event.target.value)}
                      className={glassField}
                    />
                  )}
                  {field.description ? <p className='text-xs leading-relaxed text-muted-foreground'>{field.description}</p> : null}
                </div>
              )
            })}
          </div>
        </section>
      ))}

      <div className='glass-strong sticky bottom-4 z-10 flex flex-col gap-3 rounded-2xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
        <p className='text-sm text-muted-foreground'>
          {dirtyKeys.length === 0 ? (
            'All changes are saved.'
          ) : (
            <span className='font-semibold text-primary'>
              {dirtyKeys.length} unsaved change{dirtyKeys.length === 1 ? '' : 's'}
            </span>
          )}
        </p>
        <div className='flex items-center gap-2'>
          <Button type='button' variant='outline' onClick={reset} disabled={dirtyKeys.length === 0 || saving} className='rounded-xl'>
            <RotateCcw className='size-4' />
            Reset
          </Button>
          <Button type='submit' disabled={saving || dirtyKeys.length === 0} className='rounded-xl'>
            {saving ? <Loader2 className='size-4 animate-spin' /> : <Save className='size-4' />}
            Save changes
          </Button>
        </div>
      </div>
    </form>
  )
}
