import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Newspaper, Search } from 'lucide-react'

import { EmptyState } from '@/components/shared/empty-state'
import { PageHero } from '@/components/shared/page-hero'
import { PostCard } from '@/components/shared/post-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { buildQuery, serverGet } from '@/lib/api'
import { glassField } from '@/lib/styles'
import type { PageResponse, PostCard as PostCardType, PostCategory } from '@/lib/types'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'News & insights',
  description: 'Practical guidance on buying, selling, architecture, design and the property market.'
}

type SearchParams = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '')
}

export default async function NewsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams
  const category = first(sp.category)
  const keyword = first(sp.keyword).trim()
  const pageParam = Number.parseInt(first(sp.page), 10)
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1
  const perPage = 6

  const [result, categories] = await Promise.all([
    serverGet<PageResponse<PostCardType>>(
      `/api/blog/posts?${buildQuery({ category: category || undefined, keyword: keyword || undefined, page, perPage })}`
    ),
    serverGet<PostCategory[]>('/api/blog/categories')
  ])

  const posts = result ?? { data: [], page, perPage, total: 0, lastPage: 1, hasMore: false }
  const cats = categories ?? []

  const hrefForCategory = (slug: string) =>
    `/news?${buildQuery({ category: slug || undefined, keyword: keyword || undefined })}`

  const hrefForPage = (nextPage: number) =>
    `/news?${buildQuery({ category: category || undefined, keyword: keyword || undefined, page: nextPage > 1 ? nextPage : undefined })}`

  const pageNumbers = Array.from({ length: posts.lastPage }, (_, index) => index + 1)

  return (
    <>
      <PageHero
        eyebrow='News & insights'
        title='Ideas for smarter property decisions'
        description='Market notes, design inspiration and practical guides from the OakTree Estates team.'
        crumbs={[{ label: 'News' }]}
      />

      <div className='mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8'>
        <div className='glass mb-7 flex flex-col gap-4 rounded-3xl p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between'>
          <div className='no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1'>
            <Link
              href={hrefForCategory('')}
              className={cn(
                'shrink-0 rounded-xl px-3.5 py-2 text-sm font-semibold transition',
                !category ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25' : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'
              )}
            >
              All stories
            </Link>
            {cats.map((cat) => (
              <Link
                key={cat.id}
                href={hrefForCategory(cat.slug)}
                className={cn(
                  'shrink-0 rounded-xl px-3.5 py-2 text-sm font-semibold transition',
                  category === cat.slug
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                    : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'
                )}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <form action='/news' method='get' className='flex w-full items-center gap-2 lg:w-80'>
            {category ? <input type='hidden' name='category' value={category} /> : null}
            <div className='relative flex-1'>
              <Search className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />
              <Input
                name='keyword'
                defaultValue={keyword}
                placeholder='Search articles…'
                aria-label='Search articles'
                className={cn(glassField, 'pl-9')}
              />
            </div>
            <Button type='submit' className='h-11 rounded-xl px-4 font-semibold shadow-lg shadow-primary/25'>
              Search
            </Button>
          </form>
        </div>

        {keyword || category ? (
          <p className='mb-5 text-sm text-muted-foreground'>
            {posts.total} {posts.total === 1 ? 'article' : 'articles'} found
            {keyword ? (
              <>
                {' '}
                for “<span className='font-semibold text-foreground'>{keyword}</span>”
              </>
            ) : null}
            <Link href='/news' className='ml-3 font-semibold text-primary underline-offset-4 hover:underline dark:text-[#a9bcff]'>
              Clear filters
            </Link>
          </p>
        ) : null}

        {posts.data.length === 0 ? (
          <EmptyState
            icon={<Newspaper className='size-7' />}
            title='No articles found'
            description='Try another keyword or explore all of our stories instead.'
            action={
              <Button asChild className='h-11 rounded-xl px-6 font-semibold'>
                <Link href='/news'>View all articles</Link>
              </Button>
            }
          />
        ) : (
          <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {posts.data.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}

        {posts.lastPage > 1 ? (
          <div className='mt-10 flex items-center justify-center gap-2'>
            {posts.page > 1 ? (
              <Link
                href={hrefForPage(posts.page - 1)}
                className='glass-subtle inline-flex h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-semibold transition hover:bg-white/70 dark:border-white/10 dark:hover:bg-white/10'
              >
                <ArrowLeft className='size-4' />
                Previous
              </Link>
            ) : null}
            {pageNumbers.map((number) => (
              <Link
                key={number}
                href={hrefForPage(number)}
                className={cn(
                  'flex size-10 items-center justify-center rounded-xl border text-sm font-semibold transition',
                  number === posts.page
                    ? 'border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                    : 'border-white/70 bg-white/55 backdrop-blur-md hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10'
                )}
              >
                {number}
              </Link>
            ))}
            {posts.page < posts.lastPage ? (
              <Link
                href={hrefForPage(posts.page + 1)}
                className='glass-subtle inline-flex h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-semibold transition hover:bg-white/70 dark:border-white/10 dark:hover:bg-white/10'
              >
                Next
                <ArrowRight className='size-4' />
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </>
  )
}
