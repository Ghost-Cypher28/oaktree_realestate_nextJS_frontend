'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Globe, Loader2, Pencil, Plus, RefreshCw, Search, Star, Trash2 } from 'lucide-react'

import { AuditStamp } from '@/components/admin/audit-stamp'
import { LocationsHeader } from '@/components/admin/locations-header'
import { useToast } from '@/components/providers/toast-provider'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import { glassField } from '@/lib/styles'
import type { AdminCountry, CountryPayload } from '@/lib/types'
import { cn } from '@/lib/utils'

interface CountryForm {
  name: string
  nationality: string
  code: string
  dialCode: string
  featured: boolean
}

const EMPTY_FORM: CountryForm = { name: '', nationality: '', code: '', dialCode: '', featured: false }

export default function AdminCountriesPage() {
  const { toast } = useToast()

  const [countries, setCountries] = useState<AdminCountry[]>([])
  const [loading, setLoading] = useState(true)
  const [reloading, setReloading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Set<number>>(new Set())

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCountry | null>(null)
  const [form, setForm] = useState<CountryForm>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<AdminCountry | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async (soft = false) => {
    if (soft) setReloading(true)
    else setLoading(true)
    setError(null)
    try {
      const result = await apiFetch<AdminCountry[]>('/api/admin/locations/countries', { cache: 'no-store' })
      setCountries(result ?? [])
      setSelected(new Set())
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
      setReloading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    if (!needle) return countries
    return countries.filter(
      (country) =>
        country.name.toLowerCase().includes(needle) ||
        (country.code ?? '').toLowerCase().includes(needle) ||
        (country.nationality ?? '').toLowerCase().includes(needle)
    )
  }, [countries, search])

  function toggleSelected(id: number) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAll() {
    setSelected((prev) => {
      if (filtered.length > 0 && filtered.every((country) => prev.has(country.id))) return new Set()
      return new Set(filtered.map((country) => country.id))
    })
  }

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormError(null)
    setDialogOpen(true)
  }

  function openEdit(country: AdminCountry) {
    setEditing(country)
    setForm({
      name: country.name,
      nationality: country.nationality ?? '',
      code: country.code ?? '',
      dialCode: country.dialCode ?? '',
      featured: country.featured
    })
    setFormError(null)
    setDialogOpen(true)
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!form.name.trim()) {
      setFormError('Country name is required.')
      return
    }
    setSaving(true)
    setFormError(null)
    const payload: CountryPayload = {
      name: form.name.trim(),
      nationality: form.nationality.trim() || undefined,
      code: form.code.trim() || undefined,
      dialCode: form.dialCode.trim() || undefined,
      featured: form.featured
    }
    try {
      if (editing) {
        await apiFetch(`/api/admin/locations/countries/${editing.id}`, { method: 'PUT', body: payload })
        toast(`"${payload.name}" was updated.`)
      } else {
        await apiFetch('/api/admin/locations/countries', { method: 'POST', body: payload })
        toast(`"${payload.name}" was created.`)
      }
      setDialogOpen(false)
      await load(true)
    } catch (err) {
      setFormError(getApiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await apiFetch(`/api/admin/locations/countries/${deleteTarget.id}`, { method: 'DELETE' })
      toast(`"${deleteTarget.name}" was deleted.`)
      setDeleteTarget(null)
      await load(true)
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className='space-y-6'>
      <LocationsHeader
        title='Countries'
        description='Manage the countries where properties can be listed. Countries group states and cities.'
        actions={
          <Button onClick={openCreate} className='h-11 rounded-xl px-5 font-semibold shadow-lg shadow-primary/30'>
            <Plus className='size-4' />
            Add country
          </Button>
        }
      />

      {error ? (
        <div className='glass flex flex-col items-start gap-3 rounded-2xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={() => load()}>
            Try again
          </Button>
        </div>
      ) : null}

      <section className='glass overflow-hidden rounded-3xl'>
        <div className='flex flex-col gap-3 border-b border-white/50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10'>
          <div className='text-sm font-semibold text-muted-foreground'>
            {loading ? 'Loading countries…' : `${countries.length} countr${countries.length === 1 ? 'y' : 'ies'}`}
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                setSearch(searchInput.trim())
              }}
              className='relative'
            >
              <input
                value={searchInput}
                onChange={(event) => {
                  setSearchInput(event.target.value)
                  setSearch(event.target.value.trim())
                }}
                placeholder='Search countries…'
                aria-label='Search countries'
                className={cn(glassField, 'h-10 w-56 pr-9 pl-3.5')}
              />
              <Search className='pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground' />
            </form>
            <Button
              type='button'
              variant='outline'
              size='icon'
              aria-label='Reload countries'
              title='Reload'
              onClick={() => load(true)}
              disabled={reloading || loading}
              className='size-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
            >
              <RefreshCw className={cn('size-4', reloading && 'animate-spin')} />
            </Button>
          </div>
        </div>

        {loading ? (
          <div className='space-y-3 p-4'>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className='h-14 w-full rounded-xl' />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            className='m-4 rounded-2xl'
            icon={<Globe className='size-7' />}
            title={countries.length === 0 ? 'No countries yet' : 'No countries match your search'}
            description={
              countries.length === 0
                ? 'Add a country to start organising states and cities.'
                : 'Try a different name or code.'
            }
            action={
              <Button onClick={openCreate} className='h-11 rounded-xl px-5 font-semibold'>
                <Plus className='size-4' />
                Add country
              </Button>
            }
          />
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[1000px] text-left text-sm'>
              <thead>
                <tr className='border-b border-white/50 bg-white/25 text-[0.68rem] tracking-wider text-muted-foreground uppercase dark:border-white/10 dark:bg-white/[0.03]'>
                  <th className='w-12 px-4 py-3'>
                    <input
                      type='checkbox'
                      aria-label='Select all countries'
                      checked={filtered.length > 0 && filtered.every((country) => selected.has(country.id))}
                      onChange={toggleAll}
                      className='size-4 accent-[var(--primary)]'
                    />
                  </th>
                  <th className='w-16 px-3 py-3 font-semibold'>ID</th>
                  <th className='px-3 py-3 font-semibold'>Name</th>
                  <th className='px-3 py-3 font-semibold'>Code</th>
                  <th className='px-3 py-3 font-semibold'>States</th>
                  <th className='px-3 py-3 font-semibold'>Cities</th>
                  <th className='px-3 py-3 font-semibold'>Created at</th>
                  <th className='px-3 py-3 font-semibold'>Updated at</th>
                  <th className='px-4 py-3 text-right font-semibold'>Operations</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((country) => (
                  <tr
                    key={country.id}
                    className='border-b border-white/40 transition last:border-0 hover:bg-white/40 dark:border-white/5 dark:hover:bg-white/5'
                  >
                    <td className='px-4 py-3.5 align-middle'>
                      <input
                        type='checkbox'
                        aria-label={`Select ${country.name}`}
                        checked={selected.has(country.id)}
                        onChange={() => toggleSelected(country.id)}
                        className='size-4 accent-[var(--primary)]'
                      />
                    </td>
                    <td className='px-3 py-3.5 align-middle text-xs font-semibold text-muted-foreground'>
                      #{country.id}
                    </td>
                    <td className='px-3 py-3.5 align-middle'>
                      <div className='flex items-center gap-2'>
                        <span className='font-semibold'>{country.name}</span>
                        {country.featured ? (
                          <span className='inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[0.62rem] font-bold text-primary'>
                            <Star className='size-3 fill-current' /> Featured
                          </span>
                        ) : null}
                      </div>
                      {country.nationality ? (
                        <span className='mt-0.5 block text-xs text-muted-foreground'>{country.nationality}</span>
                      ) : null}
                    </td>
                    <td className='px-3 py-3.5 align-middle'>
                      <span className='inline-flex items-center rounded-full border border-foreground/10 bg-foreground/5 px-2.5 py-1 text-[0.68rem] font-semibold text-foreground/80'>
                        {country.code || '—'}
                      </span>
                      {country.dialCode ? (
                        <span className='ml-2 text-xs text-muted-foreground'>{country.dialCode}</span>
                      ) : null}
                    </td>
                    <td className='px-3 py-3.5 align-middle font-semibold'>{country.statesCount}</td>
                    <td className='px-3 py-3.5 align-middle font-semibold'>{country.citiesCount}</td>
                    <td className='px-3 py-3.5 align-middle'>
                      <AuditStamp at={country.createdAt} by={country.createdBy} />
                    </td>
                    <td className='px-3 py-3.5 align-middle'>
                      <AuditStamp at={country.updatedAt} by={country.updatedBy} />
                    </td>
                    <td className='px-4 py-3.5 align-middle'>
                      <div className='flex items-center justify-end gap-1.5'>
                        <Button
                          type='button'
                          variant='ghost'
                          size='icon-sm'
                          title='Edit'
                          aria-label='Edit country'
                          onClick={() => openEdit(country)}
                          className='rounded-lg'
                        >
                          <Pencil className='size-4' />
                        </Button>
                        <Button
                          type='button'
                          variant='ghost'
                          size='icon-sm'
                          title='Delete'
                          aria-label='Delete country'
                          onClick={() => setDeleteTarget(country)}
                          className='rounded-lg text-rose-600 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-300'
                        >
                          <Trash2 className='size-4' />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className='flex items-center justify-between border-t border-white/50 px-4 py-3 text-xs text-muted-foreground dark:border-white/10'>
          <span>
            Showing {filtered.length} of {countries.length} countr{countries.length === 1 ? 'y' : 'ies'}
          </span>
          {selected.size > 0 ? <span>{selected.size} selected</span> : null}
        </div>
      </section>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit country' : 'Add country'}</DialogTitle>
            <DialogDescription>
              {editing ? 'Update the details for this country.' : 'Create a new country for property locations.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='sm:col-span-2'>
                <label htmlFor='country-name' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Name
                </label>
                <Input
                  id='country-name'
                  required
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder='e.g. United States'
                  className={glassField}
                />
              </div>
              <div>
                <label htmlFor='country-nationality' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Nationality
                </label>
                <Input
                  id='country-nationality'
                  value={form.nationality}
                  onChange={(event) => setForm((prev) => ({ ...prev, nationality: event.target.value }))}
                  placeholder='e.g. American'
                  className={glassField}
                />
              </div>
              <div>
                <label htmlFor='country-code' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Code
                </label>
                <Input
                  id='country-code'
                  value={form.code}
                  onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value }))}
                  placeholder='e.g. US'
                  maxLength={10}
                  className={glassField}
                />
              </div>
              <div>
                <label htmlFor='country-dial' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Dial code
                </label>
                <Input
                  id='country-dial'
                  value={form.dialCode}
                  onChange={(event) => setForm((prev) => ({ ...prev, dialCode: event.target.value }))}
                  placeholder='e.g. +1'
                  maxLength={10}
                  className={glassField}
                />
              </div>
              <label className='flex items-center gap-2 self-end pb-2 text-sm font-medium'>
                <input
                  type='checkbox'
                  checked={form.featured}
                  onChange={(event) => setForm((prev) => ({ ...prev, featured: event.target.checked }))}
                  className='size-4 accent-[var(--primary)]'
                />
                Featured country
              </label>
            </div>
            {formError ? <p className='text-sm font-medium text-rose-600 dark:text-rose-300'>{formError}</p> : null}
            <DialogFooter>
              <Button type='button' variant='outline' onClick={() => setDialogOpen(false)} disabled={saving} className='rounded-xl'>
                Cancel
              </Button>
              <Button type='submit' disabled={saving} className='rounded-xl'>
                {saving ? <Loader2 className='size-4 animate-spin' /> : null}
                {editing ? 'Save changes' : 'Create country'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => (open ? null : setDeleteTarget(null))}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Delete country</DialogTitle>
            <DialogDescription>
              &ldquo;{deleteTarget?.name}&rdquo; will be permanently removed. Countries with states, cities or properties
              cannot be deleted. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setDeleteTarget(null)} disabled={deleting} className='rounded-xl'>
              Cancel
            </Button>
            <Button variant='destructive' onClick={confirmDelete} disabled={deleting} className='rounded-xl'>
              {deleting ? <Loader2 className='size-4 animate-spin' /> : <Trash2 className='size-4' />}
              Delete country
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
