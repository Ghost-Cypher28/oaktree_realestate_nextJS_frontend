'use client'

import { useCallback, useEffect, useState } from 'react'
import { Archive, Download, HardDriveDownload, Loader2, Plus, RefreshCw, Trash2 } from 'lucide-react'

import { PageHeader, formatBytes } from '@/components/dashboard/ui'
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
import { PUBLIC_API_URL, apiFetch, getApiErrorMessage, getToken } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { Backup } from '@/lib/types'
import { cn } from '@/lib/utils'

export default function AdminPlatformBackupsPage() {
  const { toast } = useToast()
  const [backups, setBackups] = useState<Backup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [downloading, setDownloading] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Backup | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiFetch<Backup[]>('/api/admin/platform/backups', { cache: 'no-store' })
      setBackups(result ?? [])
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function createBackup() {
    setCreating(true)
    try {
      const created = await apiFetch<Backup>('/api/admin/platform/backups', { method: 'POST' })
      toast(created?.name ? `Backup ${created.name} created.` : 'Backup created.')
      await load()
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setCreating(false)
    }
  }

  async function downloadBackup(name: string) {
    setDownloading(name)
    try {
      const token = getToken()
      const response = await fetch(`${PUBLIC_API_URL}/api/admin/platform/backups/${encodeURIComponent(name)}/download`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      })
      if (!response.ok) {
        const payload = await response.json().catch(() => null)
        throw new Error((payload as { message?: string } | null)?.message ?? `Download failed (HTTP ${response.status}).`)
      }
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = name
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      toast(`${name} downloaded.`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not download the backup.', 'error')
    } finally {
      setDownloading(null)
    }
  }

  async function deleteBackup() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await apiFetch<void>(`/api/admin/platform/backups/${encodeURIComponent(deleteTarget.name)}`, { method: 'DELETE' })
      toast(`${deleteTarget.name} deleted.`)
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  const totalBytes = backups.reduce((sum, backup) => sum + (backup.sizeBytes ?? 0), 0)

  return (
    <div className='space-y-6'>
      <PageHeader
        eyebrow='Platform Administration'
        title='Backups'
        description='Create and download JSON snapshots of your database content before making risky changes.'
        actions={
          <>
            <Button
              variant='outline'
              onClick={load}
              disabled={loading}
              className='h-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
            >
              <RefreshCw className={cn('size-4', loading && 'animate-spin')} />
              Refresh
            </Button>
            <Button onClick={createBackup} disabled={creating} className='h-10 rounded-xl'>
              {creating ? <Loader2 className='size-4 animate-spin' /> : <Plus className='size-4' />}
              Create backup
            </Button>
          </>
        }
      />

      <section className='grid gap-4 sm:grid-cols-3'>
        {[
          { label: 'Stored backups', value: backups.length },
          { label: 'Total size', value: formatBytes(totalBytes) },
          { label: 'Format', value: 'JSON' }
        ].map((card) => (
          <div key={card.label} className='glass rounded-2xl p-4'>
            <p className='text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>{card.label}</p>
            <p className='font-heading mt-1 text-2xl font-semibold'>{card.value}</p>
          </div>
        ))}
      </section>

      {error ? (
        <div className='glass flex flex-col items-start gap-3 rounded-2xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={load}>
            Try again
          </Button>
        </div>
      ) : null}

      <section className='glass overflow-hidden rounded-3xl'>
        <header className='flex items-center justify-between gap-3 border-b border-white/50 px-5 py-4 sm:px-6 dark:border-white/10'>
          <div>
            <h2 className='font-heading text-lg font-semibold'>Backup archive</h2>
            <p className='mt-0.5 text-sm text-muted-foreground'>
              Snapshots are saved in <code className='font-mono text-xs font-semibold text-foreground'>backend/backups/</code> as{' '}
              <code className='font-mono text-xs font-semibold text-foreground'>backup-yyyyMMdd-HHmmss.json</code>.
            </p>
          </div>
        </header>

        {loading && backups.length === 0 ? (
          <div className='space-y-3 p-4'>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className='h-14 w-full rounded-xl' />
            ))}
          </div>
        ) : backups.length === 0 ? (
          <EmptyState
            className='m-4 rounded-2xl'
            icon={<Archive className='size-7' />}
            title='No backups yet'
            description='Create your first backup to capture the current state of accounts, properties, pages and settings.'
            action={
              <Button onClick={createBackup} disabled={creating} className='rounded-xl'>
                {creating ? <Loader2 className='size-4 animate-spin' /> : <Plus className='size-4' />}
                Create backup
              </Button>
            }
          />
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[680px] text-left text-sm'>
              <thead>
                <tr className='border-b border-white/50 bg-white/25 text-[0.68rem] tracking-wider text-muted-foreground uppercase dark:border-white/10 dark:bg-white/[0.03]'>
                  <th className='px-5 py-3 font-semibold sm:px-6'>Name</th>
                  <th className='px-3 py-3 font-semibold'>Size</th>
                  <th className='px-3 py-3 font-semibold'>Created</th>
                  <th className='px-5 py-3 text-right font-semibold sm:px-6'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {backups.map((backup, index) => (
                  <tr key={backup.name} className='border-b border-white/40 last:border-0 hover:bg-white/40 dark:border-white/5 dark:hover:bg-white/5'>
                    <td className='px-5 py-3.5 sm:px-6'>
                      <div className='flex items-center gap-3'>
                        <span className='flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
                          <HardDriveDownload className='size-4' />
                        </span>
                        <div className='min-w-0'>
                          <code className='block truncate font-mono text-xs font-semibold sm:text-sm'>{backup.name}</code>
                          {index === 0 && backups.length > 1 ? (
                            <span className='text-[0.65rem] font-bold tracking-wider text-primary uppercase'>Latest</span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className='px-3 py-3.5 font-semibold'>{formatBytes(backup.sizeBytes)}</td>
                    <td className='px-3 py-3.5 text-xs text-muted-foreground'>
                      {formatDate(backup.createdAt, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                    </td>
                    <td className='px-5 py-3.5 sm:px-6'>
                      <div className='flex items-center justify-end gap-2'>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => downloadBackup(backup.name)}
                          disabled={downloading === backup.name}
                          className='rounded-lg border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
                        >
                          {downloading === backup.name ? <Loader2 className='size-3.5 animate-spin' /> : <Download className='size-3.5' />}
                          Download
                        </Button>
                        <Button
                          variant='ghost'
                          size='icon-sm'
                          onClick={() => setDeleteTarget(backup)}
                          aria-label={`Delete ${backup.name}`}
                          className='rounded-lg text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-300'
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
        <div className='border-t border-white/50 px-5 py-3 text-xs text-muted-foreground sm:px-6 dark:border-white/10'>
          Backups contain account, property, page and setting records. Keep downloads in a secure location.
        </div>
      </section>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => (open || deleting ? null : setDeleteTarget(null))}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Delete backup?</DialogTitle>
            <DialogDescription>
              <code className='font-mono text-xs font-semibold'>{deleteTarget?.name}</code> will be permanently removed from the server. This
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setDeleteTarget(null)} disabled={deleting} className='rounded-xl'>
              Cancel
            </Button>
            <Button onClick={deleteBackup} disabled={deleting} className='rounded-xl bg-rose-600 text-white hover:bg-rose-600/90'>
              {deleting ? <Loader2 className='size-4 animate-spin' /> : <Trash2 className='size-4' />}
              Delete backup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
