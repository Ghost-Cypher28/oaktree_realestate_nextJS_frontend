import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarDays, Clock } from 'lucide-react'

import { NewsletterForm } from '@/components/shared/newsletter-form'
import { PostCard } from '@/components/shared/post-card'
import { ProseContent, splitParagraphs } from '@/components/shared/prose-content'
import { SectionHeading } from '@/components/shared/section-heading'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { mediaUrl, serverGet } from '@/lib/api'
import { formatDate, initials } from '@/lib/format'
import type { PostDetail } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Article'
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await serverGet<PostDetail>(`/api/blog/posts/${encodeURIComponent(slug)}`)

  if (!post) notFound()

  const paragraphs = splitParagraphs(post.content)
  const wordCount = paragraphs.join(' ').split(/\s+/).length
  const readMinutes = Math.max(1, Math.round(wordCount / 200))

  return (
    <>
      <section className='relative isolate overflow-hidden pt-10 pb-28 sm:pt-14 sm:pb-32'>
        <div className='pointer-events-none absolute inset-0 -z-10'>
          <div className='absolute -top-24 right-[10%] size-80 rounded-full bg-primary/15 blur-3xl' />
          <div className='absolute top-24 left-[4%] size-56 rounded-full bg-[#3fd68f]/10 blur-3xl' />
        </div>
        <div className='mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8'>
          <nav aria-label='Breadcrumb' className='glass-subtle mx-auto inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground'>
            <Link href='/' className='transition hover:text-primary'>
              Home
            </Link>
            <span className='text-foreground/30'>/</span>
            <Link href='/news' className='transition hover:text-primary'>
              News
            </Link>
            {post.category ? (
              <>
                <span className='text-foreground/30'>/</span>
                <Link href={`/news?category=${post.category.slug}`} className='transition hover:text-primary'>
                  {post.category.name}
                </Link>
              </>
            ) : null}
          </nav>

          <div className='mt-6 flex flex-wrap items-center justify-center gap-2'>
            {post.category ? (
              <span className='rounded-full bg-primary/12 px-3 py-1 text-[0.68rem] font-bold tracking-wider text-primary uppercase dark:bg-primary/25'>
                {post.category.name}
              </span>
            ) : null}
            {post.featured ? (
              <span className='rounded-full bg-amber-400/20 px-3 py-1 text-[0.68rem] font-bold tracking-wider text-amber-700 uppercase dark:text-amber-300'>
                Editor&apos;s pick
              </span>
            ) : null}
          </div>

          <h1 className='font-heading mt-4 text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl lg:text-5xl'>
            {post.title}
          </h1>
          {post.description ? (
            <p className='mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg'>
              {post.description}
            </p>
          ) : null}

          <div className='mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground'>
            <span className='inline-flex items-center gap-2'>
              <Avatar className='size-7'>
                {post.authorAvatar ? <AvatarImage src={mediaUrl(post.authorAvatar) ?? post.authorAvatar} alt={post.authorName ?? ''} /> : null}
                <AvatarFallback className='bg-primary/15 text-[0.6rem] font-bold text-primary'>
                  {initials(post.authorName)}
                </AvatarFallback>
              </Avatar>
              <span className='font-semibold text-foreground'>{post.authorName ?? 'OakTree Estates'}</span>
            </span>
            <span className='inline-flex items-center gap-1.5'>
              <CalendarDays className='size-4 text-primary' />
              {formatDate(post.createdAt)}
            </span>
            <span className='inline-flex items-center gap-1.5'>
              <Clock className='size-4 text-primary' />
              {readMinutes} min read
            </span>
          </div>
        </div>
      </section>

      <div className='mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'>
        <div className='glass relative z-10 -mt-20 overflow-hidden rounded-[2rem] p-2 shadow-2xl'>
          <div className='relative aspect-[16/8] overflow-hidden rounded-[1.6rem] bg-muted'>
            {post.imageUrl ? (
              <Image src={mediaUrl(post.imageUrl) ?? post.imageUrl} alt={post.title} fill priority sizes='(max-width: 1152px) 100vw, 1152px' className='object-cover' />
            ) : null}
          </div>
        </div>

        <div className='mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]'>
          <article className='glass rounded-3xl p-6 sm:p-10'>
            <ProseContent content={post.content} />
            {paragraphs.length === 0 ? (
              <p className='text-sm text-muted-foreground'>This article does not have any content yet.</p>
            ) : null}
            <div className='mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-foreground/10 pt-6'>
              <Link
                href='/news'
                className='inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:gap-3'
              >
                <ArrowLeft className='size-4' />
                Back to all articles
              </Link>
              {post.category ? (
                <Link
                  href={`/news?category=${post.category.slug}`}
                  className='glass-subtle rounded-full border px-3.5 py-1.5 text-xs font-semibold transition hover:text-primary dark:border-white/10'
                >
                  More in {post.category.name}
                </Link>
              ) : null}
            </div>
          </article>

          <aside className='space-y-6 lg:sticky lg:top-24 lg:self-start'>
            <div className='glass rounded-3xl p-6'>
              <p className='text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase'>Written by</p>
              <div className='mt-4 flex items-center gap-3'>
                <Avatar className='size-14 ring-2 ring-white/70 dark:ring-white/10'>
                  {post.authorAvatar ? <AvatarImage src={mediaUrl(post.authorAvatar) ?? post.authorAvatar} alt={post.authorName ?? ''} /> : null}
                  <AvatarFallback className='font-heading bg-primary/15 text-base font-bold text-primary'>
                    {initials(post.authorName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className='font-heading font-semibold'>{post.authorName}</p>
                  <p className='text-xs text-muted-foreground'>OakTree Estates editorial</p>
                </div>
              </div>
              {post.authorDescription ? (
                <p className='mt-4 text-sm leading-relaxed text-muted-foreground'>{post.authorDescription}</p>
              ) : null}
            </div>

            <div className='glass rounded-3xl p-6'>
              <p className='text-[0.68rem] font-bold tracking-[0.18em] text-primary uppercase'>
                The OakTree letter
              </p>
              <h3 className='font-heading mt-2 text-xl font-semibold'>Fresh listings in your inbox</h3>
              <p className='mt-2 text-sm leading-relaxed text-muted-foreground'>
                Join our newsletter for new homes, market notes and neighbourhood guides.
              </p>
              <NewsletterForm className='mt-4 flex-col' />
            </div>
          </aside>
        </div>

        {post.related && post.related.length > 0 ? (
          <section className='mt-16'>
            <SectionHeading eyebrow='Keep reading' title='Related articles' />
            <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
              {post.related.map((related) => (
                <PostCard key={related.id} post={related} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  )
}
