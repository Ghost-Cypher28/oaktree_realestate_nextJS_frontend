'use client'

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  Bath,
  BedDouble,
  BookmarkCheck,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  Filter,
  ImageOff,
  LayoutGrid,
  List,
  Loader2,
  Mail,
  MapPin,
  MoreVertical,
  Pencil,
  Plus,
  RefreshCw,
  Ruler,
  Search,
  Star,
  Trash2,
  X
} from 'lucide-react'

import { PageHeader, Pagination } from '@/components/dashboard/ui'
import { useToast } from '@/components/providers/toast-provider'
import { EmptyState, StatusBadge } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, buildQuery, getApiErrorMessage, mediaUrl } from '@/lib/api'
import { formatDate, formatNumber, formatPrice, formatRelative, typeLabel } from '@/lib/format'
import { glassField, glassSelect } from '@/lib/styles'
import type { PageResponse, PropertyCard } from '@/lib/types'
import { cn } from '@/lib/utils'

type ModerationFilter = 'all' | 'pending' | 'approved' | 'rejected'

interface SavedSearch {
  id: string
  name: string
  keyword: string
  moderation: ModerationFilter
  sort: string
}

const MODERATION_OPTIONS: { value: ModerationFilter; label: string }[] = [
  { value: 'all', label: 'All properties' },
  { value: 'pending', label: 'Pending review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' }
]

const SORT_OPTIONS = [
  { value: 'latest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'name_asc', label: 'Name A–Z' }
]

const SAVED_KEY = 'oaktree_saved_searches'

function normalizeModeration(value: string | null): ModerationFilter {
  if (value === 'pending' || value === 'approved' || value === 'rejected') return value
  return 'all'
}

export default function AdminPropertiesPage() {
  return (
    <Suspense fallback={<PropertiesSkeleton />}>
      <AdminProperties />
    </Suspense>
  )
}

function PropertiesSkeleton() {
  return (
    <div className='space-y-6'>
      <Skeleton className='h-20 w-full rounded-3xl' />
      <Skeleton className='h-12 w-full rounded-2xl' />
      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className='h-80 rounded-2xl' />
        ))}
      </div>
    </div>
  )
}

