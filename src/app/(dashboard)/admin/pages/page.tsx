'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2
} from 'lucide-react'

import { PageHeader } from '@/components/dashboard/ui'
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
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import { formatDate } from '@/lib/format'
import { glassField, glassSelect } from '@/lib/styles'
import type { AdminPage } from '@/lib/types'
import { cn } from '@/lib/utils'

const TEMPLATES = ['Default', 'Full width', 'Landing page', 'Development']

type StatusFilter = 'all' | 'published' | 'draft'
type BulkAction = 'publish' | 'draft' | 'delete'

export default function AdminPagesPage() {
  const { toast } = useToast()

  const [pages, setPages] = useState<AdminPage[]>([])
  const [loading, setLoading] = useState(true)
  const [reloading, setReloading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [templateFilter, setTemplateFilter] = useState('all')

  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [bulkAction, setBulkAction] = useState<BulkAction>('publish')
  const [bulkBusy, setBulkBusy] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminPage | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async (soft = false) => {
    if (soft) setReloading(true)
    else setLoading(true)
    setError(null)
    try {
      const result = await apiFetch<AdminPage[]>('/api/admin/pages', { cache: 'no-store' })
      setPages(result ?? [])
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
    return pages.filter((page) => {
      if (needle && !page.title.toLowerCase().includes(needle) && !page.slug.toLowerCase().includes(needle)) return false
      if (statusFilter === 'published' && !page.published) return false
      if (statusFilter === 'draft' && page.published) return false
      if (templateFilter !== 'all' && (page.template || 'Default') !== templateFilter) return false
      return true
    })
  }, [pages, search, statusFilter, templateFilter])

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
      if (prev.size === filtered.length) return new Set()
      return new Set(filtered.map((page) => page.id))
    })
  }

  async function setPublished(page: AdminPage, published: boolean) {
    setBusyId(page.id)
    try {
      await apiFetch(`/api/admin/pages/${page.id}/publish`, {
        method: 'PATCH',
        body: { published }
      })
      toast(`"${page.title}" is now ${published ? 'published' : 'a draft'}.`)
      await load(true)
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
      await apiFetch(`/api/admin/pages/${deleteTarget.id}`, { method: 'DELETE' })
      toast(`"${deleteTarget.title}" was deleted.`)
      setDeleteTarget(null)
      await load(true)
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  async function applyBulk() {
    const ids = [...selected]
    if (ids.length === 0) {
      toast('Select at least one page first.', 'info')
      return
    }
    setBulkBusy(true)
    try {
      for (const id of ids) {
        if (bulkAction === 'delete') {
          await apiFetch(`/api/admin/pages/${id}`, { method: 'DELETE' })
        } else {
          await apiFetch(`/api/admin/pages/${id}/publish`, {
            method: 'PATCH',
            body: { published: bulkAction === 'publish' }
          })
        }
      }
      toast(
        bulkAction === 'delete'
          ? `${ids.length} page${ids.length === 1 ? '' : 's'} deleted.`
          : `${ids.length} page${ids.length === 1 ? '' : 's'} ${bulkAction === 'publish' ? 'published' : 'moved to draft'}.`
      )
      await load(true)
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setBulkBusy(false)
    }
  }

  const activeFilters = (statusFilter !== 'all' ? 1 : 0) + (templateFilter !== 'all' ? 1 : 0)

  return (
    <div className='space-y-6'>
      <PageHeader
        eyebrow='Content'
        title='Pages'
        description='Create and manage the static pages shown on the public website.'
        actions={
          <Button asChild className='h-11 rounded-xl px-5 font-semibold shadow-lg shadow-primary/30'>
            <Link href='/admin/pages/new'>
              <Plus className='size-4' />
              Create page
            </Link>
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
            <select
              value={bulkAction}
              onChange={(event) => setBulkAction(event.target.value as BulkAction)}
              aria-label='Bulk action'
              className={cn(glassSelect, 'h-10 w-auto min-w-40')}
            >
              <option value='publish'>Bulk action: Publish</option>
              <option value='draft'>Bulk action: Move to draft</option>
              <option value='delete'>Bulk action: Delete</option>
            </select>
            <Button
              type='button'
              variant='outline'
              onClick={applyBulk}
              disabled={bulkBusy}
              className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
            >
              {bulkBusy ? <Loader2 className='size-4 animate-spin' /> : null}
              Apply
              {selected.size > 0 ? (
                <span className='ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[0.62rem] font-bold text-primary-foreground'>
                  {selected.size}
                </span>
              ) : null}
            </Button>
          </div>

          <div className='flex flex-wrap items-center gap-2'>
            <Button
              type='button'
              variant='outline'
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
            >
              <Filter className='size-4' />
              Filters
              {activeFilters > 0 ? (
                <span className='ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[0.62rem] font-bold text-primary-foreground'>
                  {activeFilters}
                </span>
              ) : null}
              <ChevronDown className={cn('size-4 transition-transform', filtersOpen && 'rotate-180')} />
            </Button>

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
                placeholder='Search pages…'
                aria-label='Search pages'
                className={cn(glassField, 'h-10 w-56 pr-9 pl-3.5')}
              />
              <Search className='pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground' />
            </form>

            <Button
              type='button'
              variant='outline'
              size='icon'
              aria-label='Reload pages'
              title='Reload'
              onClick={() => load(true)}
              disabled={reloading || loading}
              className='size-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
            >
              <RefreshCw className={cn('size-4', reloading && 'animate-spin')} />
            </Button>
          </div>
        </div>

        {filtersOpen ? (
          <div className='grid gap-3 border-b border-white/50 bg-white/30 p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-white/10 dark:bg-white/[0.03]'>
            <div className='space-y-1.5'>
              <label htmlFor='filter-status' className='text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>
                Status
              </label>
              <select
                id='filter-status'
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                className={glassSelect}
              >
                <option value='all'>All statuses</option>
                <option value='published'>Published</option>
                <option value='draft'>Draft</option>
              </select>
            </div>
            <div className='space-y-1.5'>
              <label htmlFor='filter-template' className='text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>
                Template
              </label>
              <select
                id='filter-template'
                value={templateFilter}
                onChange={(event) => setTemplateFilter(event.target.value)}
                className={glassSelect}
              >
                <option value='all'>All templates</option>
                {TEMPLATES.map((template) => (
                  <option key={template} value={template}>
                    {template}
                  </option>
                ))}
              </select>
            </div>
            <div className='flex items-end'>
              <Button
                type='button'
                variant='ghost'
                onClick={() => {
                  setStatusFilter('all')
                  setTemplateFilter('all')
                  setSearchInput('')
                  setSearch('')
                }}
                className='h-11 rounded-xl'
              >
                Reset filters
              </Button>
            </div>
          </div>
        ) : null}

        {loading ? (
          <div className='space-y-3 p-4'>
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className='h-14 w-full rounded-xl' />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            className='m-4 rounded-2xl'
            icon={<FileText className='size-7' />}
            title={pages.length === 0 ? 'No pages yet' : 'No pages match your filters'}
            description={
              pages.length === 0
                ? 'Create your first page to publish it on the website.'
                : 'Try clearing the search or filters to see all pages.'
            }
            action={
              <Button asChild className='h-11 rounded-xl px-5 font-semibold'>
                <Link href='/admin/pages/new'>
                  <Plus className='size-4' />
                  Create page
                </Link>
              </Button>
            }
          />
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[860px] text-left text-sm'>
              <thead>
                <tr className='border-b border-white/50 bg-white/25 text-[0.68rem] tracking-wider text-muted-foreground uppercase dark:border-white/10 dark:bg-white/[0.03]'>
                  <th className='w-12 px-4 py-3'>
                    <input
                      type='checkbox'
                      aria-label='Select all pages'
                      checked={filtered.length > 0 && selected.size === filtered.length}
                      onChange={toggleAll}
                      className='size-4 accent-[var(--primary)]'
                    />
                  </th>
                  <th className='w-16 px-3 py-3 font-semibold'>ID</th>
                  <th className='px-3 py-3 font-semibold'>Name</th>
                  <th className='px-3 py-3 font-semibold'>Template</th>
                  <th className='px-3 py-3 font-semibold'>Created at</th>
                  <th className='px-3 py-3 font-semibold'>Status</th>
                  <th className='px-4 py-3 text-right font-semibold'>Operations</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((page) => {
                  const isSelected = selected.has(page.id)
                  const busy = busyId === page.id
                  return (
                    <tr
                      key={page.id}
                      className={cn(
                        'border-b border-white/40 transition last:border-0 hover:bg-white/40 dark:border-white/5 dark:hover:bg-white/5',
                        isSelected && 'bg-primary/5'
                      )}
                    >
                      <td className='px-4 py-3.5 align-middle'>
                        <input
                          type='checkbox'
                          aria-label={`Select ${page.title}`}
                          checked={isSelected}
                          onChange={() => toggleSelected(page.id)}
                          className='size-4 accent-[var(--primary)]'
                        />
                      </td>
                      <td className='px-3 py-3.5 align-middle text-xs font-semibold text-muted-foreground'>#{page.id}</td>
                      <td className='px-3 py-3.5 align-middle'>
                        <Link href={`/admin/pages/${page.id}/edit`} className='group block'>
                          <span className='font-semibold transition group-hover:text-primary'>{page.title}</span>
                          <span className='mt-0.5 block text-xs text-muted-foreground'>/pages/{page.slug}</span>
                        </Link>
                      </td>
                      <td className='px-3 py-3.5 align-middle'>
                        <span className='inline-flex items-center rounded-full border border-foreground/10 bg-foreground/5 px-2.5 py-1 text-[0.68rem] font-semibold text-foreground/80'>
                          {page.template || 'Default'}
                        </span>
                      </td>
                      <td className='px-3 py-3.5 align-middle text-xs text-muted-foreground'>
                        {formatDate(page.createdAt, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className='px-3 py-3.5 align-middle'>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold',
                            page.published
                              ? 'border-emerald-500/25 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'border-foreground/15 bg-foreground/5 text-muted-foreground'
                          )}
                        >
                          <span className='size-1.5 rounded-full bg-current' />
                          {page.published ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className='px-4 py-3.5 align-middle'>
                        <div className='flex items-center justify-end gap-1.5'>
                          {page.published ? (
                            <Button asChild variant='ghost' size='icon-sm' title='View live' aria-label='View live' className='rounded-lg'>
                              <Link href={`/pages/${page.slug}`} target='_blank'>
                                <ExternalLink className='size-4' />
                              </Link>
                            </Button>
                          ) : null}
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon-sm'
                            title={page.published ? 'Move to draft' : 'Publish'}
                            aria-label={page.published ? 'Move to draft' : 'Publish'}
                            disabled={busy}
                            onClick={() => setPublished(page, !page.published)}
                            className='rounded-lg'
                          >
                            {busy ? (
                              <Loader2 className='size-4 animate-spin' />
                            ) : page.published ? (
                              <Eye className='size-4' />
                            ) : (
                              <CheckCircle2 className='size-4' />
                            )}
                          </Button>
                          <Button asChild variant='ghost' size='icon-sm' title='Edit' aria-label='Edit page' className='rounded-lg'>
                            <Link href={`/admin/pages/${page.id}/edit`}>
                              <Pencil className='size-4' />
                            </Link>
                          </Button>
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon-sm'
                            title='Delete'
                            aria-label='Delete page'
                            onClick={() => setDeleteTarget(page)}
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
            Showing {filtered.length} of {pages.length} page{pages.length === 1 ? '' : 's'}
          </span>
          {selected.size > 0 ? <span>{selected.size} selected</span> : null}
        </div>
      </section>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => (open ? null : setDeleteTarget(null))}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Delete page</DialogTitle>
            <DialogDescription>
              &ldquo;{deleteTarget?.title}&rdquo; will be permanently removed from the website. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setDeleteTarget(null)} disabled={deleting} className='rounded-xl'>
              Cancel
            </Button>
            <Button variant='destructive' onClick={confirmDelete} disabled={deleting} className='rounded-xl'>
              {deleting ? <Loader2 className='size-4 animate-spin' /> : <Trash2 className='size-4' />}
              Delete page
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
