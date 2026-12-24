'use client'

import { useParams } from 'next/navigation'

import { PageForm } from '@/components/admin/page-form'

export default function EditPage() {
  const params = useParams<{ id: string }>()
  const id = Number(params?.id)

  if (!Number.isFinite(id) || id <= 0) {
    return <p className='text-sm text-muted-foreground'>Invalid page id.</p>
  }

  return <PageForm pageId={id} />
}
