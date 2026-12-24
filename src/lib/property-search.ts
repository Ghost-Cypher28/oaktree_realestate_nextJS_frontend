import { buildQuery } from '@/lib/api'

export interface PropertyFiltersState {
  keyword: string
  type: string
  category: string
  city: string
  state: string
  country: string
  minPrice: string
  maxPrice: string
  bedrooms: string
  bathrooms: string
  minSquare: string
  maxSquare: string
  features: string[]
  author: string
  sort: string
  page: number
  perPage: number
}

export const DEFAULT_FILTERS: PropertyFiltersState = {
  keyword: '',
  type: '',
  category: '',
  city: '',
  state: '',
  country: '',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  bathrooms: '',
  minSquare: '',
  maxSquare: '',
  features: [],
  author: '',
  sort: 'latest',
  page: 1,
  perPage: 9
}

export const SORT_OPTIONS = [
  { value: 'latest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'popular', label: 'Most viewed' }
] as const

type SearchParamsInput = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

function all(value: string | string[] | undefined): string[] {
  if (!value) return []
  return Array.isArray(value) ? value.filter(Boolean) : [value].filter(Boolean)
}

function toPositiveInt(value: string, fallback: number): number {
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export function parseSearchParams(sp: SearchParamsInput): PropertyFiltersState {
  const sortValue = first(sp.sort)
  const sort = SORT_OPTIONS.some((option) => option.value === sortValue) ? sortValue : 'latest'

  return {
    keyword: first(sp.keyword).trim(),
    type: first(sp.type),
    category: first(sp.category),
    city: first(sp.city),
    state: first(sp.state),
    country: first(sp.country),
    minPrice: first(sp.minPrice),
    maxPrice: first(sp.maxPrice),
    bedrooms: first(sp.bedrooms),
    bathrooms: first(sp.bathrooms),
    minSquare: first(sp.minSquare),
    maxSquare: first(sp.maxSquare),
    features: all(sp.features),
    author: first(sp.author),
    sort,
    page: toPositiveInt(first(sp.page), 1),
    perPage: Math.min(24, toPositiveInt(first(sp.perPage), 9))
  }
}

export function filtersToQuery(filters: PropertyFiltersState): string {
  return buildQuery({
    keyword: filters.keyword.trim() || undefined,
    type: filters.type || undefined,
    category: filters.category || undefined,
    city: filters.city || undefined,
    state: filters.state || undefined,
    country: filters.country || undefined,
    minPrice: filters.minPrice || undefined,
    maxPrice: filters.maxPrice || undefined,
    bedrooms: filters.bedrooms || undefined,
    bathrooms: filters.bathrooms || undefined,
    minSquare: filters.minSquare || undefined,
    maxSquare: filters.maxSquare || undefined,
    features: filters.features.length ? filters.features : undefined,
    author: filters.author || undefined,
    sort: filters.sort !== 'latest' ? filters.sort : undefined,
    page: filters.page > 1 ? filters.page : undefined,
    perPage: filters.perPage !== 9 ? filters.perPage : undefined
  })
}

export function filtersToApiQuery(filters: PropertyFiltersState): string {
  return buildQuery({
    keyword: filters.keyword.trim() || undefined,
    type: filters.type || undefined,
    category: filters.category || undefined,
    city: filters.city || undefined,
    state: filters.state || undefined,
    country: filters.country || undefined,
    minPrice: filters.minPrice || undefined,
    maxPrice: filters.maxPrice || undefined,
    bedrooms: filters.bedrooms || undefined,
    bathrooms: filters.bathrooms || undefined,
    minSquare: filters.minSquare || undefined,
    maxSquare: filters.maxSquare || undefined,
    features: filters.features.length ? filters.features : undefined,
    author: filters.author || undefined,
    sort: filters.sort,
    page: filters.page,
    perPage: filters.perPage
  })
}

export function countActiveFilters(filters: PropertyFiltersState): number {
  let count = 0

  if (filters.keyword.trim()) count++
  if (filters.type) count++
  if (filters.category) count++
  if (filters.city) count++
  if (filters.state) count++
  if (filters.country) count++
  if (filters.minPrice) count++
  if (filters.maxPrice) count++
  if (filters.bedrooms) count++
  if (filters.bathrooms) count++
  if (filters.minSquare) count++
  if (filters.maxSquare) count++
  if (filters.author) count++
  count += filters.features.length

  return count
}
