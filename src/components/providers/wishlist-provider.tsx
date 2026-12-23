'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { readJson, writeJson } from '@/lib/storage'

const WISHLIST_KEY = 'oaktree_wishlist'

interface WishlistContextValue {
  ids: number[]
  ready: boolean
  count: number
  has: (id: number) => boolean
  toggle: (id: number) => void
  remove: (id: number) => void
  clear: () => void
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

function loadIds(): number[] {
  const raw = readJson<unknown>(WISHLIST_KEY, [])

  if (!Array.isArray(raw)) return []

  return raw.filter((item): item is number => typeof item === 'number' && Number.isFinite(item))
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<number[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setIds(loadIds())
    setReady(true)

    const onStorage = (event: StorageEvent) => {
      if (event.key === WISHLIST_KEY) setIds(loadIds())
    }

    window.addEventListener('storage', onStorage)

    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const persist = useCallback((next: number[]) => {
    setIds(next)
    writeJson(WISHLIST_KEY, next)
  }, [])

  const toggle = useCallback(
    (id: number) => {
      setIds((prev) => {
        const next = prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
        writeJson(WISHLIST_KEY, next)
        return next
      })
    },
    []
  )

  const remove = useCallback(
    (id: number) => {
      setIds((prev) => {
        const next = prev.filter((item) => item !== id)
        writeJson(WISHLIST_KEY, next)
        return next
      })
    },
    []
  )

  const clear = useCallback(() => persist([]), [persist])

  const value = useMemo<WishlistContextValue>(
    () => ({
      ids,
      ready,
      count: ids.length,
      has: (id: number) => ids.includes(id),
      toggle,
      remove,
      clear
    }),
    [ids, ready, toggle, remove, clear]
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext)

  if (!context) throw new Error('useWishlist must be used within WishlistProvider')

  return context
}
