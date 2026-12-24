import Image from 'next/image'

import { PageHero } from '@/components/shared/page-hero'
import { ProseContent } from '@/components/shared/prose-content'
import { mediaUrl, serverGet } from '@/lib/api'
import type { PageContent } from '@/lib/types'

export async function LegalPage({
  slug,
  fallbackTitle,
  eyebrow,
  description
}: {
  slug: string
  fallbackTitle: string
  eyebrow: string
  description?: string
}) {
  const page = await serverGet<PageContent>(`/api/pages/${slug}`)

  return (
    <>
      <PageHero
        eyebrow={eyebrow}
        title={page?.title || fallbackTitle}
        description={page?.description || description}
        crumbs={[{ label: page?.title || fallbackTitle }]}
      />

      <div className='mx-auto max-w-4xl px-4 pb-4 sm:px-6 lg:px-8'>
        <article className='glass overflow-hidden rounded-[2rem] p-2 shadow-xl'>
          {page?.imageUrl ? (
            <div className='relative mx-2 mt-2 aspect-[16/6] overflow-hidden rounded-[1.5rem]'>
              <Image src={mediaUrl(page.imageUrl) ?? page.imageUrl} alt={page.title} fill sizes='(max-width: 896px) 100vw, 896px' className='object-cover' />
            </div>
          ) : null}
          <div className='p-6 sm:p-10'>
            <p className='mb-6 text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
              Last updated · December 2026
            </p>
            {page?.content ? (
              <ProseContent content={page.content} />
            ) : (
              <p className='text-sm text-muted-foreground'>
                This page is being prepared. Please contact us if you need details in the meantime.
              </p>
            )}
          </div>
        </article>
      </div>
    </>
  )
}
