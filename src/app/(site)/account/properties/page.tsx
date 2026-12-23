'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AlertTriangle,
  Building2,
  ExternalLink,
  ImageOff,
  Pencil,
  PlusCircle,
  Star,
  Trash2
} from 'lucide-react'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { EmptyState, StatusBadge } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import { formatDate, formatPrice, formatRelative, typeLabel } from '@/lib/format'
import type { PageResponse, PropertyCard } from '@/lib/types'

export default function AccountPropertiesPage() {
  const { refresh } = useAuth()
  const { toast } = useToast()
  const [page, setPage] = useState(1)
  const [data, setData] = useState<PageResponse<PropertyCard> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<PropertyCard | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiFetch<PageResponse<PropertyCard>>(
        `/api/account/properties?page=${page}&perPage=8`,
        { cache: 'no-store' }
      )
      setData(result)
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    load()
  }, [load])

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      await apiFetch(`/api/account/properties/${deleteTarget.id}`, { method: 'DELETE' })
      toast(`"${deleteTarget.name}" was deleted.`)
      setDeleteTarget(null)
      refresh()

      if (data && data.data.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        load()
      }
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  const items = data?.data ?? []
  const lastPage = data?.lastPage ?? 1

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <span className='text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase dark:text-[#a9bcff]'>
            Listing manager
          </span>
          <h1 className='font-heading mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl'>My properties</h1>
          <p className='mt-1.5 text-sm text-muted-foreground'>
            Edit listings, track moderation status and remove properties you no longer need.
          </p>
        </div>
        <Button asChild className='h-11 shrink-0 rounded-xl px-5 font-semibold shadow-lg shadow-primary/25'>
          <Link href='/account/properties/new'>
            <PlusCircle className='size-4' />
            Add property
          </Link>
        </Button>
      </div>

      {error ? (
        <div className='glass flex flex-col items-start gap-3 rounded-3xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={load}>
            Try again
          </Button>
        </div>
      ) : null}

      {loading ? (
        <div className='space-y-3'>
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className='h-28 rounded-3xl' />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Building2 className='size-7' />}
          title='No properties yet'
          description='Your listings will appear here. Publish your first property — every new account includes 5 free listing credits.'
          action={
            <Button asChild className='h-11 rounded-xl px-5 font-semibold'>
              <Link href='/account/properties/new'>
                <PlusCircle className='size-4' />
                Add your first property
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className='space-y-3'>
            {items.map((property) => (
              <article key={property.id} className='glass rounded-3xl p-4 sm:p-5'>
                <div className='flex flex-col gap-4 sm:flex-row sm:items-center'>
                  <div className='relative h-40 w-full shrink-0 overflow-hidden rounded-2xl bg-foreground/5 sm:h-24 sm:w-36'>
                    {property.image ? (
                      <Image
                        src={property.image}
                        alt={property.name}
                        fill
                        sizes='(max-width: 640px) 100vw, 144px'
                        className='object-cover'
                      />
                    ) : (
                      <span className='flex size-full items-center justify-center text-muted-foreground'>
                        <ImageOff className='size-6' />
                      </span>
                    )}
                  </div>

                  <div className='min-w-0 flex-1'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <StatusBadge moderation={property.moderation} published={property.published} />
                      {property.label ? (
                        <span className='rounded-full bg-primary/10 px-2.5 py-0.5 text-[0.68rem] font-bold text-primary dark:text-[#a9bcff]'>
                          {property.label}
                        </span>
                      ) : null}
                      {property.featured ? (
                        <span className='rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[0.68rem] font-bold text-amber-700 dark:text-amber-300'>
                          Featured
                        </span>
                      ) : null}
                    </div>
                    <h2 className='font-heading mt-2 truncate text-lg font-semibold'>{property.name}</h2>
                    <p className='mt-0.5 truncate text-xs text-muted-foreground'>
                      {[property.cityName, property.stateAbbreviation].filter(Boolean).join(', ') ||
                        'Location not set'}{' '}
                      · {typeLabel(property.typeCode)} · {property.categoryName ?? 'Uncategorised'}
                    </p>
                    <div className='mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs'>
                      <span className='font-heading text-base font-semibold text-primary dark:text-[#a9bcff]'>
                        {formatPrice(property.price, property.period)}
                      </span>
                      <span className='inline-flex items-center gap-1 text-muted-foreground'>
                        <Star className='size-3.5 fill-amber-400 text-amber-400' />
                        {property.rating ? Number(property.rating).toFixed(1) : 'No rating'}
                        {property.reviewCount > 0 ? ` (${property.reviewCount})` : ''}
                      </span>
                      <span className='text-muted-foreground' title={formatDate(property.createdAt)}>
                        Listed {formatRelative(property.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className='flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch'>
                    <Button asChild variant='outline' size='sm' className='rounded-xl'>
                      <Link href={`/account/properties/${property.id}/edit`}>
                        <Pencil className='size-3.5' />
                        Edit
                      </Link>
                    </Button>
                    {property.moderation === 'approved' && property.published ? (
                      <Button asChild variant='ghost' size='sm' className='rounded-xl'>
                        <Link href={`/properties/${property.slug}`}>
                          <ExternalLink className='size-3.5' />
                          View live
                        </Link>
                      </Button>
                    ) : null}
                    <Button
                      type='button'
                      variant='destructive'
                      size='sm'
                      className='rounded-xl'
                      onClick={() => setDeleteTarget(property)}
                    >
                      <Trash2 className='size-3.5' />
                      Delete
                    </Button>
                  </div>
                </div>

                {property.moderation === 'pending' ? (
                  <p className='glass-subtle mt-4 flex items-start gap-2 rounded-2xl border border-amber-500/25 bg-amber-500/8 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200'>
                    <AlertTriangle className='mt-0.5 size-3.5 shrink-0' />
                    This listing is waiting for admin review. It will appear publicly as soon as it is approved.
                  </p>
                ) : null}
                {property.moderation === 'rejected' ? (
                  <p className='glass-subtle mt-4 flex items-start gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-2.5 text-xs leading-relaxed text-rose-800 dark:text-rose-200'>
                    <AlertTriangle className='mt-0.5 size-3.5 shrink-0' />
                    This listing was rejected during moderation. Update the details and save to resubmit it for review.
                  </p>
                ) : null}
              </article>
            ))}
          </div>

          {lastPage > 1 ? (
            <nav className='flex items-center justify-center gap-2 pt-2' aria-label='Pagination'>
              <Button
                variant='outline'
                size='sm'
                disabled={page <= 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                className='rounded-xl'
              >
                Previous
              </Button>
              <span className='px-3 text-xs font-semibold text-muted-foreground'>
                Page {page} of {lastPage}
              </span>
              <Button
                variant='outline'
                size='sm'
                disabled={page >= lastPage}
                onClick={() => setPage((value) => Math.min(lastPage, value + 1))}
                className='rounded-xl'
              >
                Next
              </Button>
            </nav>
          ) : null}
        </>
      )}

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => (!open && !deleting ? setDeleteTarget(null) : null)}>
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <div className='mb-1 flex size-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-300'>
              <Trash2 className='size-5' />
            </div>
            <DialogTitle>Delete this property?</DialogTitle>
            <DialogDescription>
              <strong className='font-semibold text-foreground'>{deleteTarget?.name}</strong> will be permanently
              removed together with its reviews and consultation requests. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className='mt-2'>
            <DialogClose asChild>
              <Button variant='outline' disabled={deleting} className='rounded-xl'>
                Cancel
              </Button>
            </DialogClose>
            <Button variant='destructive' disabled={deleting} onClick={confirmDelete} className='rounded-xl'>
              <Trash2 className='size-4' />
              {deleting ? 'Deleting…' : 'Delete property'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
