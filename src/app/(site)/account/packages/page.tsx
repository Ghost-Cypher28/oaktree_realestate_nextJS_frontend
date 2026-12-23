'use client'

import { useCallback, useEffect, useState } from 'react'
import { Check, CreditCard, Loader2, ReceiptText, ShieldCheck, Sparkles } from 'lucide-react'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { PricingCard } from '@/components/shared/pricing-card'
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
import { formatDate, formatNumber, formatPrice } from '@/lib/format'
import type { Account, PackagePlan, PageResponse, Transaction } from '@/lib/types'

export default function AccountPackagesPage() {
  const { user, setUser, refresh } = useAuth()
  const { toast } = useToast()
  const [plans, setPlans] = useState<PackagePlan[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<PackagePlan | null>(null)
  const [paying, setPaying] = useState(false)

  const loadTransactions = useCallback(async () => {
    try {
      const page = await apiFetch<PageResponse<Transaction>>('/api/account/transactions?perPage=10', {
        cache: 'no-store'
      })
      setTransactions(page.data ?? [])
    } catch {
      /* transactions are secondary; keep whatever is shown */
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const [packageList] = await Promise.all([
        apiFetch<PackagePlan[]>('/api/packages'),
        loadTransactions()
      ])
      setPlans(packageList ?? [])
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [loadTransactions])

  useEffect(() => {
    load()
  }, [load])

  async function confirmPurchase() {
    if (!selected) return
    setPaying(true)

    try {
      const account = await apiFetch<Account>(`/api/account/packages/${selected.id}/subscribe`, { method: 'POST' })
      setUser(account)
      toast(`Payment complete — ${selected.credits} credit${selected.credits === 1 ? '' : 's'} added to your account.`)
      setSelected(null)
      await loadTransactions()
      refresh()
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setPaying(false)
    }
  }

  const credits = user?.credits ?? 0
  const totalSpent = transactions
    .filter((item) => item.status !== 'failed' && item.status !== 'refunded')
    .reduce((sum, item) => sum + item.amount, 0)

  return (
    <div className='space-y-7'>
      <div>
        <span className='text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase dark:text-[#a9bcff]'>
          Credits & billing
        </span>
        <h1 className='font-heading mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl'>Buy listing credits</h1>
        <p className='mt-1.5 max-w-2xl text-sm text-muted-foreground'>
          Each new listing uses one credit. Choose a one-time package — no subscriptions, no hidden renewals.
        </p>
      </div>

      <section className='glass relative overflow-hidden rounded-3xl p-6'>
        <div className='pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-primary/20 blur-3xl' />
        <div className='relative grid gap-5 sm:grid-cols-3'>
          <div className='sm:col-span-1'>
            <p className='text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>Current balance</p>
            <p className='font-heading mt-1.5 flex items-center gap-2 text-4xl font-semibold text-primary dark:text-[#a9bcff]'>
              <Sparkles className='size-7' />
              {credits}
            </p>
            <p className='mt-1 text-xs text-muted-foreground'>
              listing credit{credits === 1 ? '' : 's'} ready to use
            </p>
          </div>
          <div className='glass-subtle rounded-2xl border p-4 dark:border-white/10'>
            <p className='text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>Live listings</p>
            <p className='font-heading mt-1 text-2xl font-semibold'>{formatNumber(user?.propertiesCount ?? 0)}</p>
            <p className='mt-0.5 text-xs text-muted-foreground'>Across your agent profile</p>
          </div>
          <div className='glass-subtle rounded-2xl border p-4 dark:border-white/10'>
            <p className='text-[0.68rem] font-bold tracking-wider text-muted-foreground uppercase'>Spent on credits</p>
            <p className='font-heading mt-1 text-2xl font-semibold'>{formatPrice(totalSpent)}</p>
            <p className='mt-0.5 text-xs text-muted-foreground'>Across recent packages</p>
          </div>
        </div>
      </section>

      {error ? (
        <div className='glass flex flex-col items-start gap-3 rounded-3xl border border-rose-500/25 p-5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between dark:text-rose-300'>
          <span>{error}</span>
          <Button variant='outline' size='sm' onClick={load}>
            Try again
          </Button>
        </div>
      ) : null}

      <section>
        <h2 className='font-heading mb-4 text-xl font-semibold'>Available packages</h2>
        {loading ? (
          <div className='grid gap-6 lg:grid-cols-3'>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className='h-[26rem] rounded-3xl' />
            ))}
          </div>
        ) : plans.length === 0 ? (
          <div className='glass rounded-3xl p-8 text-center text-sm text-muted-foreground'>
            No packages are configured on the server yet.
          </div>
        ) : (
          <div className='grid gap-6 lg:grid-cols-3'>
            {plans.map((plan) => (
              <PricingCard
                key={plan.id}
                plan={plan}
                action={
                  <Button
                    type='button'
                    variant={plan.featured ? 'default' : 'outline'}
                    onClick={() => setSelected(plan)}
                    className={
                      plan.featured
                        ? 'h-11 w-full rounded-xl font-semibold shadow-lg shadow-primary/25'
                        : 'h-11 w-full rounded-xl border-white/70 bg-white/55 font-semibold backdrop-blur-md hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10'
                    }
                  >
                    <CreditCard className='size-4' />
                    {plan.price === 0 ? 'Claim free package' : `Buy ${plan.name}`}
                  </Button>
                }
              />
            ))}
          </div>
        )}
      </section>

      <section className='glass rounded-3xl p-5 sm:p-6'>
        <div className='flex items-center gap-2.5'>
          <span className='flex size-9 items-center justify-center rounded-xl bg-primary/12 text-primary dark:text-[#a9bcff]'>
            <ReceiptText className='size-4.5' />
          </span>
          <div>
            <h2 className='font-heading text-lg font-semibold'>Transaction history</h2>
            <p className='text-xs text-muted-foreground'>Your most recent credit purchases</p>
          </div>
        </div>

        <div className='mt-4 overflow-x-auto'>
          {loading ? (
            <div className='space-y-2.5'>
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className='h-12 rounded-xl' />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <p className='glass-subtle rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground dark:border-white/10'>
              No transactions yet. Your purchases will appear here.
            </p>
          ) : (
            <table className='w-full min-w-[34rem] text-left text-sm'>
              <thead>
                <tr className='text-[0.66rem] font-bold tracking-wider text-muted-foreground uppercase'>
                  <th className='pb-2.5 font-bold'>Package</th>
                  <th className='pb-2.5 font-bold'>Date</th>
                  <th className='pb-2.5 text-right font-bold'>Credits</th>
                  <th className='pb-2.5 text-right font-bold'>Amount</th>
                  <th className='pb-2.5 text-right font-bold'>Status</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-foreground/8'>
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className='py-3 pr-3 font-semibold'>{transaction.packageName}</td>
                    <td className='py-3 pr-3 text-xs text-muted-foreground'>{formatDate(transaction.createdAt)}</td>
                    <td className='py-3 text-right font-semibold text-emerald-700 dark:text-emerald-300'>
                      +{transaction.credits}
                    </td>
                    <td className='py-3 text-right font-semibold'>{formatPrice(transaction.amount)}</td>
                    <td className='py-3 text-right'>
                      <span className='inline-flex rounded-full border border-emerald-500/25 bg-emerald-500/15 px-2.5 py-0.5 text-[0.66rem] font-bold text-emerald-700 capitalize dark:text-emerald-300'>
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => (!open && !paying ? setSelected(null) : null)}>
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <div className='mb-1 flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary dark:text-[#a9bcff]'>
              <CreditCard className='size-5' />
            </div>
            <DialogTitle>Confirm your purchase</DialogTitle>
            <DialogDescription>
              This is a demo checkout — no real payment is taken. Credits are added to your account immediately.
            </DialogDescription>
          </DialogHeader>

          {selected ? (
            <div className='glass-subtle space-y-3 rounded-2xl border p-4 text-sm dark:border-white/10'>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Package</span>
                <span className='font-semibold'>{selected.name}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Credits added</span>
                <span className='inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300'>
                  <Check className='size-3.5' />+{selected.credits}
                </span>
              </div>
              <div className='flex items-center justify-between border-t border-foreground/8 pt-3'>
                <span className='text-muted-foreground'>Total due today</span>
                <span className='font-heading text-xl font-semibold'>{formatPrice(selected.price)}</span>
              </div>
              <p className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                <ShieldCheck className='size-3.5' />
                Secure demo transaction · one-time payment
              </p>
            </div>
          ) : null}

          <DialogFooter className='mt-2'>
            <DialogClose asChild>
              <Button variant='outline' disabled={paying} className='rounded-xl'>
                Cancel
              </Button>
            </DialogClose>
            <Button disabled={paying} onClick={confirmPurchase} className='rounded-xl font-semibold shadow-lg shadow-primary/25'>
              {paying ? <Loader2 className='size-4 animate-spin' /> : <CreditCard className='size-4' />}
              {paying ? 'Processing…' : selected && selected.price === 0 ? 'Claim now' : 'Pay now (demo)'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