function AdminProperties() {
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const initialKeyword = searchParams.get('keyword') ?? ''
  const initialModeration = normalizeModeration(searchParams.get('moderation'))

  const [keywordInput, setKeywordInput] = useState(initialKeyword)
  const [keyword, setKeyword] = useState(initialKeyword)
  const [moderation, setModeration] = useState<ModerationFilter>(initialModeration)
  const [sort, setSort] = useState('latest')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [page, setPage] = useState(1)

  const [data, setData] = useState<PageResponse<PropertyCard> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)

  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [busyId, setBusyId] = useState<number | null>(null)
  const [bulkBusy, setBulkBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<PropertyCard | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_KEY)
      if (raw) setSavedSearches(JSON.parse(raw) as SavedSearch[])
    } catch {
      /* storage unavailable */
    }
  }, [])

  const persistSaved = useCallback((next: SavedSearch[]) => {
    setSavedSearches(next)
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next))
    } catch {
      /* storage unavailable */
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const query = buildQuery({ keyword, moderation: moderation === 'all' ? undefined : moderation, sort, page, perPage: 12 })
      const result = await apiFetch<PageResponse<PropertyCard>>(`/api/admin/properties?${query}`, { cache: 'no-store' })
      setData(result)
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [keyword, moderation, sort, page])

  useEffect(() => {
    load()
  }, [load])

  const items = data?.data ?? []
  const total = data?.total ?? 0

  function applySearch(event: React.FormEvent) {
    event.preventDefault()
    setSelected(new Set())
    setPage(1)
    setKeyword(keywordInput.trim())
  }

  function changeModeration(value: ModerationFilter) {
    setSelected(new Set())
    setPage(1)
    setModeration(value)
  }

  function changeSort(value: string) {
    setSelected(new Set())
    setPage(1)
    setSort(value)
  }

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
      if (prev.size === items.length) return new Set()
      return new Set(items.map((item) => item.id))
    })
  }

  async function moderate(
    property: PropertyCard,
    changes: { moderation?: 'pending' | 'approved' | 'rejected'; featured?: boolean; published?: boolean },
    successMessage: string
  ) {
    setBusyId(property.id)
    try {
      await apiFetch(`/api/admin/properties/${property.id}/moderation`, {
        method: 'PATCH',
        body: {
          moderation: changes.moderation ?? property.moderation,
          featured: changes.featured,
          published: changes.published
        }
      })
      toast(successMessage)
      await load()
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await apiFetch(`/api/account/properties/${deleteTarget.id}`, { method: 'DELETE' })
      toast(`"${deleteTarget.name}" was deleted.`)
      setDeleteTarget(null)
      if (items.length === 1 && page > 1) setPage(page - 1)
      else await load()
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  async function applyBulk(action: 'approve' | 'reject' | 'delete') {
    const ids = [...selected]
    if (ids.length === 0) return
    setBulkBusy(true)
    try {
      for (const id of ids) {
        if (action === 'delete') {
          await apiFetch(`/api/account/properties/${id}`, { method: 'DELETE' })
        } else if (action === 'approve') {
          await apiFetch(`/api/admin/properties/${id}/moderation`, {
            method: 'PATCH',
            body: { moderation: 'approved', published: true }
          })
        } else {
          await apiFetch(`/api/admin/properties/${id}/moderation`, {
            method: 'PATCH',
            body: { moderation: 'rejected', published: false }
          })
        }
      }
      toast(
        action === 'delete'
          ? `${ids.length} propert${ids.length === 1 ? 'y' : 'ies'} deleted.`
          : `${ids.length} propert${ids.length === 1 ? 'y' : 'ies'} ${action === 'approve' ? 'approved' : 'rejected'}.`
      )
      setSelected(new Set())
      await load()
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setBulkBusy(false)
    }
  }

  async function exportCsv() {
    setExporting(true)
    try {
      const query = buildQuery({
        keyword,
        moderation: moderation === 'all' ? undefined : moderation,
        sort,
        page: 1,
        perPage: 48
      })
      const result = await apiFetch<PageResponse<PropertyCard>>(`/api/admin/properties?${query}`, { cache: 'no-store' })
      const rows = result.data ?? []
      const headers = [
        'ID', 'Name', 'Type', 'Category', 'Price', 'Period', 'City', 'State', 'Address', 'Bedrooms',
        'Bathrooms', 'Square', 'Moderation', 'Published', 'Featured', 'Author', 'Author Email', 'Created At'
      ]
      const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`
      const lines = [
        headers.join(','),
        ...rows.map((row) =>
          [
            row.id, row.name, row.typeName, row.categoryName, row.price, row.period, row.cityName,
            row.stateAbbreviation, row.address, row.bedrooms, row.bathrooms, row.square, row.moderation,
            row.published, row.featured, row.authorName, row.authorEmail, row.createdAt
          ]
            .map(escape)
            .join(',')
        )
      ]
      const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `oaktree-properties-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
      toast(`Exported ${rows.length} propert${rows.length === 1 ? 'y' : 'ies'} to CSV.`)
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setExporting(false)
    }
  }

  function saveSearch() {
    const name =
      [keyword ? `“${keyword}”` : 'All properties', moderation !== 'all' ? moderation : '', sort !== 'latest' ? sort.replace('_', ' ') : '']
        .filter(Boolean)
        .join(' · ') || 'All properties'
    const entry: SavedSearch = {
      id: `${Date.now()}`,
      name,
      keyword,
      moderation,
      sort
    }
    persistSaved([entry, ...savedSearches.filter((item) => item.name !== entry.name)].slice(0, 8))
    toast('Search saved to this device.')
  }

  function applySaved(entry: SavedSearch) {
    setKeywordInput(entry.keyword)
    setKeyword(entry.keyword)
    setModeration(entry.moderation)
    setSort(entry.sort)
    setSelected(new Set())
    setPage(1)
  }

  const statCounts = useMemo(() => ({ selected: selected.size, total }), [selected.size, total])

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Properties'
        description='Browse, moderate and manage every listing across the marketplace.'
        actions={
          <>
            <Button variant='outline' onClick={exportCsv} disabled={exporting} className='h-11 rounded-xl border-white/70 bg-white/60 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
              {exporting ? <Loader2 className='size-4 animate-spin' /> : <Download className='size-4' />}
              Export
            </Button>
            <Button asChild className='h-11 rounded-xl px-5 font-semibold shadow-lg shadow-primary/30'>
              <Link href='/account/properties/new'>
                <Plus className='size-4' />
                Add Property
              </Link>
            </Button>
          </>
        }
      />

      <div className='flex flex-col gap-3'>
        <div className='flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between'>
          <form onSubmit={applySearch} className='flex w-full max-w-xl items-center gap-2'>
            <div className='relative flex-1'>
              <Search className='pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground' />
              <input
                value={keywordInput}
                onChange={(event) => setKeywordInput(event.target.value)}
                placeholder='Search by name, city, agent or #id…'
                className={cn(glassField, 'w-full pr-9 pl-10')}
              />
              {keywordInput ? (
                <button
                  type='button'
                  aria-label='Clear search'
                  onClick={() => {
                    setKeywordInput('')
                    setKeyword('')
                    setPage(1)
                  }}
                  className='absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground'
                >
                  <X className='size-4' />
                </button>
              ) : null}
            </div>
            <Button type='submit' variant='outline' className='h-11 shrink-0 rounded-xl border-white/70 bg-white/60 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
              Search
            </Button>
          </form>

          <div className='flex flex-wrap items-center gap-2'>
            <Button variant='outline' onClick={saveSearch} className='h-11 rounded-xl border-white/70 bg-white/60 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
              <BookmarkCheck className='size-4' />
              Save Search
            </Button>
            {savedSearches.length > 0 ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant='outline' className='h-11 rounded-xl border-white/70 bg-white/60 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
                    Saved
                    <ChevronDown className='size-4' />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end' className='glass-strong w-64 rounded-2xl border-white/50 p-1.5 dark:border-white/10'>
                  <DropdownMenuLabel>Saved searches</DropdownMenuLabel>
                  {savedSearches.map((entry) => (
                    <DropdownMenuItem
                      key={entry.id}
                      onClick={() => applySaved(entry)}
                      className='cursor-pointer justify-between gap-2 rounded-xl px-2.5 py-2'
                    >
                      <span className='truncate'>{entry.name}</span>
                      <button
                        type='button'
                        aria-label='Remove saved search'
                        onClick={(event) => {
                          event.stopPropagation()
                          persistSaved(savedSearches.filter((item) => item.id !== entry.id))
                        }}
                        className='rounded-md p-1 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500'
                      >
                        <X className='size-3.5' />
                      </button>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='outline'
                  disabled={bulkBusy}
                  className='h-11 rounded-xl border-white/70 bg-white/60 backdrop-blur-md dark:border-white/10 dark:bg-white/5'
                >
                  {bulkBusy ? <Loader2 className='size-4 animate-spin' /> : null}
                  Bulk Action
                  {statCounts.selected > 0 ? (
                    <span className='ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[0.62rem] font-bold text-primary-foreground'>
                      {statCounts.selected}
                    </span>
                  ) : null}
                  <ChevronDown className='size-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='glass-strong w-56 rounded-2xl border-white/50 p-1.5 dark:border-white/10'>
                <DropdownMenuLabel>Apply to {statCounts.selected} selected</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled={statCounts.selected === 0} onClick={() => applyBulk('approve')} className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'>
                  <Check className='size-4 text-emerald-600' />
                  Approve & publish
                </DropdownMenuItem>
                <DropdownMenuItem disabled={statCounts.selected === 0} onClick={() => applyBulk('reject')} className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'>
                  <X className='size-4 text-amber-600' />
                  Reject selected
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={statCounts.selected === 0}
                  variant='destructive'
                  onClick={() => applyBulk('delete')}
                  className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'
                >
                  <Trash2 className='size-4' />
                  Delete selected
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className='flex h-11 items-center rounded-xl border border-white/70 bg-white/60 p-1 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
              <button
                type='button'
                aria-label='Grid view'
                title='Grid view'
                onClick={() => setView('grid')}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-lg transition',
                  view === 'grid' ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25' : 'text-muted-foreground hover:text-primary'
                )}
              >
                <LayoutGrid className='size-4' />
              </button>
              <button
                type='button'
                aria-label='List view'
                title='List view'
                onClick={() => setView('list')}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-lg transition',
                  view === 'list' ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25' : 'text-muted-foreground hover:text-primary'
                )}
              >
                <List className='size-4' />
              </button>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='outline' className='h-11 rounded-xl border-white/70 bg-white/60 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
                  <Filter className='size-4' />
                  Filter
                  {moderation !== 'all' ? (
                    <span className='ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[0.62rem] font-bold text-primary-foreground'>1</span>
                  ) : null}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='glass-strong w-52 rounded-2xl border-white/50 p-1.5 dark:border-white/10'>
                <DropdownMenuLabel>Moderation status</DropdownMenuLabel>
                {MODERATION_OPTIONS.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => changeModeration(option.value)}
                    className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'
                  >
                    <span className='flex-1'>{option.label}</span>
                    {moderation === option.value ? <Check className='size-4 text-primary' /> : null}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <select
              value={sort}
              onChange={(event) => changeSort(event.target.value)}
              aria-label='Sort properties'
              className={cn(glassSelect, 'h-11 w-auto')}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <Button
              variant='outline'
              size='icon'
              aria-label='Reload properties'
              title='Reload'
              onClick={() => load()}
              disabled={loading}
              className='size-11 rounded-xl border-white/70 bg-white/60 backdrop-blur-md dark:border-white/10 dark:bg-white/5'
            >
              <RefreshCw className={cn('size-4', loading && 'animate-spin')} />
            </Button>
          </div>
        </div>
      </div>

      {error ? (
        <div className='glass flex flex-col items-start gap-3 rounded-2xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={load}>
            Try again
          </Button>
        </div>
      ) : null}

      {loading && !data ? (
        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className='h-80 rounded-2xl' />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ImageOff className='size-7' />}
          title='No properties found'
          description={
            keyword || moderation !== 'all'
              ? 'Try changing your search or moderation filter.'
              : 'Add your first property to get started.'
          }
          action={
            <Button asChild className='h-11 rounded-xl px-5 font-semibold'>
              <Link href='/account/properties/new'>
                <Plus className='size-4' />
                Add Property
              </Link>
            </Button>
          }
        />
      ) : view === 'grid' ? (
        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'>
          {items.map((property) => (
            <PropertyGridCard
              key={property.id}
              property={property}
              selected={selected.has(property.id)}
              busy={busyId === property.id}
              onToggle={() => toggleSelected(property.id)}
              onModerate={moderate}
              onDelete={() => setDeleteTarget(property)}
            />
          ))}
        </div>
      ) : (
        <div className='glass overflow-hidden rounded-3xl'>
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[900px] text-left text-sm'>
              <thead>
                <tr className='border-b border-white/50 text-[0.68rem] tracking-wider text-muted-foreground uppercase dark:border-white/10'>
                  <th className='w-12 px-4 py-3'>
                    <input
                      type='checkbox'
                      aria-label='Select all properties'
                      checked={selected.size === items.length && items.length > 0}
                      onChange={toggleAll}
                      className='size-4 accent-[var(--primary)]'
                    />
                  </th>
                  <th className='px-3 py-3 font-semibold'>Property</th>
                  <th className='px-3 py-3 font-semibold'>Category</th>
                  <th className='px-3 py-3 font-semibold'>Price</th>
                  <th className='px-3 py-3 font-semibold'>Location</th>
                  <th className='px-3 py-3 font-semibold'>Status</th>
                  <th className='px-3 py-3 text-right font-semibold'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((property) => (
                  <PropertyListRow
                    key={property.id}
                    property={property}
                    selected={selected.has(property.id)}
                    busy={busyId === property.id}
                    onToggle={() => toggleSelected(property.id)}
                    onModerate={moderate}
                    onDelete={() => setDeleteTarget(property)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data ? (
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <p className='text-xs text-muted-foreground'>
            Showing {items.length} of {formatNumber(total)} matching propert{total === 1 ? 'y' : 'ies'}
          </p>
          <Pagination page={data.page} lastPage={data.lastPage} onChange={(next) => setPage(next)} />
        </div>
      ) : null}

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => (open ? null : setDeleteTarget(null))}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Delete property</DialogTitle>
            <DialogDescription>
              This permanently removes &ldquo;{deleteTarget?.name}&rdquo;, its reviews and consultation requests. This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setDeleteTarget(null)} disabled={deleting} className='rounded-xl'>
              Cancel
            </Button>
            <Button variant='destructive' onClick={confirmDelete} disabled={deleting} className='rounded-xl'>
              {deleting ? <Loader2 className='size-4 animate-spin' /> : <Trash2 className='size-4' />}
              Delete property
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface CardProps {
  property: PropertyCard
  selected: boolean
  busy: boolean
  onToggle: () => void
  onModerate: (
    property: PropertyCard,
    changes: { moderation?: 'pending' | 'approved' | 'rejected'; featured?: boolean; published?: boolean },
    successMessage: string
  ) => void
  onDelete: () => void
}

function moderationChip(moderation: string): string {
  if (moderation === 'approved') return 'bg-emerald-500 text-white'
  if (moderation === 'rejected') return 'bg-rose-500 text-white'
  return 'bg-amber-500 text-white'
}

function moderationLabelText(moderation: string): string {
  if (moderation === 'approved') return 'Approved'
  if (moderation === 'rejected') return 'Rejected'
  return 'Pending'
}

function SelectBadge({ selected, onToggle, className }: { selected: boolean; onToggle: () => void; className?: string }) {
  return (
    <button
      type='button'
      aria-label={selected ? 'Deselect property' : 'Select property'}
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        'flex size-6 items-center justify-center rounded-md border transition',
        selected
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-white/70 bg-white/80 text-transparent shadow-sm hover:border-primary dark:border-white/20 dark:bg-black/40',
        className
      )}
    >
      <Check className='size-3.5' />
    </button>
  )
}

function PropertyMenu({ property, busy, onModerate, onDelete }: Omit<CardProps, 'selected' | 'onToggle'>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type='button'
          aria-label={`Actions for ${property.name}`}
          disabled={busy}
          className='flex size-8 items-center justify-center rounded-full border border-white/70 bg-white/90 text-foreground shadow-sm backdrop-blur transition hover:bg-white dark:border-white/20 dark:bg-black/50 dark:text-white'
        >
          {busy ? <Loader2 className='size-4 animate-spin' /> : <MoreVertical className='size-4' />}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='glass-strong w-52 rounded-2xl border-white/50 p-1.5 dark:border-white/10'>
        {property.moderation === 'approved' && property.published ? (
          <DropdownMenuItem asChild className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'>
            <Link href={`/properties/${property.slug}`} target='_blank'>
              <ExternalLink className='size-4 text-muted-foreground' />
              View listing
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem asChild className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'>
          <Link href={`/account/properties/${property.id}/edit`}>
            <Pencil className='size-4 text-muted-foreground' />
            Edit property
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {property.moderation !== 'approved' || !property.published ? (
          <DropdownMenuItem
            onClick={() => onModerate(property, { moderation: 'approved', published: true }, `"${property.name}" approved and published.`)}
            className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'
          >
            <Check className='size-4 text-emerald-600' />
            Approve & publish
          </DropdownMenuItem>
        ) : null}
        {property.moderation !== 'pending' ? (
          <DropdownMenuItem
            onClick={() => onModerate(property, { moderation: 'pending' }, `"${property.name}" moved back to review.`)}
            className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'
          >
            <RefreshCw className='size-4 text-amber-600' />
            Move to pending
          </DropdownMenuItem>
        ) : null}
        {property.moderation !== 'rejected' ? (
          <DropdownMenuItem
            onClick={() => onModerate(property, { moderation: 'rejected', published: false }, `"${property.name}" rejected.`)}
            className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'
          >
            <X className='size-4 text-rose-600' />
            Reject listing
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          onClick={() =>
            onModerate(property, { featured: !property.featured }, property.featured ? 'Removed from featured.' : 'Marked as featured.')
          }
          className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'
        >
          <Star className={cn('size-4', property.featured ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground')} />
          {property.featured ? 'Remove featured' : 'Mark as featured'}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant='destructive' onClick={onDelete} className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'>
          <Trash2 className='size-4' />
          Delete property
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function PropertyGridCard({ property, selected, busy, onToggle, onModerate, onDelete }: CardProps) {
  const cover = mediaUrl(property.image) ?? '/images/properties/prop-01.jpg'
  const mailHref = property.authorEmail
    ? `mailto:${property.authorEmail}?subject=${encodeURIComponent(`About your listing: ${property.name}`)}`
    : undefined

  return (
    <article
      className={cn(
        'glass glass-hover group relative flex flex-col overflow-hidden rounded-2xl transition',
        selected && 'ring-2 ring-primary/60'
      )}
    >
      <div className='relative aspect-[16/11] overflow-hidden bg-foreground/5'>
        <Image
          src={cover}
          alt={property.name}
          fill
          sizes='(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 320px'
          className='object-cover transition-transform duration-500 group-hover:scale-105'
        />
        <div className='absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-black/20' />

        <div className='absolute top-3 left-3 flex flex-wrap items-center gap-1.5'>
          <SelectBadge selected={selected} onToggle={onToggle} />
          <span className={cn('rounded-full px-2.5 py-1 text-[0.62rem] font-bold tracking-wide uppercase shadow-sm', moderationChip(property.moderation))}>
            {moderationLabelText(property.moderation)}
          </span>
          {property.featured ? (
            <span className='rounded-full bg-primary px-2.5 py-1 text-[0.62rem] font-bold tracking-wide text-primary-foreground uppercase shadow-sm'>
              Featured
            </span>
          ) : null}
          {!property.published ? (
            <span className='rounded-full bg-slate-800/80 px-2.5 py-1 text-[0.62rem] font-bold tracking-wide text-white uppercase shadow-sm'>
              Draft
            </span>
          ) : null}
        </div>

        <div className='absolute top-3 right-3'>
          <PropertyMenu property={property} busy={busy} onModerate={onModerate} onDelete={onDelete} />
        </div>

        <div className='absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5'>
          {property.label ? (
            <span className='rounded-full bg-white/90 px-2.5 py-1 text-[0.62rem] font-bold text-foreground shadow-sm'>
              {property.label}
            </span>
          ) : null}
          <span className='rounded-full bg-black/45 px-2.5 py-1 text-[0.62rem] font-bold tracking-wide text-white uppercase backdrop-blur'>
            {typeLabel(property.typeCode)}
          </span>
        </div>
      </div>

      <div className='flex flex-1 flex-col gap-2.5 p-4'>
        <div className='flex items-start justify-between gap-2'>
          <p className='font-heading text-lg leading-none font-semibold tracking-tight'>
            {formatPrice(property.price, property.period, property.currency)}
          </p>
          <span className='text-xs font-semibold text-muted-foreground'>#{property.id}</span>
        </div>

        <h3 className='font-heading line-clamp-1 text-[1rem] font-semibold' title={property.name}>
          {property.name}
        </h3>

        <div className='flex flex-wrap items-center gap-1.5 text-[0.68rem] font-bold tracking-wider uppercase'>
          <span className='text-primary'>{property.categoryName ?? 'Listing'}</span>
          <span className='text-muted-foreground/50'>•</span>
          <span className='text-muted-foreground'>{property.typeName ?? typeLabel(property.typeCode)}</span>
        </div>

        <p className='flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground'>
          <MapPin className='mt-0.5 size-3.5 shrink-0 text-primary/80' />
          <span className='line-clamp-2'>
            {property.address || `${property.cityName ?? 'Unknown city'}${property.stateAbbreviation ? `, ${property.stateAbbreviation}` : ''}`}
          </span>
        </p>

        <p className='text-[0.68rem] font-semibold tracking-wide text-muted-foreground uppercase'>
          {[property.cityName, property.stateAbbreviation, property.countryName].filter(Boolean).join(', ') || 'Location not set'}
        </p>

        <p
          className='text-[0.66rem] leading-relaxed text-muted-foreground'
          title={`Created ${formatDate(property.createdAt, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })} by ${property.createdBy || 'system'}`}
        >
          Updated {formatRelative(property.updatedAt ?? property.createdAt)} by {property.updatedBy || 'system'}
        </p>

        <div className='mt-auto grid grid-cols-3 gap-1.5 rounded-xl border border-white/60 bg-white/50 p-2 text-center dark:border-white/10 dark:bg-white/5'>
          <div className='flex flex-col items-center gap-0.5'>
            <BedDouble className='size-4 text-primary' />
            <span className='text-[0.72rem] font-semibold'>{property.bedrooms ?? '—'} <span className='font-normal text-muted-foreground'>Beds</span></span>
          </div>
          <div className='flex flex-col items-center gap-0.5 border-x border-white/60 dark:border-white/10'>
            <Bath className='size-4 text-primary' />
            <span className='text-[0.72rem] font-semibold'>{property.bathrooms ?? '—'} <span className='font-normal text-muted-foreground'>Baths</span></span>
          </div>
          <div className='flex flex-col items-center gap-0.5'>
            <Ruler className='size-4 text-primary' />
            <span className='text-[0.72rem] font-semibold'>{property.square ? formatNumber(property.square) : '—'} <span className='font-normal text-muted-foreground'>Sqft</span></span>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <Button asChild variant='outline' className='h-9 flex-1 rounded-xl border-white/70 bg-white/55 text-xs font-semibold dark:border-white/10 dark:bg-white/5'>
            <a href={mailHref ?? '#'} aria-disabled={!mailHref} onClick={(event) => !mailHref && event.preventDefault()}>
              <Mail className='size-3.5' />
              Send Mail
            </a>
          </Button>
          <Button asChild variant='outline' size='icon' title='Edit property' aria-label='Edit property' className='size-9 rounded-xl border-white/70 bg-white/55 dark:border-white/10 dark:bg-white/5'>
            <Link href={`/account/properties/${property.id}/edit`}>
              <Pencil className='size-3.5' />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  )
}

function PropertyListRow({ property, selected, busy, onToggle, onModerate, onDelete }: CardProps) {
  const cover = mediaUrl(property.image) ?? '/images/properties/prop-01.jpg'
  const mailHref = property.authorEmail
    ? `mailto:${property.authorEmail}?subject=${encodeURIComponent(`About your listing: ${property.name}`)}`
    : undefined

  return (
    <tr className={cn('border-b border-white/40 transition last:border-0 hover:bg-white/40 dark:border-white/5 dark:hover:bg-white/5', selected && 'bg-primary/5')}>
      <td className='px-4 py-3 align-middle'>
        <SelectBadge selected={selected} onToggle={onToggle} className='border-foreground/15 bg-white/70 text-transparent dark:border-white/15 dark:bg-white/10' />
      </td>
      <td className='px-3 py-3'>
        <div className='flex items-center gap-3'>
          <div className='relative size-14 shrink-0 overflow-hidden rounded-xl bg-foreground/5'>
            <Image src={cover} alt={property.name} fill sizes='56px' className='object-cover' />
          </div>
          <div className='min-w-0'>
            <p className='line-clamp-1 font-semibold'>{property.name}</p>
            <p className='mt-0.5 text-xs text-muted-foreground'>#{property.id} · {property.authorName ?? 'Unknown owner'}</p>
            <div className='mt-1 flex items-center gap-1.5'>
              <StatusBadge moderation={property.moderation} published={property.published} />
              {property.featured ? (
                <span className='inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[0.62rem] font-bold text-primary'>
                  <Star className='size-3 fill-current' /> Featured
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </td>
      <td className='px-3 py-3 align-middle'>
        <p className='text-sm font-medium'>{property.categoryName ?? '—'}</p>
        <p className='text-xs text-muted-foreground'>{property.typeName ?? typeLabel(property.typeCode)}</p>
      </td>
      <td className='px-3 py-3 align-middle'>
        <p className='font-heading text-sm font-semibold'>{formatPrice(property.price, property.period, property.currency)}</p>
        <p className='text-xs text-muted-foreground'>
          {formatDate(property.createdAt)} by {property.createdBy || 'system'}
        </p>
        <p className='text-[0.68rem] text-muted-foreground'>
          Updated {formatRelative(property.updatedAt ?? property.createdAt)} by {property.updatedBy || 'system'}
        </p>
      </td>
      <td className='px-3 py-3 align-middle'>
        <p className='text-sm'>{property.cityName ?? '—'}{property.stateAbbreviation ? `, ${property.stateAbbreviation}` : ''}</p>
        <p className='line-clamp-1 text-xs text-muted-foreground'>{property.address}</p>
        {property.countryName ? (
          <p className='mt-0.5 text-[0.68rem] font-semibold tracking-wide text-primary/80 uppercase'>{property.countryName}</p>
        ) : null}
      </td>
      <td className='px-3 py-3 align-middle'>
        <div className='flex flex-wrap items-center gap-1.5'>
          <BedDouble className='size-3.5 text-muted-foreground' /> {property.bedrooms ?? '—'}
          <Bath className='ml-2 size-3.5 text-muted-foreground' /> {property.bathrooms ?? '—'}
          <Ruler className='ml-2 size-3.5 text-muted-foreground' /> {property.square ? formatNumber(property.square) : '—'}
        </div>
      </td>
      <td className='px-3 py-3 align-middle'>
        <div className='flex items-center justify-end gap-1.5'>
          {mailHref ? (
            <Button asChild variant='ghost' size='icon-sm' title='Send mail' aria-label='Send mail' className='rounded-lg'>
              <a href={mailHref}>
                <Mail className='size-4' />
              </a>
            </Button>
          ) : null}
          <Button asChild variant='ghost' size='icon-sm' title='Edit' aria-label='Edit property' className='rounded-lg'>
            <Link href={`/account/properties/${property.id}/edit`}>
              <Pencil className='size-4' />
            </Link>
          </Button>
          <PropertyMenu property={property} busy={busy} onModerate={onModerate} onDelete={onDelete} />
        </div>
      </td>
    </tr>
  )
}
