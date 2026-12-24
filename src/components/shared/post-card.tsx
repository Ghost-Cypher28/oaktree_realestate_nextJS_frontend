import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CalendarDays } from 'lucide-react'

import { mediaUrl } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { PostCard as PostCardType } from '@/lib/types'

export function PostCard({ post }: { post: PostCardType }) {
  return (
    <article className='glass glass-hover group flex h-full flex-col overflow-hidden rounded-3xl'>
      <Link href={`/news/${post.slug}`} className='relative m-2 block aspect-[16/10] overflow-hidden rounded-[1.15rem] bg-muted'>
        {post.imageUrl ? (
          <Image
            src={mediaUrl(post.imageUrl) ?? post.imageUrl}
            alt={post.title}
            fill
            sizes='(max-width: 768px) 100vw, 33vw'
            className='object-cover transition-transform duration-700 group-hover:scale-[1.06]'
          />
        ) : null}
        {post.categoryName ? (
          <span className='glass-dark absolute top-3 left-3 rounded-full px-3 py-1 text-[0.66rem] font-bold tracking-wider text-white uppercase'>
            {post.categoryName}
          </span>
        ) : null}
      </Link>

      <div className='flex flex-1 flex-col px-5 pt-2 pb-5'>
        <div className='flex items-center gap-2 text-xs text-muted-foreground'>
          <CalendarDays className='size-3.5 text-primary' />
          {formatDate(post.createdAt)}
          {post.authorName ? (
            <>
              <span className='text-foreground/25'>•</span>
              <span className='truncate'>{post.authorName}</span>
            </>
          ) : null}
        </div>
        <h3 className='font-heading mt-2 line-clamp-2 text-lg leading-snug font-semibold tracking-tight'>
          <Link href={`/news/${post.slug}`} className='transition hover:text-primary'>
            {post.title}
          </Link>
        </h3>
        <p className='mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground'>{post.description}</p>
        <Link
          href={`/news/${post.slug}`}
          className='mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-primary transition group-hover:gap-2.5'
        >
          Read article
          <ArrowRight className='size-4' />
        </Link>
      </div>
    </article>
  )
}
