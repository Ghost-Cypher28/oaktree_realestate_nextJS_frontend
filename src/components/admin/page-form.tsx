'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ExternalLink, FileText, ImageIcon, Images, Loader2, Save } from 'lucide-react'

import { PageHeader, Toggle, formatBytes } from '@/components/dashboard/ui'
import { useToast } from '@/components/providers/toast-provider'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage, mediaUrl } from '@/lib/api'
import { glassField, glassSelect, glassTextarea } from '@/lib/styles'
import type { AdminPage, MediaFile, PageUpsertPayload } from '@/lib/types'
import { cn } from '@/lib/utils'

const TEMPLATES = ['Default', 'Full width', 'Landing page', 'Development'] as const

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
}

export function PageForm({ pageId }: { pageId?: number }) {
  const router = useRouter()
  const { toast } = useToast()

  const [loading, setLoading] = useState(Boolean(pageId))
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(Boolean(pageId))
  const [template, setTemplate] = useState<string>('Default')
  const [description, setDescription] = useState('')
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [published, setPublished] = useState(true)
  const [originalSlug, setOriginalSlug] = useState('')

  const [mediaOpen, setMediaOpen] = useState(false)
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([])
  const [mediaLoading, setMediaLoading] = useState(false)

  useEffect(() => {
    if (!pageId) return
    let active = true
    setLoading(true)
    setLoadError(null)
    apiFetch<AdminPage>(`/api/admin/pages/${pageId}`, { cache: 'no-store' })
      .then((page) => {
        if (!active) return
        setTitle(page.title)
        setSlug(page.slug)
        setOriginalSlug(page.slug)
        setTemplate(page.template || 'Default')
        setDescription(page.description ?? '')
        setContent(page.content ?? '')
        setImageUrl(page.imageUrl ?? '')
        setPublished(page.published)
      })
      .catch((err) => {
        if (active) setLoadError(getApiErrorMessage(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [pageId])

  const openMedia = useCallback(async () => {
    setMediaOpen(true)
    setMediaLoading(true)
    try {
      const files = await apiFetch<MediaFile[]>('/api/media/files?type=image', { cache: 'no-store' })
      setMediaFiles(files ?? [])
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setMediaLoading(false)
    }
  }, [toast])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!title.trim()) {
      setFormError('A page title is required.')
      return
    }
    setSaving(true)
    setFormError(null)
    const payload: PageUpsertPayload = {
      title: title.trim(),
      slug: slug.trim() || undefined,
      template,
      description: description.trim(),
      content,
      imageUrl: imageUrl.trim(),
      published
    }
    try {
      const saved = await apiFetch<AdminPage>(pageId ? `/api/admin/pages/${pageId}` : '/api/admin/pages', {
        method: pageId ? 'PUT' : 'POST',
        body: payload
      })
      toast(pageId ? `"${saved.title}" was updated.` : `"${saved.title}" was created.`)
      router.push('/admin/pages')
      router.refresh()
    } catch (err) {
      const message = getApiErrorMessage(err)
      setFormError(message)
      toast(message, 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className='space-y-6'>
        <Skeleton className='h-20 w-full rounded-3xl' />
        <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]'>
          <Skeleton className='h-[520px] rounded-3xl' />
          <Skeleton className='h-[360px] rounded-3xl' />
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <EmptyState
        icon={<FileText className='size-7' />}
        title='Page could not be loaded'
        description={loadError}
        action={
          <Button asChild variant='outline' className='h-11 rounded-xl px-5'>
            <Link href='/admin/pages'>
              <ArrowLeft className='size-4' />
              Back to pages
            </Link>
          </Button>
        }
      />
    )
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      <PageHeader
        eyebrow={pageId ? 'Pages · Edit' : 'Pages · Create'}
        title={pageId ? 'Edit page' : 'Create page'}
        description='Pages are rendered on the public site at /pages/your-slug with your chosen template.'
        actions={
          <>
            {pageId && published && originalSlug ? (
              <Button asChild variant='outline' className='h-11 rounded-xl border-white/70 bg-white/60 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
                <Link href={`/pages/${originalSlug}`} target='_blank'>
                  <ExternalLink className='size-4' />
                  View live
                </Link>
              </Button>
            ) : null}
            <Button asChild variant='outline' className='h-11 rounded-xl border-white/70 bg-white/60 backdrop-blur-md dark:border-white/10 dark:bg-white/5'>
              <Link href='/admin/pages'>
                <ArrowLeft className='size-4' />
                Cancel
              </Link>
            </Button>
            <Button type='submit' disabled={saving} className='h-11 rounded-xl px-5 font-semibold shadow-lg shadow-primary/30'>
              {saving ? <Loader2 className='size-4 animate-spin' /> : <Save className='size-4' />}
              {pageId ? 'Save changes' : 'Create page'}
            </Button>
          </>
        }
      />

      {formError ? (
        <div className='glass rounded-2xl border border-rose-500/25 p-4 text-sm text-rose-700 dark:text-rose-300'>{formError}</div>
      ) : null}

      <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]'>
        <section className='glass space-y-5 rounded-3xl p-5 sm:p-6'>
          <div className='space-y-2'>
            <Label htmlFor='page-title'>Title</Label>
            <input
              id='page-title'
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                if (!slugTouched) setSlug(slugify(event.target.value))
              }}
              placeholder='e.g. About our agency'
              className={cn(glassField, 'w-full px-3.5')}
              maxLength={200}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='page-slug'>Slug</Label>
            <div className='flex items-center gap-2'>
              <span className='hidden text-xs font-semibold text-muted-foreground sm:block'>/pages/</span>
              <input
                id='page-slug'
                value={slug}
                onChange={(event) => {
                  setSlugTouched(true)
                  setSlug(slugify(event.target.value))
                }}
                placeholder='auto-generated-from-title'
                className={cn(glassField, 'w-full px-3.5')}
                maxLength={120}
              />
            </div>
            <p className='text-xs text-muted-foreground'>Leave blank to generate a unique slug from the title.</p>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='page-description'>Short description</Label>
            <textarea
              id='page-description'
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder='Shown under the page title and in listings.'
              className={cn(glassTextarea, 'min-h-20 px-3.5 py-2.5')}
              maxLength={500}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='page-content'>Content</Label>
            <textarea
              id='page-content'
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder='Write the page body. Separate paragraphs with a blank line.'
              className={cn(glassTextarea, 'min-h-72 px-3.5 py-3 leading-relaxed')}
              maxLength={100000}
            />
            <p className='text-xs text-muted-foreground'>Blank lines start new paragraphs on the live page.</p>
          </div>
        </section>

        <div className='space-y-6'>
          <section className='glass space-y-5 rounded-3xl p-5 sm:p-6'>
            <h2 className='font-heading text-base font-semibold'>Publishing</h2>
            <div className='space-y-2'>
              <Label htmlFor='page-template'>Template</Label>
              <select
                id='page-template'
                value={template}
                onChange={(event) => setTemplate(event.target.value)}
                className={glassSelect}
              >
                {TEMPLATES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <p className='text-xs text-muted-foreground'>
                Choose <strong className='font-semibold'>Development</strong> to show this page under the public Our Development menu.
              </p>
            </div>
            <div className='rounded-2xl border border-white/60 bg-white/45 p-3.5 dark:border-white/10 dark:bg-white/5'>
              <Toggle
                checked={published}
                onChange={setPublished}
                label='Published'
                description='Visible on the public website when enabled.'
              />
            </div>
          </section>

          <section className='glass space-y-4 rounded-3xl p-5 sm:p-6'>
            <div className='flex items-center justify-between gap-2'>
              <h2 className='font-heading text-base font-semibold'>Featured image</h2>
              <Button type='button' variant='outline' size='sm' onClick={openMedia} className='rounded-lg border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'>
                <Images className='size-3.5' />
                Media library
              </Button>
            </div>
            <div className='relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/60 bg-foreground/5 dark:border-white/10'>
              {imageUrl ? (
                <Image
                  src={mediaUrl(imageUrl) ?? imageUrl}
                  alt={title || 'Page image'}
                  fill
                  unoptimized
                  sizes='320px'
                  className='object-cover'
                />
              ) : (
                <div className='flex size-full flex-col items-center justify-center gap-2 text-muted-foreground'>
                  <ImageIcon className='size-7' />
                  <span className='text-xs'>No image selected</span>
                </div>
              )}
            </div>
            <div className='space-y-2'>
              <Label htmlFor='page-image'>Image URL</Label>
              <input
                id='page-image'
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder='/images/blog/blog-01.jpg or https://…'
                className={cn(glassField, 'w-full px-3.5')}
              />
            </div>
          </section>
        </div>
      </div>

      <Dialog open={mediaOpen} onOpenChange={setMediaOpen}>
        <DialogContent className='glass-strong max-w-3xl rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Choose an image</DialogTitle>
            <DialogDescription>Pick a file from the media library or upload new files in Media.</DialogDescription>
          </DialogHeader>
          {mediaLoading ? (
            <div className='grid max-h-[60vh] grid-cols-3 gap-3 sm:grid-cols-4'>
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton key={index} className='aspect-square rounded-xl' />
              ))}
            </div>
          ) : mediaFiles.length === 0 ? (
            <div className='rounded-2xl border border-dashed border-foreground/15 px-4 py-10 text-center text-sm text-muted-foreground'>
              No images in the media library yet.{' '}
              <Link href='/admin/media' className='font-semibold text-primary underline-offset-4 hover:underline'>
                Open Media
              </Link>{' '}
              to upload some.
            </div>
          ) : (
            <div className='grid max-h-[60vh] grid-cols-3 gap-3 overflow-y-auto pr-1 sm:grid-cols-4'>
              {mediaFiles.map((file) => (
                <button
                  key={file.id}
                  type='button'
                  onClick={() => {
                    setImageUrl(mediaUrl(file.url) ?? file.url)
                    setMediaOpen(false)
                  }}
                  className={cn(
                    'group relative aspect-square overflow-hidden rounded-xl border bg-foreground/5 transition',
                    imageUrl === (mediaUrl(file.url) ?? file.url)
                      ? 'border-primary ring-2 ring-primary/40'
                      : 'border-white/60 hover:border-primary/50 dark:border-white/10'
                  )}
                  title={`${file.name} · ${formatBytes(file.size)}`}
                >
                  <Image
                    src={mediaUrl(file.url) ?? file.url}
                    alt={file.name}
                    fill
                    unoptimized
                    sizes='160px'
                    className='object-cover transition group-hover:scale-105'
                  />
                  <span className='absolute inset-x-0 bottom-0 truncate bg-black/55 px-2 py-1 text-left text-[0.65rem] font-medium text-white'>
                    {file.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </form>
  )
}
