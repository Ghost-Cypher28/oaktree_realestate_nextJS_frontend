import type { Metadata } from 'next'

import { PropertyBrowser } from '@/components/properties/property-browser'
import { PageHero } from '@/components/shared/page-hero'
import { serverGet } from '@/lib/api'
import { filtersToApiQuery, parseSearchParams } from '@/lib/property-search'
import type { Category, City, Feature, PageResponse, PropertyCard, PropertyType } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Properties for sale & rent',
  description: 'Search curated homes for sale and rent by city, price, bedrooms, amenities and more.'
}

type SearchParams = Record<string, string | string[] | undefined>

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams
  const filters = parseSearchParams(sp)
  const query = filtersToApiQuery(filters)
  const key = JSON.stringify(filters)

  const [result, types, categories, features, cities] = await Promise.all([
    serverGet<PageResponse<PropertyCard>>(`/api/properties?${query}`),
    serverGet<PropertyType[]>('/api/property-types'),
    serverGet<Category[]>('/api/categories'),
    serverGet<Feature[]>('/api/features'),
    serverGet<City[]>('/api/locations/cities')
  ])

  return (
    <>
      <PageHero
        eyebrow='Property search'
        title='Find a place that fits the way you live'
        description='Filter hundreds of curated homes for sale and rent. Every listing is reviewed before it goes live.'
        crumbs={[{ label: 'Properties' }]}
      />
      <div className='mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8'>
        <PropertyBrowser
          key={key}
          filters={filters}
          result={
            result ?? {
              data: [],
              page: filters.page,
              perPage: filters.perPage,
              total: 0,
              lastPage: 1,
              hasMore: false
            }
          }
          types={types ?? []}
          categories={categories ?? []}
          features={features ?? []}
          cities={cities ?? []}
        />
      </div>
    </>
  )
}
