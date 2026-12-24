import Link from 'next/link'

import { PropertyForm } from '@/components/account/property-form'

export const dynamic = 'force-dynamic'

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const propertyId = Number(id)

  if (!Number.isInteger(propertyId) || propertyId <= 0) {
    return (
      <div className='glass rounded-3xl p-8 text-center'>
        <h1 className='font-heading text-2xl font-semibold'>Invalid property</h1>
        <p className='mt-2 text-sm text-muted-foreground'>The property identifier in this link is not valid.</p>
        <Link
          href='/account/properties'
          className='mt-5 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25'
        >
          Back to my properties
        </Link>
      </div>
    )
  }

  return <PropertyForm propertyId={propertyId} />
}
