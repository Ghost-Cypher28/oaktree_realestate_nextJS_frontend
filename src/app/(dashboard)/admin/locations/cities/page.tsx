'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { Filter, Loader2, MapPin, Pencil, Plus, RefreshCw, Search, Star, Trash2 } from 'lucide-react'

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
import { apiFetch, getApiErrorMessage, mediaUrl } from '@/lib/api'
import { glassField, glassSelect } from '@/lib/styles'
import type { AdminCity, AdminCountry, AdminState, CityPayload } from '@/lib/types'
import { cn } from '@/lib/utils'

interface CityForm {
  name: string
  slug: string
  countryId: string
  stateId: string
  latitude: string
  longitude: string
  imageUrl: string
  featured: boolean
}

const EMPTY_FORM: CityForm = {
  name: '',
  slug: '',
  countryId: '',
  stateId: '',
  latitude: '',
  longitude: '',
  imageUrl: '',
  featured: false
}

function toOptionalNumber(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

export default function AdminCitiesPage() {
  const { toast } = useToast()

  const [cities, setCities] = useState<AdminCity[]>([])
  const [countries, setCountries] = useState<AdminCountry[]>([])
  const [states, setStates] = useState<AdminState[]>([])
  const [loading, setLoading] = useState(true)
  const [reloading, setReloading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [countryFilter, setCountryFilter] = useState('all')
  const [stateFilter, setStateFilter] = useState('all')
  const [selected, setSelected] = useState<Set<number>>(new Set())

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCity | null>(null)
  const [form, setForm] = useState<CityForm>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<AdminCity | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async (soft = false) => {
    if (soft) setReloading(true)
    else setLoading(true)
    setError(null)
    try {
      const [cityList, countryList, stateList] = await Promise.all([
        apiFetch<AdminCity[]>('/api/admin/locations/cities', { cache: 'no-store' }),
        apiFetch<AdminCountry[]>('/api/admin/locations/countries', { cache: 'no-store' }),
        apiFetch<AdminState[]>('/api/admin/locations/states', { cache: 'no-store' })
      ])
      setCities(cityList ?? [])
      setCountries(countryList ?? [])
      setStates(stateList ?? [])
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

  const filterStates = useMemo(
    () => (countryFilter === 'all' ? states : states.filter((state) => String(state.countryId ?? '') === countryFilter)),
    [states, countryFilter]
  )

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return cities.filter((city) => {
      if (countryFilter !== 'all' && String(city.countryId ?? '') !== countryFilter) return false
      if (stateFilter !== 'all' && String(city.stateId ?? '') !== stateFilter) return false
      if (!needle) return true
      return (
        city.name.toLowerCase().includes(needle) ||
        city.slug.toLowerCase().includes(needle) ||
        (city.stateName ?? '').toLowerCase().includes(needle) ||
        (city.countryName ?? '').toLowerCase().includes(needle)
      )
    })
  }, [cities, search, countryFilter, stateFilter])

  const dialogStates = useMemo(
    () => (form.countryId ? states.filter((state) => String(state.countryId ?? '') === form.countryId) : states),
    [states, form.countryId]
  )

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
      if (filtered.length > 0 && filtered.every((city) => prev.has(city.id))) return new Set()
      return new Set(filtered.map((city) => city.id))
    })
  }

  function openCreate() {
    setEditing(null)
    setForm({ ...EMPTY_FORM, countryId: countries[0] ? String(countries[0].id) : '' })
    setFormError(null)
    setDialogOpen(true)
  }

  function openEdit(city: AdminCity) {
    setEditing(city)
    setForm({
      name: city.name,
      slug: city.slug,
      countryId: city.countryId ? String(city.countryId) : '',
      stateId: city.stateId ? String(city.stateId) : '',
      latitude: city.latitude !== undefined && city.latitude !== null ? String(city.latitude) : '',
      longitude: city.longitude !== undefined && city.longitude !== null ? String(city.longitude) : '',
      imageUrl: city.imageUrl ?? '',
      featured: city.featured
    })
    setFormError(null)
    setDialogOpen(true)
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!form.name.trim()) {
      setFormError('City name is required.')
      return
    }
    if (!form.stateId) {
      setFormError('Please select a state.')
      return
    }
    setSaving(true)
    setFormError(null)
    const payload: CityPayload = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      stateId: Number(form.stateId),
      latitude: toOptionalNumber(form.latitude),
      longitude: toOptionalNumber(form.longitude),
      imageUrl: form.imageUrl.trim() || undefined,
      featured: form.featured
    }
    try {
      if (editing) {
        await apiFetch(`/api/admin/locations/cities/${editing.id}`, { method: 'PUT', body: payload })
        toast(`"${payload.name}" was updated.`)
      } else {
        await apiFetch('/api/admin/locations/cities', { method: 'POST', body: payload })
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
      await apiFetch(`/api/admin/locations/cities/${deleteTarget.id}`, { method: 'DELETE' })
      toast(`"${deleteTarget.name}" was deleted.`)
      setDeleteTarget(null)
      await load(true)
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  const activeFilters = (countryFilter !== 'all' ? 1 : 0) + (stateFilter !== 'all' ? 1 : 0)

  return (
    <div className='space-y-6'>
      <LocationsHeader
        title='Cities'
        description='Manage the cities buyers can choose. Every property is saved with its city, state and country.'
        actions={
          <Button onClick={openCreate} className='h-11 rounded-xl px-5 font-semibold shadow-lg shadow-primary/30'>
            <Plus className='size-4' />
            Add city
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
              {activeFilters > 0 ? `${activeFilters} filter${activeFilters === 1 ? '' : 's'}` : 'Filters'}
            </span>
            <select
              value={countryFilter}
              onChange={(event) => {
                setCountryFilter(event.target.value)
                setStateFilter('all')
              }}
              aria-label='Filter by country'
              className={cn(glassSelect, 'h-10 w-auto min-w-40')}
            >
              <option value='all'>All countries</option>
              {countries.map((country) => (
                <option key={country.id} value={country.id}>
                  {country.name}
                </option>
              ))}
            </select>
            <select
              value={stateFilter}
              onChange={(event) => setStateFilter(event.target.value)}
              aria-label='Filter by state'
              className={cn(glassSelect, 'h-10 w-auto min-w-40')}
            >
              <option value='all'>All states</option>
              {filterStates.map((state) => (
                <option key={state.id} value={state.id}>
                  {state.name}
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
                placeholder='Search cities…'
                aria-label='Search cities'
                className={cn(glassField, 'h-10 w-56 pr-9 pl-3.5')}
              />
              <Search className='pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground' />
            </form>
            <Button
              type='button'
              variant='outline'
              size='icon'
              aria-label='Reload cities'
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
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className='h-14 w-full rounded-xl' />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            className='m-4 rounded-2xl'
            icon={<MapPin className='size-7' />}
            title={cities.length === 0 ? 'No cities yet' : 'No cities match your filters'}
            description={
              cities.length === 0
                ? 'Add a city so properties can be assigned a location.'
                : 'Try clearing the search or choosing another state.'
            }
            action={
              <Button onClick={openCreate} className='h-11 rounded-xl px-5 font-semibold'>
                <Plus className='size-4' />
                Add city
              </Button>
            }
          />
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[1120px] text-left text-sm'>
              <thead>
                <tr className='border-b border-white/50 bg-white/25 text-[0.68rem] tracking-wider text-muted-foreground uppercase dark:border-white/10 dark:bg-white/[0.03]'>
                  <th className='w-12 px-4 py-3'>
                    <input
                      type='checkbox'
                      aria-label='Select all cities'
                      checked={filtered.length > 0 && filtered.every((city) => selected.has(city.id))}
                      onChange={toggleAll}
                      className='size-4 accent-[var(--primary)]'
                    />
                  </th>
                  <th className='w-16 px-3 py-3 font-semibold'>ID</th>
                  <th className='px-3 py-3 font-semibold'>Name</th>
                  <th className='px-3 py-3 font-semibold'>State</th>
                  <th className='px-3 py-3 font-semibold'>Country</th>
                  <th className='px-3 py-3 font-semibold'>Coordinates</th>
                  <th className='px-3 py-3 font-semibold'>Properties</th>
                  <th className='px-3 py-3 font-semibold'>Created at</th>
                  <th className='px-3 py-3 font-semibold'>Updated at</th>
                  <th className='px-4 py-3 text-right font-semibold'>Operations</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((city) => {
                  const image = mediaUrl(city.imageUrl)
                  return (
                    <tr
                      key={city.id}
                      className='border-b border-white/40 transition last:border-0 hover:bg-white/40 dark:border-white/5 dark:hover:bg-white/5'
                    >
                      <td className='px-4 py-3.5 align-middle'>
                        <input
                          type='checkbox'
                          aria-label={`Select ${city.name}`}
                          checked={selected.has(city.id)}
                          onChange={() => toggleSelected(city.id)}
                          className='size-4 accent-[var(--primary)]'
                        />
                      </td>
                      <td className='px-3 py-3.5 align-middle text-xs font-semibold text-muted-foreground'>
                        #{city.id}
                      </td>
                      <td className='px-3 py-3.5 align-middle'>
                        <div className='flex items-center gap-2.5'>
                          {image ? (
                            <div className='relative size-9 shrink-0 overflow-hidden rounded-lg bg-foreground/5'>
                              <Image src={image} alt={city.name} fill sizes='36px' className='object-cover' />
                            </div>
                          ) : null}
                          <div className='min-w-0'>
                            <div className='flex items-center gap-2'>
                              <span className='font-semibold'>{city.name}</span>
                              {city.featured ? (
                                <span className='inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[0.62rem] font-bold text-primary'>
                                  <Star className='size-3 fill-current' /> Featured
                                </span>
                              ) : null}
                            </div>
                            <span className='mt-0.5 block text-xs text-muted-foreground'>/{city.slug}</span>
                          </div>
                        </div>
                      </td>
                      <td className='px-3 py-3.5 align-middle'>
                        <span className='font-medium'>{city.stateName ?? '—'}</span>
                        {city.stateAbbreviation ? (
                          <span className='ml-1.5 inline-flex items-center rounded-full border border-foreground/10 bg-foreground/5 px-2 py-0.5 text-[0.68rem] font-semibold text-foreground/80'>
                            {city.stateAbbreviation}
                          </span>
                        ) : null}
                      </td>
                      <td className='px-3 py-3.5 align-middle'>
                        {city.countryName ?? '—'}
                        {city.countryCode ? (
                          <span className='ml-1.5 text-xs text-muted-foreground'>({city.countryCode})</span>
                        ) : null}
                      </td>
                      <td className='px-3 py-3.5 align-middle text-xs text-muted-foreground'>
                        {city.latitude !== undefined && city.latitude !== null ? Number(city.latitude).toFixed(4) : '—'}
                        <br />
                        {city.longitude !== undefined && city.longitude !== null ? Number(city.longitude).toFixed(4) : '—'}
                      </td>
                      <td className='px-3 py-3.5 align-middle font-semibold'>{city.propertiesCount}</td>
                      <td className='px-3 py-3.5 align-middle'>
                        <AuditStamp at={city.createdAt} by={city.createdBy} />
                      </td>
                      <td className='px-3 py-3.5 align-middle'>
                        <AuditStamp at={city.updatedAt} by={city.updatedBy} />
                      </td>
                      <td className='px-4 py-3.5 align-middle'>
                        <div className='flex items-center justify-end gap-1.5'>
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon-sm'
                            title='Edit'
                            aria-label='Edit city'
                            onClick={() => openEdit(city)}
                            className='rounded-lg'
                          >
                            <Pencil className='size-4' />
                          </Button>
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon-sm'
                            title='Delete'
                            aria-label='Delete city'
                            onClick={() => setDeleteTarget(city)}
                            className='rounded-lg text-rose-600 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-300'
                          >
                            <Trash2 className='size-4' />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className='flex items-center justify-between border-t border-white/50 px-4 py-3 text-xs text-muted-foreground dark:border-white/10'>
          <span>
            Showing {filtered.length} of {cities.length} cit{cities.length === 1 ? 'y' : 'ies'}
          </span>
          {selected.size > 0 ? <span>{selected.size} selected</span> : null}
        </div>
      </section>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className='glass-strong max-h-[90vh] overflow-y-auto rounded-3xl'>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit city' : 'Add city'}</DialogTitle>
            <DialogDescription>
              {editing ? 'Update the details for this city.' : 'Create a new city inside a state and country.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <div>
                <label htmlFor='city-name' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Name
                </label>
                <Input
                  id='city-name'
                  required
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder='e.g. Newark'
                  className={glassField}
                />
              </div>
              <div>
                <label htmlFor='city-slug' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Slug <span className='font-normal'>(optional)</span>
                </label>
                <Input
                  id='city-slug'
                  value={form.slug}
                  onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))}
                  placeholder='Generated from the name'
                  className={glassField}
                />
              </div>
              <div>
                <label htmlFor='city-country' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Country
                </label>
                <select
                  id='city-country'
                  value={form.countryId}
                  onChange={(event) => {
                    const countryId = event.target.value
                    setForm((prev) => {
                      const currentState = states.find((state) => String(state.id) === prev.stateId)
                      const keepState = !countryId || String(currentState?.countryId ?? '') === countryId
                      return { ...prev, countryId, stateId: keepState ? prev.stateId : '' }
                    })
                  }}
                  className={glassSelect}
                >
                  <option value=''>All countries</option>
                  {countries.map((country) => (
                    <option key={country.id} value={country.id}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor='city-state' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  State
                </label>
                <select
                  id='city-state'
                  required
                  value={form.stateId}
                  onChange={(event) => {
                    const stateId = event.target.value
                    const match = states.find((state) => String(state.id) === stateId)
                    setForm((prev) => ({
                      ...prev,
                      stateId,
                      countryId: match?.countryId ? String(match.countryId) : prev.countryId
                    }))
                  }}
                  className={glassSelect}
                >
                  <option value=''>Select state</option>
                  {dialogStates.map((state) => (
                    <option key={state.id} value={state.id}>
                      {state.name}
                      {state.countryName ? ` — ${state.countryName}` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor='city-lat' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Latitude <span className='font-normal'>(optional)</span>
                </label>
                <Input
                  id='city-lat'
                  type='number'
                  step='any'
                  min={-90}
                  max={90}
                  value={form.latitude}
                  onChange={(event) => setForm((prev) => ({ ...prev, latitude: event.target.value }))}
                  placeholder='e.g. 40.7357'
                  className={glassField}
                />
              </div>
              <div>
                <label htmlFor='city-lng' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Longitude <span className='font-normal'>(optional)</span>
                </label>
                <Input
                  id='city-lng'
                  type='number'
                  step='any'
                  min={-180}
                  max={180}
                  value={form.longitude}
                  onChange={(event) => setForm((prev) => ({ ...prev, longitude: event.target.value }))}
                  placeholder='e.g. -74.1724'
                  className={glassField}
                />
              </div>
              <div className='sm:col-span-2'>
                <label htmlFor='city-image' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Image URL <span className='font-normal'>(optional)</span>
                </label>
                <Input
                  id='city-image'
                  value={form.imageUrl}
                  onChange={(event) => setForm((prev) => ({ ...prev, imageUrl: event.target.value }))}
                  placeholder='/images/cities/city-01.jpg or /uploads/…'
                  className={glassField}
                />
              </div>
              <label className='flex items-center gap-2 text-sm font-medium sm:col-span-2'>
                <input
                  type='checkbox'
                  checked={form.featured}
                  onChange={(event) => setForm((prev) => ({ ...prev, featured: event.target.checked }))}
                  className='size-4 accent-[var(--primary)]'
                />
                Featured city
              </label>
            </div>
            {formError ? <p className='text-sm font-medium text-rose-600 dark:text-rose-300'>{formError}</p> : null}
            <DialogFooter>
              <Button type='button' variant='outline' onClick={() => setDialogOpen(false)} disabled={saving} className='rounded-xl'>
                Cancel
              </Button>
              <Button type='submit' disabled={saving} className='rounded-xl'>
                {saving ? <Loader2 className='size-4 animate-spin' /> : null}
                {editing ? 'Save changes' : 'Create city'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => (open ? null : setDeleteTarget(null))}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Delete city</DialogTitle>
            <DialogDescription>
              &ldquo;{deleteTarget?.name}&rdquo; will be permanently removed. Cities used by existing properties cannot
              be deleted. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setDeleteTarget(null)} disabled={deleting} className='rounded-xl'>
              Cancel
            </Button>
            <Button variant='destructive' onClick={confirmDelete} disabled={deleting} className='rounded-xl'>
              {deleting ? <Loader2 className='size-4 animate-spin' /> : <Trash2 className='size-4' />}
              Delete city
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
