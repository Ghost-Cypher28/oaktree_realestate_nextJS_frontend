import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, FileText } from 'lucide-react'

import { DevelopmentPage } from '@/components/developments/development-page'
import { PageHero } from '@/components/shared/page-hero'
import { ProseContent } from '@/components/shared/prose-content'
import { Button } from '@/components/ui/button'
import { mediaUrl, serverGet } from '@/lib/api'
import { FALLBACK_SETTINGS } from '@/lib/site-config'
import type { PageContent, SiteSettings } from '@/lib/types'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const page = await serverGet<PageContent>(`/api/pages/${encodeURIComponent(slug)}`)

  if (!page) return { title: 'Page not found' }

  return {
    title: page.title,
    description: page.description ?? undefined
  }
}

export default async function PublicCmsPage({ params }: Params) {
  const { slug } = await params
  const page = await serverGet<PageContent>(`/api/pages/${encodeURIComponent(slug)}`)

  if (!page) notFound()

  if (page.template?.trim().toLowerCase() === 'development') {
    const settings = await serverGet<SiteSettings>('/api/site-settings')

    return <DevelopmentPage page={page} siteName={settings?.siteName || FALLBACK_SETTINGS.siteName} />
  }

  const cover = mediaUrl(page.imageUrl)

  return (
    <>
      <PageHero
        eyebrow='OakTree Estates'
        title={page.title}
        description={page.description ?? undefined}
        crumbs={[{ label: page.title }]}
      />

      <div className='mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8'>
        <article className='glass overflow-hidden rounded-[2rem]'>
          {cover ? (
            <div className='relative aspect-[16/7] w-full overflow-hidden'>
              <Image
                src={cover}
                alt={page.title}
                fill
                sizes='(max-width: 896px) 100vw, 896px'
                className='object-cover'
                unoptimized={cover.startsWith('http')}
              />
            </div>
          ) : null}

          <div className='p-6 sm:p-10'>
            {page.content ? (
              <ProseContent content={page.content} />
            ) : (
              <div className='flex flex-col items-center py-8 text-center'>
                <span className='flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary'>
                  <FileText className='size-6' />
                </span>
                <h2 className='font-heading mt-4 text-xl font-semibold'>Content coming soon</h2>
                <p className='mt-2 max-w-md text-sm leading-relaxed text-muted-foreground'>
                  This page has been published but does not have any body content yet. Check back shortly.
                </p>
              </div>
            )}
          </div>
        </article>

        <div className='glass mt-6 flex flex-col items-center justify-between gap-4 rounded-3xl p-6 text-center sm:flex-row sm:text-left'>
          <div>
            <h2 className='font-heading text-lg font-semibold'>Looking for your next home?</h2>
            <p className='mt-0.5 text-sm text-muted-foreground'>Browse curated listings or talk with a local agent today.</p>
          </div>
          <div className='flex shrink-0 flex-wrap justify-center gap-2'>
            <Button asChild className='h-10 rounded-xl px-5 font-semibold shadow-lg shadow-primary/25'>
              <Link href='/properties'>
                Explore properties
                <ArrowRight className='size-4' />
              </Link>
            </Button>
            <Button
              asChild
              variant='outline'
              className='h-10 rounded-xl border-white/70 bg-white/55 px-5 font-semibold backdrop-blur-md dark:border-white/10 dark:bg-white/5'
            >
              <Link href='/contact'>Contact us</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
