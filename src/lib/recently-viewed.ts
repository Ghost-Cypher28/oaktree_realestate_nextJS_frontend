import { readJson, writeJson } from '@/lib/storage'

const RECENT_KEY = 'oaktree_recently_viewed'
const MAX_RECENT = 12

export function getRecentlyViewed(): number[] {
  const raw = readJson<unknown>(RECENT_KEY, [])

  if (!Array.isArray(raw)) return []

  return raw.filter((item): item is number => typeof item === 'number' && Number.isFinite(item))
}

export function pushRecentlyViewed(id: number): number[] {
  const current = getRecentlyViewed().filter((item) => item !== id)
  const next = [id, ...current].slice(0, MAX_RECENT)

  writeJson(RECENT_KEY, next)

  return next
}

export function clearRecentlyViewed() {
  writeJson(RECENT_KEY, [])
}
