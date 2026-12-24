'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FileText,
  Filter,
  Folder,
  FolderOpen,
  FolderPlus,
  ImageOff,
  Images,
  Loader2,
  RefreshCw,
  Replace,
  Search,
  Trash2,
  Upload,
  X
} from 'lucide-react'

import { PageHeader, formatBytes } from '@/components/dashboard/ui'
import { useToast } from '@/components/providers/toast-provider'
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
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, buildQuery, getApiErrorMessage, mediaUrl } from '@/lib/api'
import { formatDate, formatRelative } from '@/lib/format'
import { glassField } from '@/lib/styles'
import type { MediaFile, MediaFolder, MediaLibrary } from '@/lib/types'
import { cn } from '@/lib/utils'

type TypeFilter = 'all' | 'image' | 'document'

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'All media' },
  { value: 'image', label: 'Images' },
  { value: 'document', label: 'Documents' }
]

function isImage(file: MediaFile): boolean {
  return Boolean(file.mimeType?.startsWith('image/'))
}

export default function AdminMediaPage() {
  const { toast } = useToast()
  const uploadRef = useRef<HTMLInputElement>(null)
  const replaceRef = useRef<HTMLInputElement>(null)

  const [library, setLibrary] = useState<MediaLibrary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [folderId, setFolderId] = useState<number | null>(null)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  const [checkedIds, setCheckedIds] = useState<Set<number>>(new Set())
  const [activeId, setActiveId] = useState<number | null>(null)
  const [uploading, setUploading] = useState(false)
  const [replacing, setReplacing] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const [folderDialogOpen, setFolderDialogOpen] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [creatingFolder, setCreatingFolder] = useState(false)

  const [deleteFileTarget, setDeleteFileTarget] = useState<MediaFile | null>(null)
  const [deleteFolderTarget, setDeleteFolderTarget] = useState<MediaFolder | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const query = buildQuery({
        folderId: folderId ?? undefined,
        search: search || undefined,
        type: typeFilter === 'all' ? undefined : typeFilter
      })
      const result = await apiFetch<MediaLibrary>(`/api/admin/media${query ? `?${query}` : ''}`, { cache: 'no-store' })
      setLibrary(result)
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [folderId, search, typeFilter])

  useEffect(() => {
    load()
  }, [load])

  const folders = library?.folders ?? []
  const files = library?.files ?? []

  const activeFolder = folders.find((folder) => folder.id === folderId) ?? null
  const activeFile = files.find((file) => file.id === activeId) ?? null

  function toggleChecked(id: number) {
    setCheckedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function handleUpload(fileList: FileList | File[]) {
    const selected = Array.from(fileList)
    if (selected.length === 0) return
    setUploading(true)
    try {
      const formData = new FormData()
      for (const file of selected) formData.append('files', file)
      const uploaded = await apiFetch<MediaFile[]>(
        `/api/admin/media/upload${folderId ? `?folderId=${folderId}` : ''}`,
        { method: 'POST', body: formData }
      )
      toast(
        `${uploaded.length} file${uploaded.length === 1 ? '' : 's'} uploaded and stored${
          activeFolder ? ` in ${activeFolder.name}` : ''
        }.`
      )
      await load()
      if (uploaded[0]) {
        setActiveId(uploaded[0].id)
        setCheckedIds(new Set(uploaded.map((file) => file.id)))
      }
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setUploading(false)
      if (uploadRef.current) uploadRef.current.value = ''
    }
  }

  async function createFolder(event: React.FormEvent) {
    event.preventDefault()
    const name = folderName.trim()
    if (!name) return
    setCreatingFolder(true)
    try {
      const created = await apiFetch<MediaFolder>('/api/admin/media/folders', {
        method: 'POST',
        body: { name }
      })
      toast(`Folder "${created.name}" created.`)
      setFolderDialogOpen(false)
      setFolderName('')
      await load()
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setCreatingFolder(false)
    }
  }

  async function confirmDeleteFile() {
    if (!deleteFileTarget) return
    setDeleting(true)
    try {
      await apiFetch(`/api/admin/media/files/${deleteFileTarget.id}`, { method: 'DELETE' })
      toast(`"${deleteFileTarget.name}" was deleted.`)
      if (activeId === deleteFileTarget.id) setActiveId(null)
      setCheckedIds((prev) => {
        const next = new Set(prev)
        next.delete(deleteFileTarget.id)
        return next
      })
      setDeleteFileTarget(null)
      await load()
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  async function confirmDeleteFolder() {
    if (!deleteFolderTarget) return
    setDeleting(true)
    try {
      await apiFetch(`/api/admin/media/folders/${deleteFolderTarget.id}`, { method: 'DELETE' })
      toast(`Folder "${deleteFolderTarget.name}" and its files were deleted.`)
      if (folderId === deleteFolderTarget.id) setFolderId(null)
      setDeleteFolderTarget(null)
      await load()
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  async function handleReplace(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    const target = activeFile
    if (!file || !target) return
    setReplacing(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const updated = await apiFetch<MediaFile>(`/api/admin/media/files/${target.id}`, {
        method: 'PUT',
        body: formData
      })
      toast(`"${updated.name}" was replaced.`)
      await load()
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setReplacing(false)
      if (replaceRef.current) replaceRef.current.value = ''
    }
  }

  function downloadFiles(targets: MediaFile[]) {
    if (targets.length === 0) {
      toast('Select a file to download first.', 'info')
      return
    }
    targets.forEach((file, index) => {
      window.setTimeout(() => {
        const url = mediaUrl(file.url) ?? file.url
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = file.originalName || `${file.name}.${file.extension ?? ''}`
        anchor.target = '_blank'
        anchor.rel = 'noopener'
        document.body.appendChild(anchor)
        anchor.click()
        anchor.remove()
      }, index * 200)
    })
  }

  async function copyUrl(file: MediaFile) {
    const url = mediaUrl(file.url) ?? file.url
    try {
      await navigator.clipboard.writeText(url)
      toast('File URL copied to clipboard.')
    } catch {
      toast('Could not access the clipboard in this browser.', 'error')
    }
  }

  function resetSelection() {
    setCheckedIds(new Set())
    setActiveId(null)
  }

  function openFolder(id: number | null) {
    setFolderId(id)
    resetSelection()
  }

  const downloadTargets = checkedIds.size > 0 ? files.filter((file) => checkedIds.has(file.id)) : activeFile ? [activeFile] : []
  const showFolders = folderId === null && !search && typeFilter === 'all'

  return (
    <div className='space-y-6'>
      <PageHeader
        eyebrow='Settings'
        title='Media library'
        description={
          library
            ? `${library.totalFiles} file${library.totalFiles === 1 ? '' : 's'} across ${library.totalFolders} folder${
                library.totalFolders === 1 ? '' : 's'
              } stored on the server and served from /uploads.`
            : 'Upload, organise and store images and documents for your listings and pages.'
        }
        actions={
          <Button
            type='button'
            onClick={() => uploadRef.current?.click()}
            disabled={uploading}
            className='h-11 rounded-xl px-5 font-semibold shadow-lg shadow-primary/30'
          >
            {uploading ? <Loader2 className='size-4 animate-spin' /> : <Upload className='size-4' />}
            Upload
          </Button>
        }
      />

      <input
        ref={uploadRef}
        type='file'
        multiple
        accept='image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.zip'
        onChange={(event) => event.target.files && handleUpload(event.target.files)}
        className='hidden'
      />
      <input ref={replaceRef} type='file' onChange={handleReplace} className='hidden' />

      {error ? (
        <div className='glass flex flex-col items-start gap-3 rounded-2xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={load}>
            Try again
          </Button>
        </div>
      ) : null}

      <section className='glass overflow-hidden rounded-3xl'>
        <div className='flex flex-wrap items-center gap-2 border-b border-white/50 p-4 dark:border-white/10'>
          <Button
            type='button'
            onClick={() => uploadRef.current?.click()}
            disabled={uploading}
            className='h-10 rounded-xl px-4 font-semibold shadow-md shadow-primary/25'
          >
            {uploading ? <Loader2 className='size-4 animate-spin' /> : <Upload className='size-4' />}
            Upload
          </Button>

          <Button
            type='button'
            variant='outline'
            onClick={() => downloadFiles(downloadTargets)}
            disabled={downloadTargets.length === 0}
            className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
          >
            <Download className='size-4' />
            Download
            {downloadTargets.length > 1 ? (
              <span className='ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[0.62rem] font-bold text-primary-foreground'>
                {downloadTargets.length}
              </span>
            ) : null}
          </Button>

          <Button
            type='button'
            variant='outline'
            onClick={() => setFolderDialogOpen(true)}
            className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
          >
            <FolderPlus className='size-4' />
            Create folder
          </Button>

          <Button
            type='button'
            variant='outline'
            size='icon'
            aria-label='Refresh media library'
            title='Refresh'
            onClick={load}
            disabled={loading}
            className='size-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
          >
            <RefreshCw className={cn('size-4', loading && 'animate-spin')} />
          </Button>

          <div className='ml-auto flex flex-wrap items-center gap-2'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='outline' className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'>
                  <Filter className='size-4' />
                  {TYPE_OPTIONS.find((option) => option.value === typeFilter)?.label}
                  <ChevronDown className='size-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='glass-strong w-44 rounded-2xl border-white/50 p-1.5 dark:border-white/10'>
                <DropdownMenuLabel>Filter by type</DropdownMenuLabel>
                {TYPE_OPTIONS.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => {
                      setTypeFilter(option.value)
                      setCheckedIds(new Set())
                    }}
                    className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'
                  >
                    <span className='flex-1'>{option.label}</span>
                    {typeFilter === option.value ? <Check className='size-4 text-primary' /> : null}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='outline' className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'>
                  <FolderOpen className='size-4' />
                  <span className='max-w-28 truncate'>View in: {activeFolder ? activeFolder.name : 'All media'}</span>
                  <ChevronDown className='size-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='glass-strong w-52 rounded-2xl border-white/50 p-1.5 dark:border-white/10'>
                <DropdownMenuLabel>Browse folders</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => openFolder(null)} className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'>
                  <Images className='size-4 text-muted-foreground' />
                  <span className='flex-1'>All media</span>
                  {folderId === null ? <Check className='size-4 text-primary' /> : null}
                </DropdownMenuItem>
                {folders.map((folder) => (
                  <DropdownMenuItem
                    key={folder.id}
                    onClick={() => openFolder(folder.id)}
                    className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'
                  >
                    <Folder className='size-4 text-amber-500' />
                    <span className='flex-1 truncate'>{folder.name}</span>
                    <span className='text-[0.68rem] font-semibold text-muted-foreground'>{folder.filesCount}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <form
              onSubmit={(event) => {
                event.preventDefault()
                setSearch(searchInput.trim())
                setCheckedIds(new Set())
              }}
              className='relative'
            >
              <Search className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />
              <input
                value={searchInput}
                onChange={(event) => {
                  setSearchInput(event.target.value)
                  if (event.target.value === '') setSearch('')
                }}
                placeholder='Search files…'
                aria-label='Search media'
                className={cn(glassField, 'h-10 w-48 pr-3 pl-9')}
              />
            </form>
          </div>
        </div>

        <div className='grid lg:grid-cols-[minmax(0,1fr)_320px]'>
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragActive(false)
              if (event.dataTransfer.files?.length) handleUpload(event.dataTransfer.files)
            }}
            className={cn('relative min-h-[420px] p-4 transition sm:p-5', dragActive && 'bg-primary/8 ring-2 ring-primary/40 ring-inset')}
          >
            {dragActive ? (
              <div className='pointer-events-none absolute inset-3 z-10 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary bg-white/80 text-primary dark:bg-black/50'>
                <Upload className='size-8' />
                <p className='text-sm font-semibold'>Drop files to upload{activeFolder ? ` into ${activeFolder.name}` : ''}</p>
              </div>
            ) : null}

            {activeFolder || folderId !== null ? (
              <div className='mb-4 flex flex-wrap items-center gap-2 text-sm'>
                <button
                  type='button'
                  onClick={() => openFolder(null)}
                  className='font-semibold text-primary underline-offset-4 hover:underline'
                >
                  All media
                </button>
                <span className='text-muted-foreground'>/</span>
                <span className='font-semibold'>{activeFolder?.name ?? 'Folder'}</span>
                {activeFolder ? (
                  <>
                    <span className='rounded-full bg-primary/10 px-2 py-0.5 text-[0.68rem] font-bold text-primary'>
                      {activeFolder.filesCount} file{activeFolder.filesCount === 1 ? '' : 's'}
                    </span>
                    <button
                      type='button'
                      onClick={() => setDeleteFolderTarget(activeFolder)}
                      className='ml-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-300'
                    >
                      <Trash2 className='size-3.5' />
                      Delete folder
                    </button>
                  </>
                ) : null}
              </div>
            ) : null}

            {loading && !library ? (
              <div className='grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4'>
                {Array.from({ length: 8 }).map((_, index) => (
                  <Skeleton key={index} className='aspect-[4/3] rounded-2xl' />
                ))}
              </div>
            ) : (
              <div className='space-y-6'>
                {showFolders && folders.length > 0 ? (
                  <div>
                    <p className='mb-3 text-[0.68rem] font-bold tracking-[0.16em] text-muted-foreground uppercase'>
                      Folders ({folders.length})
                    </p>
                    <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4'>
                      {folders.map((folder) => (
                        <div
                          key={folder.id}
                          className='glass-subtle group relative rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:border-primary/40 dark:border-white/10'
                        >
                          <button
                            type='button'
                            onClick={() => openFolder(folder.id)}
                            className='flex w-full flex-col items-start gap-2 text-left'
                          >
                            <span className='flex size-11 items-center justify-center rounded-xl bg-amber-400/15 text-amber-500'>
                              <Folder className='size-6 fill-current' />
                            </span>
                            <span className='w-full truncate text-sm font-semibold'>{folder.name}</span>
                            <span className='text-xs text-muted-foreground'>
                              {folder.filesCount} file{folder.filesCount === 1 ? '' : 's'}
                            </span>
                          </button>
                          <button
                            type='button'
                            aria-label={`Delete folder ${folder.name}`}
                            title='Delete folder'
                            onClick={() => setDeleteFolderTarget(folder)}
                            className='absolute top-3 right-3 flex size-7 items-center justify-center rounded-lg text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:bg-rose-500/10 hover:text-rose-500 focus:opacity-100'
                          >
                            <Trash2 className='size-3.5' />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div>
                  {showFolders && folders.length > 0 ? (
                    <p className='mb-3 text-[0.68rem] font-bold tracking-[0.16em] text-muted-foreground uppercase'>
                      Files ({files.length})
                    </p>
                  ) : null}

                  {files.length === 0 ? (
                    <div className='flex flex-col items-center justify-center rounded-2xl border border-dashed border-foreground/15 px-6 py-16 text-center'>
                      <span className='flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary'>
                        <Images className='size-6' />
                      </span>
                      <p className='mt-4 text-sm font-semibold'>No files here yet</p>
                      <p className='mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground'>
                        Drag and drop images or documents anywhere in this area, or use the Upload button. Files are
                        stored on the server and served from /uploads.
                      </p>
                      <Button
                        type='button'
                        onClick={() => uploadRef.current?.click()}
                        className='mt-5 h-10 rounded-xl px-4 font-semibold'
                      >
                        <Upload className='size-4' />
                        Upload files
                      </Button>
                    </div>
                  ) : (
                    <div className='grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4'>
                      {files.map((file) => {
                        const checked = checkedIds.has(file.id)
                        const active = activeId === file.id
                        const src = mediaUrl(file.url) ?? file.url
                        return (
                          <div
                            key={file.id}
                            onClick={() => setActiveId(file.id)}
                            role='button'
                            tabIndex={0}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault()
                                setActiveId(file.id)
                              }
                            }}
                            className={cn(
                              'glass-subtle group relative cursor-pointer overflow-hidden rounded-2xl border transition hover:-translate-y-0.5 hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none dark:border-white/10',
                              active && 'border-primary ring-2 ring-primary/40',
                              checked && !active && 'border-primary/50'
                            )}
                          >
                            <button
                              type='button'
                              aria-label={checked ? `Uncheck ${file.name}` : `Check ${file.name}`}
                              aria-pressed={checked}
                              onClick={(event) => {
                                event.stopPropagation()
                                toggleChecked(file.id)
                              }}
                              className={cn(
                                'absolute top-2.5 left-2.5 z-10 flex size-6 items-center justify-center rounded-md border transition',
                                checked
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : 'border-white/70 bg-white/85 text-transparent shadow-sm hover:border-primary dark:border-white/20 dark:bg-black/50'
                              )}
                            >
                              <Check className='size-3.5' />
                            </button>

                            <div className='relative aspect-[4/3] overflow-hidden bg-foreground/5'>
                              {isImage(file) ? (
                                <Image
                                  src={src}
                                  alt={file.name}
                                  fill
                                  unoptimized
                                  sizes='(max-width: 640px) 50vw, 220px'
                                  className='object-cover transition duration-500 group-hover:scale-105'
                                />
                              ) : (
                                <div className='flex size-full flex-col items-center justify-center gap-1.5 text-muted-foreground'>
                                  <FileText className='size-8' />
                                  <span className='text-[0.62rem] font-bold tracking-wider uppercase'>
                                    {file.extension || 'file'}
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className='p-2.5'>
                              <p className='truncate text-xs font-semibold' title={file.originalName}>
                                {file.name}
                              </p>
                              <p className='mt-0.5 text-[0.68rem] text-muted-foreground'>
                                {formatBytes(file.size)}
                                {file.folderName ? ` · ${file.folderName}` : ''}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <aside className='border-t border-white/50 bg-white/25 p-5 lg:border-t-0 lg:border-l dark:border-white/10 dark:bg-white/[0.03]'>
            {activeFile ? (
              <div className='space-y-4'>
                <div className='flex items-start justify-between gap-2'>
                  <div className='min-w-0'>
                    <p className='text-[0.64rem] font-bold tracking-[0.16em] text-muted-foreground uppercase'>File details</p>
                    <h2 className='mt-1 truncate text-base font-semibold' title={activeFile.originalName}>
                      {activeFile.name}
                    </h2>
                  </div>
                  <button
                    type='button'
                    aria-label='Close file details'
                    onClick={() => setActiveId(null)}
                    className='flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-primary/10 hover:text-primary'
                  >
                    <X className='size-4' />
                  </button>
                </div>

                <div className='relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-white/60 bg-[repeating-conic-gradient(oklch(0.9_0_0/0.35)_0%_25%,transparent_0%_50%)] bg-[length:20px_20px] dark:border-white/10'>
                  {isImage(activeFile) ? (
                    <Image
                      src={mediaUrl(activeFile.url) ?? activeFile.url}
                      alt={activeFile.name}
                      fill
                      unoptimized
                      sizes='280px'
                      className='object-contain p-2'
                    />
                  ) : (
                    <div className='flex flex-col items-center gap-2 text-muted-foreground'>
                      <FileText className='size-10' />
                      <span className='text-xs font-bold tracking-wider uppercase'>{activeFile.extension || 'file'}</span>
                    </div>
                  )}
                </div>

                <dl className='space-y-2 rounded-2xl border border-white/60 bg-white/45 p-3.5 text-xs dark:border-white/10 dark:bg-white/5'>
                  <div className='flex justify-between gap-3'>
                    <dt className='text-muted-foreground'>Original name</dt>
                    <dd className='max-w-[60%] truncate font-medium' title={activeFile.originalName}>
                      {activeFile.originalName}
                    </dd>
                  </div>
                  <div className='flex justify-between gap-3'>
                    <dt className='text-muted-foreground'>Size</dt>
                    <dd className='font-medium'>{formatBytes(activeFile.size)}</dd>
                  </div>
                  <div className='flex justify-between gap-3'>
                    <dt className='text-muted-foreground'>Type</dt>
                    <dd className='font-medium'>{activeFile.mimeType || activeFile.extension || 'Unknown'}</dd>
                  </div>
                  <div className='flex justify-between gap-3'>
                    <dt className='text-muted-foreground'>Folder</dt>
                    <dd className='font-medium'>{activeFile.folderName || 'Uncategorised'}</dd>
                  </div>
                  <div className='flex justify-between gap-3'>
                    <dt className='text-muted-foreground'>Uploaded</dt>
                    <dd className='font-medium' title={formatDate(activeFile.createdAt)}>
                      {formatRelative(activeFile.createdAt) || '—'}
                    </dd>
                  </div>
                </dl>

                <div className='space-y-1.5'>
                  <Label htmlFor='media-file-url'>Public URL</Label>
                  <div className='flex items-center gap-1.5'>
                    <Input
                      id='media-file-url'
                      readOnly
                      value={mediaUrl(activeFile.url) ?? activeFile.url}
                      onFocus={(event) => event.currentTarget.select()}
                      className='h-10 rounded-xl font-mono text-[0.7rem]'
                    />
                    <Button
                      type='button'
                      variant='outline'
                      size='icon'
                      aria-label='Copy URL'
                      title='Copy URL'
                      onClick={() => copyUrl(activeFile)}
                      className='size-10 shrink-0 rounded-xl'
                    >
                      <Copy className='size-4' />
                    </Button>
                  </div>
                </div>

                <div className='grid grid-cols-2 gap-2'>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => downloadFiles([activeFile])}
                    className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
                  >
                    <Download className='size-4' />
                    Download
                  </Button>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => replaceRef.current?.click()}
                    disabled={replacing}
                    className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
                  >
                    {replacing ? <Loader2 className='size-4 animate-spin' /> : <Replace className='size-4' />}
                    Replace
                  </Button>
                </div>
                <Button
                  type='button'
                  variant='destructive'
                  onClick={() => setDeleteFileTarget(activeFile)}
                  className='h-10 w-full rounded-xl'
                >
                  <Trash2 className='size-4' />
                  Delete file
                </Button>
                <p className='text-[0.68rem] leading-relaxed text-muted-foreground'>
                  Replacing keeps the same public URL so existing listings and pages update automatically.
                </p>
              </div>
            ) : (
              <div className='flex h-full min-h-[320px] flex-col items-center justify-center text-center'>
                <span className='flex size-16 items-center justify-center rounded-2xl bg-foreground/5 text-muted-foreground'>
                  <ImageOff className='size-7' />
                </span>
                <p className='mt-4 text-sm font-semibold'>Nothing is selected</p>
                <p className='mt-1 max-w-[220px] text-xs leading-relaxed text-muted-foreground'>
                  Select a file to preview it, copy its public URL, download, replace or delete it.
                </p>
              </div>
            )}
          </aside>
        </div>
      </section>

      <Dialog open={folderDialogOpen} onOpenChange={setFolderDialogOpen}>
        <DialogContent className='glass-strong rounded-3xl'>
          <form onSubmit={createFolder} className='space-y-4'>
            <DialogHeader>
              <DialogTitle>Create folder</DialogTitle>
              <DialogDescription>Folders keep your media organised. Files are stored on disk under uploads/.</DialogDescription>
            </DialogHeader>
            <div className='space-y-2'>
              <Label htmlFor='new-folder-name'>Folder name</Label>
              <Input
                id='new-folder-name'
                value={folderName}
                onChange={(event) => setFolderName(event.target.value)}
                placeholder='e.g. Summer listings'
                maxLength={60}
                autoFocus
                className='h-11 rounded-xl'
              />
            </div>
            <DialogFooter>
              <Button type='button' variant='outline' onClick={() => setFolderDialogOpen(false)} className='rounded-xl'>
                Cancel
              </Button>
              <Button type='submit' disabled={creatingFolder || !folderName.trim()} className='rounded-xl'>
                {creatingFolder ? <Loader2 className='size-4 animate-spin' /> : <FolderPlus className='size-4' />}
                Create folder
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteFileTarget)} onOpenChange={(open) => (open ? null : setDeleteFileTarget(null))}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Delete file</DialogTitle>
            <DialogDescription>
              &ldquo;{deleteFileTarget?.name}&rdquo; will be removed from the server. Listings or pages that still
              reference its URL will show a broken image.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setDeleteFileTarget(null)} disabled={deleting} className='rounded-xl'>
              Cancel
            </Button>
            <Button variant='destructive' onClick={confirmDeleteFile} disabled={deleting} className='rounded-xl'>
              {deleting ? <Loader2 className='size-4 animate-spin' /> : <Trash2 className='size-4' />}
              Delete file
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteFolderTarget)} onOpenChange={(open) => (open ? null : setDeleteFolderTarget(null))}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Delete folder</DialogTitle>
            <DialogDescription>
              Deleting &ldquo;{deleteFolderTarget?.name}&rdquo; also permanently deletes the {deleteFolderTarget?.filesCount ?? 0}{' '}
              file{deleteFolderTarget?.filesCount === 1 ? '' : 's'} inside it. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setDeleteFolderTarget(null)} disabled={deleting} className='rounded-xl'>
              Cancel
            </Button>
            <Button variant='destructive' onClick={confirmDeleteFolder} disabled={deleting} className='rounded-xl'>
              {deleting ? <Loader2 className='size-4 animate-spin' /> : <Trash2 className='size-4' />}
              Delete folder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
