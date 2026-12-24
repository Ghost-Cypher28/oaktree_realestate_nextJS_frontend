'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Heart,
  LayoutGrid,
  List,
  MapPin,
  Ruler,
  Search,
  SlidersHorizontal,
  Star,
  X
} from 'lucide-react'

import { useWishlist } from '@/components/providers/wishlist-provider'
import { EmptyState } from '@/components/shared/empty-state'
import { PropertyCard } from '@/components/shared/property-card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  DEFAULT_FILTERS,
  SORT_OPTIONS,
  countActiveFilters,
  filtersToQuery,
  type PropertyFiltersState
} from '@/lib/property-search'
import { mediaUrl } from '@/lib/api'
import { formatPrice, initials, typeLabel } from '@/lib/format'
import { glassField, glassSelect } from '@/lib/styles'
import type { Category, City, Feature, PageResponse, PropertyCard as PropertyCardType, PropertyType } from '@/lib/types'
import { cn } from '@/lib/utils'

interface PropertyBrowserProps {
  filters: PropertyFiltersState
  result: PageResponse<PropertyCardType>
  types: PropertyType[]
  categories: Category[]
  features: Feature[]
  cities: City[]
}

export function PropertyBrowser({ filters, result, types, categories, features, cities }: PropertyBrowserProps) {
  const router = useRouter()
  const [draft, setDraft] = useState<PropertyFiltersState>(filters)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [mobileOpen, setMobileOpen] = useState(false)

  const activeCount = countActiveFilters(filters)

  function navigate(next: PropertyFiltersState) {
    const query = filtersToQuery(next)
    router.push(query ? `/properties?${query}` : '/properties')
  }

  function applyDraft() {
    navigate({ ...draft, page: 1 })
    setMobileOpen(false)
  }

  function resetAll() {
    setDraft(DEFAULT_FILTERS)
    router.push('/properties')
    setMobileOpen(false)
  }

  function removeFilter(patch: Partial<PropertyFiltersState>) {
    navigate({ ...filters, ...patch, page: 1 })
  }

  const chips = useMemo(() => {
    const list: { label: string; onRemove: () => void }[] = []

    if (filters.keyword) list.push({ label: `“${filters.keyword}”`, onRemove: () => removeFilter({ keyword: '' }) })
    if (filters.type) list.push({ label: typeLabel(filters.type), onRemove: () => removeFilter({ type: '' }) })
    if (filters.category) {
      const match = categories.find((item) => item.slug === filters.category)
      list.push({ label: match?.name ?? filters.category, onRemove: () => removeFilter({ category: '' }) })
    }
    if (filters.country) {
      const match = cities.find((item) => item.countryCode === filters.country)
      list.push({ label: match?.countryName ?? filters.country, onRemove: () => removeFilter({ country: '' }) })
    }
    if (filters.city) {
      const match = cities.find((item) => item.slug === filters.city)
      list.push({ label: match ? `${match.name}${match.stateAbbreviation ? `, ${match.stateAbbreviation}` : ''}` : filters.city, onRemove: () => removeFilter({ city: '' }) })
    }
    if (filters.minPrice) list.push({ label: `Min ${formatPrice(Number(filters.minPrice))}`, onRemove: () => removeFilter({ minPrice: '' }) })
    if (filters.maxPrice) list.push({ label: `Max ${formatPrice(Number(filters.maxPrice))}`, onRemove: () => removeFilter({ maxPrice: '' }) })
    if (filters.bedrooms) list.push({ label: `${filters.bedrooms}+ beds`, onRemove: () => removeFilter({ bedrooms: '' }) })
    if (filters.bathrooms) list.push({ label: `${filters.bathrooms}+ baths`, onRemove: () => removeFilter({ bathrooms: '' }) })
    for (const slug of filters.features) {
      const match = features.find((item) => item.slug === slug)
      list.push({
        label: match?.name ?? slug,
        onRemove: () => removeFilter({ features: filters.features.filter((item) => item !== slug) })
      })
    }
    if (filters.author) list.push({ label: `Agent: ${filters.author}`, onRemove: () => removeFilter({ author: '' }) })

    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, categories, cities, features])

  const pages = buildPageList(result.page, result.lastPage)
  const firstItem = result.total === 0 ? 0 : (result.page - 1) * result.perPage + 1
  const lastItem = Math.min(result.total, result.page * result.perPage)

  return (
    <div className='grid gap-7 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]'>
      <aside className='hidden lg:block'>
        <div className='glass sticky top-24 max-h-[calc(100vh-7.5rem)] overflow-y-auto rounded-3xl p-5'>
          <FilterPanel
            draft={draft}
            setDraft={setDraft}
            types={types}
            categories={categories}
            features={features}
            cities={cities}
            activeCount={activeCount}
            onApply={applyDraft}
            onReset={resetAll}
          />
        </div>
      </aside>

      <div className='min-w-0'>
        <div className='glass mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5'>
          <div className='flex items-center gap-3'>
            <Button
              type='button'
              variant='outline'
              onClick={() => setMobileOpen(true)}
              className='h-10 rounded-xl border-white/70 bg-white/55 backdrop-blur-md lg:hidden dark:border-white/10 dark:bg-white/5'
            >
              <SlidersHorizontal className='size-4' />
              Filters
              {activeCount > 0 ? (
                <span className='ml-1 flex size-5 items-center justify-center rounded-full bg-primary text-[0.65rem] font-bold text-primary-foreground'>
                  {activeCount}
                </span>
              ) : null}
            </Button>
            <p className='text-sm text-muted-foreground'>
              {result.total > 0 ? (
                <>
                  Showing <strong className='font-semibold text-foreground'>{firstItem}</strong>–
                  <strong className='font-semibold text-foreground'>{lastItem}</strong> of{' '}
                  <strong className='font-semibold text-foreground'>{result.total}</strong> properties
                </>
              ) : (
                'No properties found'
              )}
            </p>
          </div>

          <div className='flex items-center gap-2'>
            <select
              aria-label='Sort properties'
              value={filters.sort}
              onChange={(event) => navigate({ ...filters, sort: event.target.value, page: 1 })}
              className={cn(glassSelect, 'h-10 w-44 text-xs font-medium sm:w-48')}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <div className='glass-subtle hidden items-center rounded-xl border p-1 sm:flex dark:border-white/10'>
              <button
                type='button'
                onClick={() => setView('grid')}
                aria-label='Grid view'
                className={cn(
                  'flex size-8 items-center justify-center rounded-lg transition',
                  view === 'grid' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <LayoutGrid className='size-4' />
              </button>
              <button
                type='button'
                onClick={() => setView('list')}
                aria-label='List view'
                className={cn(
                  'flex size-8 items-center justify-center rounded-lg transition',
                  view === 'list' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <List className='size-4' />
              </button>
            </div>
          </div>
        </div>

        {chips.length > 0 ? (
          <div className='mb-5 flex flex-wrap items-center gap-2'>
            {chips.map((chip, index) => (
              <button
                key={`${chip.label}-${index}`}
                type='button'
                onClick={chip.onRemove}
                className='glass-subtle inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:border-primary/40 hover:text-primary dark:border-white/10'
              >
                {chip.label}
                <X className='size-3.5' />
              </button>
            ))}
            <button
              type='button'
              onClick={resetAll}
              className='ml-1 text-xs font-semibold text-primary underline-offset-4 hover:underline'
            >
              Clear all
            </button>
          </div>
        ) : null}

        {result.data.length === 0 ? (
          <EmptyState
            icon={<Search className='size-7' />}
            title='No properties match those filters'
            description='Try widening your price range, choosing another city or clearing a few filters to see more homes.'
            action={
              <Button onClick={resetAll} className='h-11 rounded-xl px-6 font-semibold'>
                Reset all filters
              </Button>
            }
          />
        ) : view === 'grid' ? (
          <div className='grid gap-5 sm:grid-cols-2 xl:grid-cols-3'>
            {result.data.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className='space-y-5'>
            {result.data.map((property) => (
              <PropertyRow key={property.id} property={property} />
            ))}
          </div>
        )}

        {result.lastPage > 1 ? (
          <div className='mt-9 flex items-center justify-center gap-2'>
            <Button
              type='button'
              variant='outline'
              disabled={result.page <= 1}
              onClick={() => navigate({ ...filters, page: result.page - 1 })}
              className='h-10 rounded-xl border-white/70 bg-white/55 backdrop-blur-md dark:border-white/10 dark:bg-white/5'
            >
              <ArrowLeft className='size-4' />
              <span className='hidden sm:inline'>Previous</span>
            </Button>
            {pages.map((page, index) =>
              page === '…' ? (
                <span key={`gap-${index}`} className='px-1 text-sm text-muted-foreground'>
                  …
                </span>
              ) : (
                <button
                  key={page}
                  type='button'
                  onClick={() => navigate({ ...filters, page })}
                  className={cn(
                    'size-10 rounded-xl border text-sm font-semibold transition',
                    page === result.page
                      ? 'border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                      : 'border-white/70 bg-white/55 text-foreground backdrop-blur-md hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10'
                  )}
                >
                  {page}
                </button>
              )
            )}
            <Button
              type='button'
              variant='outline'
              disabled={result.page >= result.lastPage}
              onClick={() => navigate({ ...filters, page: result.page + 1 })}
              className='h-10 rounded-xl border-white/70 bg-white/55 backdrop-blur-md dark:border-white/10 dark:bg-white/5'
            >
              <span className='hidden sm:inline'>Next</span>
              <ArrowRight className='size-4' />
            </Button>
          </div>
        ) : null}
      </div>

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent className='max-w-md p-5 lg:hidden'>
          <DialogHeader>
            <DialogTitle>Filter properties</DialogTitle>
            <DialogDescription>Refine the list by price, location, size and amenities.</DialogDescription>
          </DialogHeader>
          <FilterPanel
            draft={draft}
            setDraft={setDraft}
            types={types}
            categories={categories}
            features={features}
            cities={cities}
            activeCount={activeCount}
            onApply={applyDraft}
            onReset={resetAll}
            formId='mobile-filters'
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

function FilterPanel({
  draft,
  setDraft,
  types,
  categories,
  features,
  cities,
  activeCount,
  onApply,
  onReset,
  formId = 'property-filters'
}: {
  draft: PropertyFiltersState
  setDraft: React.Dispatch<React.SetStateAction<PropertyFiltersState>>
  types: PropertyType[]
  categories: Category[]
  features: Feature[]
  cities: City[]
  activeCount: number
  onApply: () => void
  onReset: () => void
  formId?: string
}) {
  const typeOptions = [
    { value: '', label: 'All' },
    ...types.map((type) => ({ value: type.code, label: type.code === 'rent' ? 'For Rent' : 'For Sale' }))
  ]

  const countryOptions = Array.from(
    new Map(
      cities
        .filter((city) => city.countryCode)
        .map((city) => [
          city.countryCode as string,
          { code: city.countryCode as string, name: city.countryName || (city.countryCode as string) }
        ])
    ).values()
  )
  const cityOptions = draft.country ? cities.filter((city) => city.countryCode === draft.country) : cities

  const pill = (active: boolean) =>
    cn(
      'rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
      active
        ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20'
        : 'border-white/60 bg-white/50 text-muted-foreground hover:text-foreground dark:border-white/10 dark:bg-white/5'
    )

  return (
    <form
      id={formId}
      onSubmit={(event) => {
        event.preventDefault()
        onApply()
      }}
      className='space-y-5'
    >
      <div className='flex items-center justify-between'>
        <h2 className='font-heading flex items-center gap-2 text-base font-semibold'>
          <SlidersHorizontal className='size-4 text-primary' />
          Refine search
        </h2>
        {activeCount > 0 ? (
          <span className='rounded-full bg-primary/12 px-2.5 py-0.5 text-[0.68rem] font-bold text-primary dark:bg-primary/25'>
            {activeCount} active
          </span>
        ) : null}
      </div>

      <div>
        <label htmlFor={`${formId}-keyword`} className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
          Keyword
        </label>
        <div className='relative'>
          <Search className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />
          <Input
            id={`${formId}-keyword`}
            value={draft.keyword}
            onChange={(event) => setDraft((prev) => ({ ...prev, keyword: event.target.value }))}
            placeholder='Address, city, property name…'
            className={cn(glassField, 'pl-9')}
          />
        </div>
      </div>

      <div>
        <span className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>Listing type</span>
        <div className='flex flex-wrap gap-1.5'>
          {typeOptions.map((option) => (
            <button
              key={option.value || 'all'}
              type='button'
              onClick={() => setDraft((prev) => ({ ...prev, type: option.value }))}
              className={pill(draft.type === option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className='grid grid-cols-1 gap-3'>
        <div>
          <label htmlFor={`${formId}-category`} className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
            Property type
          </label>
          <select
            id={`${formId}-category`}
            value={draft.category}
            onChange={(event) => setDraft((prev) => ({ ...prev, category: event.target.value }))}
            className={glassSelect}
          >
            <option value=''>Any property type</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name} ({category.propertiesCount})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${formId}-country`} className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
            Country
          </label>
          <select
            id={`${formId}-country`}
            value={draft.country}
            onChange={(event) => {
              const country = event.target.value
              setDraft((prev) => {
                const selectedCity = cities.find((city) => city.slug === prev.city)
                const keepCity = !country || selectedCity?.countryCode === country
                return { ...prev, country, city: keepCity ? prev.city : '' }
              })
            }}
            className={glassSelect}
          >
            <option value=''>Any country</option>
            {countryOptions.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${formId}-city`} className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
            City
          </label>
          <select
            id={`${formId}-city`}
            value={draft.city}
            onChange={(event) => setDraft((prev) => ({ ...prev, city: event.target.value }))}
            className={glassSelect}
          >
            <option value=''>Any city</option>
            {cityOptions.map((city) => (
              <option key={city.id} value={city.slug}>
                {city.name}
                {city.stateAbbreviation ? `, ${city.stateAbbreviation}` : ''} ({city.propertiesCount})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <span className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>Price range (USD)</span>
        <div className='grid grid-cols-2 gap-2.5'>
          <Input
            type='number'
            min={0}
            inputMode='numeric'
            placeholder='Min'
            aria-label='Minimum price'
            value={draft.minPrice}
            onChange={(event) => setDraft((prev) => ({ ...prev, minPrice: event.target.value }))}
            className={glassField}
          />
          <Input
            type='number'
            min={0}
            inputMode='numeric'
            placeholder='Max'
            aria-label='Maximum price'
            value={draft.maxPrice}
            onChange={(event) => setDraft((prev) => ({ ...prev, maxPrice: event.target.value }))}
            className={glassField}
          />
        </div>
      </div>

      <div>
        <span className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>Bedrooms</span>
        <div className='flex flex-wrap gap-1.5'>
          {['', '1', '2', '3', '4', '5'].map((value) => (
            <button
              key={value || 'any'}
              type='button'
              onClick={() => setDraft((prev) => ({ ...prev, bedrooms: value }))}
              className={pill(draft.bedrooms === value)}
            >
              {value ? `${value}+` : 'Any'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>Bathrooms</span>
        <div className='flex flex-wrap gap-1.5'>
          {['', '1', '2', '3', '4'].map((value) => (
            <button
              key={value || 'any'}
              type='button'
              onClick={() => setDraft((prev) => ({ ...prev, bathrooms: value }))}
              className={pill(draft.bathrooms === value)}
            >
              {value ? `${value}+` : 'Any'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>Amenities</span>
        <div className='grid max-h-52 grid-cols-1 gap-1.5 overflow-y-auto pr-1'>
          {features.map((feature) => {
            const checked = draft.features.includes(feature.slug)

            return (
              <label
                key={feature.id}
                className='glass-subtle flex cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition hover:bg-white/60 dark:border-white/10 dark:hover:bg-white/10'
              >
                <input
                  type='checkbox'
                  checked={checked}
                  onChange={() =>
                    setDraft((prev) => ({
                      ...prev,
                      features: checked ? prev.features.filter((item) => item !== feature.slug) : [...prev.features, feature.slug]
                    }))
                  }
                  className='size-4 rounded'
                  style={{ accentColor: 'var(--primary)' }}
                />
                {feature.name}
              </label>
            )
          })}
        </div>
      </div>

      <div className='flex gap-2 pt-1'>
        <Button type='submit' className='h-11 flex-1 rounded-xl font-semibold shadow-lg shadow-primary/25'>
          Apply filters
        </Button>
        <Button
          type='button'
          variant='outline'
          onClick={onReset}
          aria-label='Reset filters'
          className='h-11 rounded-xl border-white/70 bg-white/55 px-3.5 backdrop-blur-md dark:border-white/10 dark:bg-white/5'
        >
          Reset
        </Button>
      </div>
    </form>
  )
}

function PropertyRow({ property }: { property: PropertyCardType }) {
  const wishlist = useWishlist()
  const saved = wishlist.has(property.id)
  const image = mediaUrl(property.image || property.images?.[0]) ?? '/images/hero/hero-01.jpg'
  const location = [property.cityName, property.stateAbbreviation].filter(Boolean).join(', ') || property.address || 'United States'

  return (
    <article className='glass glass-hover flex flex-col gap-5 rounded-3xl p-3 sm:flex-row'>
      <div className='relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl bg-muted sm:aspect-auto sm:h-52 sm:w-72'>
        <Image
          src={image}
          alt={property.name}
          fill
          sizes='(max-width: 640px) 100vw, 288px'
          className='object-cover transition duration-700 hover:scale-105'
        />
        <span
          className={cn(
            'absolute top-3 left-3 rounded-full px-2.5 py-1 text-[0.66rem] font-bold tracking-wider text-white uppercase shadow-lg',
            property.typeCode === 'rent' ? 'bg-emerald-500/95' : 'bg-primary/95'
          )}
        >
          {typeLabel(property.typeCode)}
        </span>
        <button
          type='button'
          onClick={() => wishlist.toggle(property.id)}
          aria-label={saved ? 'Remove from saved' : 'Save property'}
          className={cn(
            'glass-dark absolute top-3 right-3 flex size-9 items-center justify-center rounded-full text-white transition hover:scale-110',
            saved && 'bg-rose-500 text-white'
          )}
        >
          <Heart className={cn('size-4', saved && 'fill-current')} />
        </button>
      </div>

      <div className='flex min-w-0 flex-1 flex-col px-2 pt-1 pb-2 sm:py-3 sm:pr-3'>
        <div className='flex items-start justify-between gap-4'>
          <div className='min-w-0'>
            <p className='flex items-center gap-1.5 text-xs font-medium text-muted-foreground'>
              <MapPin className='size-3.5 text-primary' />
              {location}
              {property.categoryName ? <span className='text-foreground/25'>•</span> : null}
              {property.categoryName}
            </p>
            <h3 className='font-heading mt-1.5 text-xl leading-snug font-semibold'>
              <Link href={`/properties/${property.slug}`} className='transition hover:text-primary'>
                {property.name}
              </Link>
            </h3>
          </div>
          <div className='shrink-0 text-right'>
            <p className='font-heading text-xl font-bold tracking-tight'>{formatPrice(property.price, property.period, property.currency)}</p>
            {property.label ? (
              <span className='mt-1 inline-block rounded-full bg-amber-400/20 px-2 py-0.5 text-[0.65rem] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300'>
                {property.label}
              </span>
            ) : null}
          </div>
        </div>

        <div className='mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground'>
          <span className='inline-flex items-center gap-1.5'>
            <BedDouble className='size-4 text-primary/80' />
            <strong className='font-semibold text-foreground'>{property.bedrooms ?? 0}</strong> beds
          </span>
          <span className='inline-flex items-center gap-1.5'>
            <Bath className='size-4 text-primary/80' />
            <strong className='font-semibold text-foreground'>{property.bathrooms ?? 0}</strong> baths
          </span>
          <span className='inline-flex items-center gap-1.5'>
            <Ruler className='size-4 text-primary/80' />
            <strong className='font-semibold text-foreground'>{property.square ? property.square.toLocaleString() : 0}</strong> {property.unit || 'sq ft'}
          </span>
          <span className='inline-flex items-center gap-1.5'>
            <Star className='size-4 fill-amber-400 text-amber-400' />
            <strong className='font-semibold text-foreground'>{(property.rating ?? 0) > 0 ? (property.rating ?? 0).toFixed(1) : 'New'}</strong>
            {property.reviewCount > 0 ? `(${property.reviewCount})` : ''}
          </span>
        </div>

        <div className='mt-auto flex flex-wrap items-center justify-between gap-3 pt-4'>
          <div className='flex items-center gap-2'>
            <Avatar className='size-8'>
              {property.authorAvatar ? <AvatarImage src={mediaUrl(property.authorAvatar) ?? property.authorAvatar} alt={property.authorName ?? ''} /> : null}
              <AvatarFallback className='bg-primary/15 text-[0.62rem] font-bold text-primary'>
                {initials(property.authorName)}
              </AvatarFallback>
            </Avatar>
            <span className='text-xs font-medium text-muted-foreground'>{property.authorName ?? 'OakTree Agent'}</span>
          </div>
          <Button asChild className='h-10 rounded-xl px-5 font-semibold shadow-lg shadow-primary/25'>
            <Link href={`/properties/${property.slug}`}>
              View details
              <ArrowRight className='size-4' />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  )
}

function buildPageList(current: number, last: number): (number | '…')[] {
  if (last <= 7) return Array.from({ length: last }, (_, index) => index + 1)

  const pages: (number | '…')[] = [1]

  if (current > 3) pages.push('…')

  for (let page = Math.max(2, current - 1); page <= Math.min(last - 1, current + 1); page++) pages.push(page)

  if (current < last - 2) pages.push('…')

  pages.push(last)

  return pages
}
