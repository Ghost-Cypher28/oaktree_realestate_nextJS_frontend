'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Filter, Loader2, Map, Pencil, Plus, RefreshCw, Search, Trash2 } from 'lucide-react'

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
import { glassField, glassSelect } from '@/lib/styles'
import type { AdminCountry, AdminState, StatePayload } from '@/lib/types'
import { cn } from '@/lib/utils'

interface StateForm {
  name: string
  abbreviation: string
  countryId: string
}

const EMPTY_FORM: StateForm = { name: '', abbreviation: '', countryId: '' }

export default function AdminStatesPage() {
  const { toast } = useToast()

  const [states, setStates] = useState<AdminState[]>([])
  const [countries, setCountries] = useState<AdminCountry[]>([])
  const [loading, setLoading] = useState(true)
  const [reloading, setReloading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [countryFilter, setCountryFilter] = useState('all')
  const [selected, setSelected] = useState<Set<number>>(new Set())

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<AdminState | null>(null)
  const [form, setForm] = useState<StateForm>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<AdminState | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async (soft = false) => {
    if (soft) setReloading(true)
    else setLoading(true)
    setError(null)
    try {
      const [stateList, countryList] = await Promise.all([
        apiFetch<AdminState[]>('/api/admin/locations/states', { cache: 'no-store' }),
        apiFetch<AdminCountry[]>('/api/admin/locations/countries', { cache: 'no-store' })
      ])
      setStates(stateList ?? [])
      setCountries(countryList ?? [])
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
    return states.filter((state) => {
      if (countryFilter !== 'all' && String(state.countryId ?? '') !== countryFilter) return false
      if (!needle) return true
      return (
        state.name.toLowerCase().includes(needle) ||
        (state.abbreviation ?? '').toLowerCase().includes(needle) ||
        (state.countryName ?? '').toLowerCase().includes(needle)
      )
    })
  }, [states, search, countryFilter])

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
      if (filtered.length > 0 && filtered.every((state) => prev.has(state.id))) return new Set()
      return new Set(filtered.map((state) => state.id))
    })
  }

  function openCreate() {
    setEditing(null)
    setForm({ ...EMPTY_FORM, countryId: countries[0] ? String(countries[0].id) : '' })
    setFormError(null)
    setDialogOpen(true)
  }

  function openEdit(state: AdminState) {
    setEditing(state)
    setForm({
      name: state.name,
      abbreviation: state.abbreviation ?? '',
      countryId: state.countryId ? String(state.countryId) : ''
    })
    setFormError(null)
    setDialogOpen(true)
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!form.name.trim()) {
      setFormError('State name is required.')
      return
    }
    if (!form.countryId) {
      setFormError('Please select a country.')
      return
    }
    setSaving(true)
    setFormError(null)
    const payload: StatePayload = {
      name: form.name.trim(),
      abbreviation: form.abbreviation.trim() || undefined,
      countryId: Number(form.countryId)
    }
    try {
      if (editing) {
        await apiFetch(`/api/admin/locations/states/${editing.id}`, { method: 'PUT', body: payload })
        toast(`"${payload.name}" was updated.`)
      } else {
        await apiFetch('/api/admin/locations/states', { method: 'POST', body: payload })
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
      await apiFetch(`/api/admin/locations/states/${deleteTarget.id}`, { method: 'DELETE' })
      toast(`"${deleteTarget.name}" was deleted.`)
      setDeleteTarget(null)
      await load(true)
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  const activeFilters = countryFilter !== 'all' ? 1 : 0

  return (
    <div className='space-y-6'>
      <LocationsHeader
        title='States'
        description='Manage the states or provinces inside each country. Cities and properties belong to a state.'
        actions={
          <Button onClick={openCreate} className='h-11 rounded-xl px-5 font-semibold shadow-lg shadow-primary/30'>
            <Plus className='size-4' />
            Add state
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
        <div className='flex flex-col gap-3 border-b border-white/50 p-4 xl:flex-row xl:items-center xl:justify-between dark:border-white/10'>
          <div className='flex flex-wrap items-center gap-2'>
            <span className='inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground'>
              <Filter className='size-4' />
              {activeFilters > 0 ? `${activeFilters} filter` : 'Filters'}
            </span>
            <select
              value={countryFilter}
              onChange={(event) => setCountryFilter(event.target.value)}
              aria-label='Filter by country'
              className={cn(glassSelect, 'h-10 w-auto min-w-44')}
            >
              <option value='all'>All countries</option>
              {countries.map((country) => (
                <option key={country.id} value={country.id}>
                  {country.name}
                </option>
              ))}
            </select>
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
                placeholder='Search states…'
                aria-label='Search states'
                className={cn(glassField, 'h-10 w-56 pr-9 pl-3.5')}
              />
              <Search className='pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground' />
            </form>
            <Button
              type='button'
              variant='outline'
              size='icon'
              aria-label='Reload states'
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
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className='h-14 w-full rounded-xl' />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            className='m-4 rounded-2xl'
            icon={<Map className='size-7' />}
            title={states.length === 0 ? 'No states yet' : 'No states match your filters'}
            description={
              states.length === 0
                ? 'Add a state to start organising cities and properties.'
                : 'Try clearing the search or choosing another country.'
            }
            action={
              <Button onClick={openCreate} className='h-11 rounded-xl px-5 font-semibold'>
                <Plus className='size-4' />
                Add state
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
                      aria-label='Select all states'
                      checked={filtered.length > 0 && filtered.every((state) => selected.has(state.id))}
                      onChange={toggleAll}
                      className='size-4 accent-[var(--primary)]'
                    />
                  </th>
                  <th className='w-16 px-3 py-3 font-semibold'>ID</th>
                  <th className='px-3 py-3 font-semibold'>Name</th>
                  <th className='px-3 py-3 font-semibold'>Country</th>
                  <th className='px-3 py-3 font-semibold'>Cities</th>
                  <th className='px-3 py-3 font-semibold'>Properties</th>
                  <th className='px-3 py-3 font-semibold'>Created at</th>
                  <th className='px-3 py-3 font-semibold'>Updated at</th>
                  <th className='px-4 py-3 text-right font-semibold'>Operations</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((state) => (
                  <tr
                    key={state.id}
                    className='border-b border-white/40 transition last:border-0 hover:bg-white/40 dark:border-white/5 dark:hover:bg-white/5'
                  >
                    <td className='px-4 py-3.5 align-middle'>
                      <input
                        type='checkbox'
                        aria-label={`Select ${state.name}`}
                        checked={selected.has(state.id)}
                        onChange={() => toggleSelected(state.id)}
                        className='size-4 accent-[var(--primary)]'
                      />
                    </td>
                    <td className='px-3 py-3.5 align-middle text-xs font-semibold text-muted-foreground'>
                      #{state.id}
                    </td>
                    <td className='px-3 py-3.5 align-middle'>
                      <div className='flex items-center gap-2'>
                        <span className='font-semibold'>{state.name}</span>
                        {state.abbreviation ? (
                          <span className='inline-flex items-center rounded-full border border-foreground/10 bg-foreground/5 px-2 py-0.5 text-[0.68rem] font-semibold text-foreground/80'>
                            {state.abbreviation}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className='px-3 py-3.5 align-middle'>
                      <span className='font-medium'>{state.countryName ?? '—'}</span>
                      {state.countryCode ? (
                        <span className='ml-1.5 text-xs text-muted-foreground'>({state.countryCode})</span>
                      ) : null}
                    </td>
                    <td className='px-3 py-3.5 align-middle font-semibold'>{state.citiesCount}</td>
                    <td className='px-3 py-3.5 align-middle font-semibold'>{state.propertiesCount}</td>
                    <td className='px-3 py-3.5 align-middle'>
                      <AuditStamp at={state.createdAt} by={state.createdBy} />
                    </td>
                    <td className='px-3 py-3.5 align-middle'>
                      <AuditStamp at={state.updatedAt} by={state.updatedBy} />
                    </td>
                    <td className='px-4 py-3.5 align-middle'>
                      <div className='flex items-center justify-end gap-1.5'>
                        <Button
                          type='button'
                          variant='ghost'
                          size='icon-sm'
                          title='Edit'
                          aria-label='Edit state'
                          onClick={() => openEdit(state)}
                          className='rounded-lg'
                        >
                          <Pencil className='size-4' />
                        </Button>
                        <Button
                          type='button'
                          variant='ghost'
                          size='icon-sm'
                          title='Delete'
                          aria-label='Delete state'
                          onClick={() => setDeleteTarget(state)}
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
            Showing {filtered.length} of {states.length} state{states.length === 1 ? '' : 's'}
          </span>
          {selected.size > 0 ? <span>{selected.size} selected</span> : null}
        </div>
      </section>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit state' : 'Add state'}</DialogTitle>
            <DialogDescription>
              {editing ? 'Update the details for this state.' : 'Create a new state inside a country.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <div>
                <label htmlFor='state-name' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Name
                </label>
                <Input
                  id='state-name'
                  required
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder='e.g. New Jersey'
                  className={glassField}
                />
              </div>
              <div>
                <label htmlFor='state-abbr' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Abbreviation
                </label>
                <Input
                  id='state-abbr'
                  value={form.abbreviation}
                  onChange={(event) => setForm((prev) => ({ ...prev, abbreviation: event.target.value }))}
                  placeholder='e.g. NJ'
                  maxLength={20}
                  className={glassField}
                />
              </div>
              <div className='sm:col-span-2'>
                <label htmlFor='state-country' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Country
                </label>
                <select
                  id='state-country'
                  required
                  value={form.countryId}
                  onChange={(event) => setForm((prev) => ({ ...prev, countryId: event.target.value }))}
                  className={glassSelect}
                >
                  <option value=''>Select country</option>
                  {countries.map((country) => (
                    <option key={country.id} value={country.id}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {formError ? <p className='text-sm font-medium text-rose-600 dark:text-rose-300'>{formError}</p> : null}
            <DialogFooter>
              <Button type='button' variant='outline' onClick={() => setDialogOpen(false)} disabled={saving} className='rounded-xl'>
                Cancel
              </Button>
              <Button type='submit' disabled={saving} className='rounded-xl'>
                {saving ? <Loader2 className='size-4 animate-spin' /> : null}
                {editing ? 'Save changes' : 'Create state'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => (open ? null : setDeleteTarget(null))}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Delete state</DialogTitle>
            <DialogDescription>
              &ldquo;{deleteTarget?.name}&rdquo; will be permanently removed. States with cities or properties cannot be
              deleted. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setDeleteTarget(null)} disabled={deleting} className='rounded-xl'>
              Cancel
            </Button>
            <Button variant='destructive' onClick={confirmDelete} disabled={deleting} className='rounded-xl'>
              {deleting ? <Loader2 className='size-4 animate-spin' /> : <Trash2 className='size-4' />}
              Delete state
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
