'use client'

import { useCallback, useEffect, useState } from 'react'
import { Coins, Loader2, Pencil, Plus, RefreshCw, Star, Trash2 } from 'lucide-react'

import { AuditStamp } from '@/components/admin/audit-stamp'
import { SettingsHeader } from '@/components/admin/settings-header'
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
import { formatNumber } from '@/lib/format'
import { glassField } from '@/lib/styles'
import type { Currency, CurrencyPayload } from '@/lib/types'
import { cn } from '@/lib/utils'

interface CurrencyForm {
  code: string
  symbol: string
  prefixSymbol: boolean
  decimals: string
  sortOrder: string
  defaultCurrency: boolean
  exchangeRate: string
}

const EMPTY_FORM: CurrencyForm = {
  code: '',
  symbol: '',
  prefixSymbol: true,
  decimals: '0',
  sortOrder: '0',
  defaultCurrency: false,
  exchangeRate: '1'
}

function formatPreview(currency: Pick<Currency, 'symbol' | 'prefixSymbol' | 'decimals'>) {
  const decimals = Math.max(0, Math.min(4, currency.decimals || 0))
  const amount = (1234.5).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
  return currency.prefixSymbol ? `${currency.symbol}${amount}` : `${amount} ${currency.symbol}`
}

export default function AdminCurrenciesPage() {
  const { toast } = useToast()

  const [currencies, setCurrencies] = useState<Currency[]>([])
  const [loading, setLoading] = useState(true)
  const [reloading, setReloading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Currency | null>(null)
  const [form, setForm] = useState<CurrencyForm>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<Currency | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async (soft = false) => {
    if (soft) setReloading(true)
    else setLoading(true)
    setError(null)
    try {
      const result = await apiFetch<Currency[]>('/api/admin/currencies', { cache: 'no-store' })
      setCurrencies(result ?? [])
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

  function openCreate() {
    setEditing(null)
    setForm({
      ...EMPTY_FORM,
      sortOrder: String(currencies.length),
      defaultCurrency: currencies.length === 0
    })
    setFormError(null)
    setDialogOpen(true)
  }

  function openEdit(currency: Currency) {
    setEditing(currency)
    setForm({
      code: currency.code,
      symbol: currency.symbol,
      prefixSymbol: currency.prefixSymbol,
      decimals: String(currency.decimals),
      sortOrder: String(currency.sortOrder),
      defaultCurrency: currency.defaultCurrency,
      exchangeRate: String(currency.exchangeRate ?? 1)
    })
    setFormError(null)
    setDialogOpen(true)
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const code = form.code.trim().toUpperCase()
    const symbol = form.symbol.trim()
    const decimals = Number(form.decimals)
    const sortOrder = Number(form.sortOrder)
    const exchangeRate = Number(form.exchangeRate)

    if (!/^[A-Z]{3}$/.test(code)) {
      setFormError('Currency code must be 3 letters, for example USD or ZMW.')
      return
    }
    if (!symbol) {
      setFormError('Currency symbol is required.')
      return
    }
    if (!Number.isInteger(decimals) || decimals < 0 || decimals > 4) {
      setFormError('Decimals must be a whole number between 0 and 4.')
      return
    }
    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      setFormError('Sort order must be a whole number of 0 or more.')
      return
    }
    if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
      setFormError('Exchange rate must be greater than zero.')
      return
    }

    setSaving(true)
    setFormError(null)
    const payload: CurrencyPayload = {
      code,
      symbol,
      prefixSymbol: form.prefixSymbol,
      decimals,
      sortOrder,
      defaultCurrency: form.defaultCurrency,
      exchangeRate
    }
    try {
      if (editing) {
        await apiFetch(`/api/admin/currencies/${editing.id}`, { method: 'PUT', body: payload })
        toast(`Currency ${code} was updated.`)
      } else {
        await apiFetch('/api/admin/currencies', { method: 'POST', body: payload })
        toast(`Currency ${code} was created.`)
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
      await apiFetch(`/api/admin/currencies/${deleteTarget.id}`, { method: 'DELETE' })
      toast(`Currency ${deleteTarget.code} was deleted.`)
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
      <SettingsHeader
        title='Currencies'
        description='Manage the currencies available for property listings and packages. The default currency is pre-selected for new listings.'
        actions={
          <Button onClick={openCreate} className='h-10 rounded-xl px-4 font-semibold shadow-lg shadow-primary/30'>
            <Plus className='size-4' />
            Add currency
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
        <div className='flex flex-wrap items-center justify-between gap-3 border-b border-white/50 p-4 dark:border-white/10'>
          <div className='text-sm font-semibold text-muted-foreground'>
            {loading ? 'Loading currencies…' : `${currencies.length} currenc${currencies.length === 1 ? 'y' : 'ies'}`}
          </div>
          <Button
            type='button'
            variant='outline'
            size='icon'
            aria-label='Reload currencies'
            title='Reload'
            onClick={() => load(true)}
            disabled={reloading || loading}
            className='size-10 rounded-xl border-white/70 bg-white/60 dark:border-white/10 dark:bg-white/5'
          >
            <RefreshCw className={cn('size-4', reloading && 'animate-spin')} />
          </Button>
        </div>

        {loading ? (
          <div className='space-y-3 p-4'>
            {Array.from({ length: 2 }).map((_, index) => (
              <Skeleton key={index} className='h-14 w-full rounded-xl' />
            ))}
          </div>
        ) : currencies.length === 0 ? (
          <EmptyState
            className='m-4 rounded-2xl'
            icon={<Coins className='size-7' />}
            title='No currencies yet'
            description='Add a currency so agents can pick it when creating property listings.'
            action={
              <Button onClick={openCreate} className='h-11 rounded-xl px-5 font-semibold'>
                <Plus className='size-4' />
                Add currency
              </Button>
            }
          />
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[980px] text-left text-sm'>
              <thead>
                <tr className='border-b border-white/50 bg-white/25 text-[0.68rem] tracking-wider text-muted-foreground uppercase dark:border-white/10 dark:bg-white/[0.03]'>
                  <th className='w-16 px-3 py-3 font-semibold'>ID</th>
                  <th className='px-3 py-3 font-semibold'>Code</th>
                  <th className='px-3 py-3 font-semibold'>Symbol</th>
                  <th className='px-3 py-3 font-semibold'>Format preview</th>
                  <th className='px-3 py-3 font-semibold'>Decimals</th>
                  <th className='px-3 py-3 font-semibold'>Exchange rate</th>
                  <th className='px-3 py-3 font-semibold'>Order</th>
                  <th className='px-3 py-3 font-semibold'>Created at</th>
                  <th className='px-3 py-3 font-semibold'>Updated at</th>
                  <th className='px-4 py-3 text-right font-semibold'>Operations</th>
                </tr>
              </thead>
              <tbody>
                {currencies.map((currency) => (
                  <tr
                    key={currency.id}
                    className='border-b border-white/40 transition last:border-0 hover:bg-white/40 dark:border-white/5 dark:hover:bg-white/5'
                  >
                    <td className='px-3 py-3.5 align-middle text-xs font-semibold text-muted-foreground'>
                      #{currency.id}
                    </td>
                    <td className='px-3 py-3.5 align-middle'>
                      <div className='flex items-center gap-2'>
                        <span className='inline-flex items-center rounded-full border border-foreground/10 bg-foreground/5 px-2.5 py-1 text-xs font-bold'>
                          {currency.code}
                        </span>
                        {currency.defaultCurrency ? (
                          <span className='inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[0.62rem] font-bold text-primary'>
                            <Star className='size-3 fill-current' /> Default
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className='px-3 py-3.5 align-middle font-semibold'>{currency.symbol}</td>
                    <td className='px-3 py-3.5 align-middle text-muted-foreground'>{formatPreview(currency)}</td>
                    <td className='px-3 py-3.5 align-middle font-semibold'>{currency.decimals}</td>
                    <td className='px-3 py-3.5 align-middle font-semibold'>{formatNumber(Number(currency.exchangeRate ?? 0))}</td>
                    <td className='px-3 py-3.5 align-middle font-semibold'>{currency.sortOrder}</td>
                    <td className='px-3 py-3.5 align-middle'>
                      <AuditStamp at={currency.createdAt} by={currency.createdBy} />
                    </td>
                    <td className='px-3 py-3.5 align-middle'>
                      <AuditStamp at={currency.updatedAt} by={currency.updatedBy} />
                    </td>
                    <td className='px-4 py-3.5 align-middle'>
                      <div className='flex items-center justify-end gap-1.5'>
                        <Button
                          type='button'
                          variant='ghost'
                          size='icon-sm'
                          title='Edit'
                          aria-label={`Edit ${currency.code}`}
                          onClick={() => openEdit(currency)}
                          className='rounded-lg'
                        >
                          <Pencil className='size-4' />
                        </Button>
                        <Button
                          type='button'
                          variant='ghost'
                          size='icon-sm'
                          title='Delete'
                          aria-label={`Delete ${currency.code}`}
                          onClick={() => setDeleteTarget(currency)}
                          disabled={currency.defaultCurrency}
                          className='rounded-lg text-rose-600 hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-40 dark:text-rose-300'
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

        <div className='border-t border-white/50 px-4 py-3 text-xs text-muted-foreground dark:border-white/10'>
          Showing {currencies.length} currenc{currencies.length === 1 ? 'y' : 'ies'}. The default currency cannot be deleted and
          currencies in use by properties or packages are protected.
        </div>
      </section>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit currency' : 'Add currency'}</DialogTitle>
            <DialogDescription>
              {editing
                ? 'Update this currency. Changing the code does not rewrite existing listings.'
                : 'Create a currency that agents can choose when listing a property.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <div>
                <label htmlFor='currency-code' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Code
                </label>
                <Input
                  id='currency-code'
                  required
                  value={form.code}
                  onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value.toUpperCase() }))}
                  placeholder='e.g. ZMW'
                  maxLength={3}
                  className={glassField}
                />
              </div>
              <div>
                <label htmlFor='currency-symbol' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Symbol
                </label>
                <Input
                  id='currency-symbol'
                  required
                  value={form.symbol}
                  onChange={(event) => setForm((prev) => ({ ...prev, symbol: event.target.value }))}
                  placeholder='e.g. $ or ZMW'
                  maxLength={20}
                  className={glassField}
                />
              </div>
              <div>
                <label htmlFor='currency-decimals' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Decimals
                </label>
                <Input
                  id='currency-decimals'
                  type='number'
                  min={0}
                  max={4}
                  step={1}
                  required
                  value={form.decimals}
                  onChange={(event) => setForm((prev) => ({ ...prev, decimals: event.target.value }))}
                  className={glassField}
                />
              </div>
              <div>
                <label htmlFor='currency-sort' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Sort order
                </label>
                <Input
                  id='currency-sort'
                  type='number'
                  min={0}
                  step={1}
                  required
                  value={form.sortOrder}
                  onChange={(event) => setForm((prev) => ({ ...prev, sortOrder: event.target.value }))}
                  className={glassField}
                />
              </div>
              <div className='sm:col-span-2'>
                <label htmlFor='currency-rate' className='mb-1.5 block text-xs font-semibold text-muted-foreground'>
                  Exchange rate (relative to the default currency)
                </label>
                <Input
                  id='currency-rate'
                  type='number'
                  min={0.000001}
                  step='any'
                  required
                  value={form.exchangeRate}
                  onChange={(event) => setForm((prev) => ({ ...prev, exchangeRate: event.target.value }))}
                  placeholder='e.g. 23.57'
                  className={glassField}
                />
                <p className='mt-1.5 text-xs text-muted-foreground'>
                  Preview: {formatPreview({ symbol: form.symbol || '—', prefixSymbol: form.prefixSymbol, decimals: Number(form.decimals) || 0 })}
                </p>
              </div>
              <label className='flex items-center gap-2 text-sm font-medium'>
                <input
                  type='checkbox'
                  checked={form.prefixSymbol}
                  onChange={(event) => setForm((prev) => ({ ...prev, prefixSymbol: event.target.checked }))}
                  className='size-4 accent-[var(--primary)]'
                />
                Symbol before amount
              </label>
              <label className='flex items-center gap-2 text-sm font-medium'>
                <input
                  type='checkbox'
                  checked={form.defaultCurrency}
                  onChange={(event) => setForm((prev) => ({ ...prev, defaultCurrency: event.target.checked }))}
                  className='size-4 accent-[var(--primary)]'
                />
                Default currency
              </label>
            </div>
            {formError ? <p className='text-sm font-medium text-rose-600 dark:text-rose-300'>{formError}</p> : null}
            <DialogFooter>
              <Button type='button' variant='outline' onClick={() => setDialogOpen(false)} disabled={saving} className='rounded-xl'>
                Cancel
              </Button>
              <Button type='submit' disabled={saving} className='rounded-xl'>
                {saving ? <Loader2 className='size-4 animate-spin' /> : null}
                {editing ? 'Save changes' : 'Create currency'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => (open ? null : setDeleteTarget(null))}>
        <DialogContent className='glass-strong rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Delete currency</DialogTitle>
            <DialogDescription>
              &ldquo;{deleteTarget?.code}&rdquo; will be permanently removed. Currencies used by properties or packages, and the
              default currency, cannot be deleted. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setDeleteTarget(null)} disabled={deleting} className='rounded-xl'>
              Cancel
            </Button>
            <Button variant='destructive' onClick={confirmDelete} disabled={deleting} className='rounded-xl'>
              {deleting ? <Loader2 className='size-4 animate-spin' /> : <Trash2 className='size-4' />}
              Delete currency
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
