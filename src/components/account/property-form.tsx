'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ImagePlus,
  Info,
  Plus,
  Save,
  Sparkles,
  X
} from 'lucide-react'

import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage } from '@/lib/api'
import { PROPERTY_LABELS, SAMPLE_GALLERY, glassField, glassSelect, glassTextarea } from '@/lib/styles'
import type {
  Category,
  Feature,
  LocationTree,
  PropertyDetail,
  PropertyPayload,
  PropertyType
} from '@/lib/types'
import { cn } from '@/lib/utils'

const PERIODS = [
  { value: 'day', label: 'Per day' },
  { value: 'week', label: 'Per week' },
  { value: 'month', label: 'Per month' },
  { value: 'year', label: 'Per year' }
] as const

interface FormState {
  name: string
  description: string
  content: string
  space: string
  categoryId: string
  typeId: string
  cityId: string
  address: string
  location: string
  price: string
  period: string
  bedrooms: string
  bathrooms: string
  floors: string
  square: string
  yearBuilt: string
  latitude: string
  longitude: string
  label: string
  videoUrl: string
  mapEmbed: string
  canInvest: boolean
  featured: boolean
  published: boolean
  featureSlugs: string[]
  images: string[]
}

const EMPTY_FORM: FormState = {
  name: '',
  description: '',
  content: '',
  space: '',
  categoryId: '',
  typeId: '',
  cityId: '',
  address: '',
  location: '',
  price: '',
  period: 'month',
  bedrooms: '',
  bathrooms: '',
  floors: '',
  square: '',
  yearBuilt: '',
  latitude: '',
  longitude: '',
  label: '',
  videoUrl: '',
  mapEmbed: '',
  canInvest: false,
  featured: false,
  published: true,
  featureSlugs: [],
  images: []
}

function toOptionalInt(value: string): number | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? Math.trunc(parsed) : undefined
}

function toOptionalFloat(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

function FieldLabel({ htmlFor, children, hint }: { htmlFor?: string; children: React.ReactNode; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className='mb-1.5 block text-[0.7rem] font-bold tracking-wider text-muted-foreground uppercase'>
      {children}
      {hint ? <span className='ml-1 font-normal tracking-normal normal-case'>{hint}</span> : null}
    </label>
  )
}

function SectionCard({
  title,
  description,
  children
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className='glass rounded-3xl p-5 sm:p-6'>
      <div className='mb-5'>
        <h2 className='font-heading text-lg font-semibold'>{title}</h2>
        {description ? <p className='mt-1 text-xs leading-relaxed text-muted-foreground'>{description}</p> : null}
      </div>
      {children}
    </section>
  )
}

export function PropertyForm({ propertyId }: { propertyId?: number }) {
  const isEdit = typeof propertyId === 'number'
  const router = useRouter()
  const { user, isAdmin, refresh } = useAuth()
  const { toast } = useToast()

  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [types, setTypes] = useState<PropertyType[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [features, setFeatures] = useState<Feature[]>([])
  const [tree, setTree] = useState<LocationTree | null>(null)
  const [imageInput, setImageInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [showSamples, setShowSamples] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)

    try {
      const [typeList, categoryList, featureList, locationTree, detail] = await Promise.all([
        apiFetch<PropertyType[]>('/api/property-types'),
        apiFetch<Category[]>('/api/categories'),
        apiFetch<Feature[]>('/api/features'),
        apiFetch<LocationTree>('/api/locations/tree'),
        isEdit ? apiFetch<PropertyDetail>(`/api/account/properties/${propertyId}`, { cache: 'no-store' }) : Promise.resolve(null)
      ])

      setTypes(typeList ?? [])
      setCategories(categoryList ?? [])
      setFeatures(featureList ?? [])
      setTree(locationTree ?? null)

      if (detail) {
        setForm({
          name: detail.name ?? '',
          description: detail.description ?? '',
          content: detail.content ?? '',
          space: detail.space ?? '',
          categoryId: detail.category?.id ? String(detail.category.id) : '',
          typeId: detail.type?.id ? String(detail.type.id) : '',
          cityId: detail.city?.id ? String(detail.city.id) : '',
          address: detail.address ?? '',
          location: detail.location ?? '',
          price: detail.price !== undefined && detail.price !== null ? String(detail.price) : '',
          period: detail.period || 'month',
          bedrooms: detail.bedrooms !== undefined && detail.bedrooms !== null ? String(detail.bedrooms) : '',
          bathrooms: detail.bathrooms !== undefined && detail.bathrooms !== null ? String(detail.bathrooms) : '',
          floors: detail.floors !== undefined && detail.floors !== null ? String(detail.floors) : '',
          square: detail.square !== undefined && detail.square !== null ? String(detail.square) : '',
          yearBuilt: detail.yearBuilt !== undefined && detail.yearBuilt !== null ? String(detail.yearBuilt) : '',
          latitude: detail.latitude !== undefined && detail.latitude !== null ? String(detail.latitude) : '',
          longitude: detail.longitude !== undefined && detail.longitude !== null ? String(detail.longitude) : '',
          label: detail.label ?? '',
          videoUrl: detail.videoUrl ?? '',
          mapEmbed: detail.mapEmbed ?? '',
          canInvest: Boolean(detail.canInvest),
          featured: Boolean(detail.featured),
          published: detail.published !== false,
          featureSlugs: (detail.features ?? []).map((feature) => feature.slug),
          images: detail.images ?? []
        })
      }
    } catch (err) {
      setLoadError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [isEdit, propertyId])

  useEffect(() => {
    load()
  }, [load])

  const selectedType = useMemo(() => types.find((type) => String(type.id) === form.typeId), [types, form.typeId])
  const isRent = selectedType?.code === 'rent' || selectedType?.slug === 'rent'

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleTypeChange(value: string) {
    setForm((prev) => ({
      ...prev,
      typeId: value,
      period: prev.period || 'month'
    }))
  }

  function toggleFeature(slug: string) {
    setForm((prev) => ({
      ...prev,
      featureSlugs: prev.featureSlugs.includes(slug)
        ? prev.featureSlugs.filter((item) => item !== slug)
        : [...prev.featureSlugs, slug]
    }))
  }

  function addImage(url: string) {
    const trimmed = url.trim()
    if (!trimmed) return
    setForm((prev) => (prev.images.includes(trimmed) ? prev : { ...prev, images: [...prev.images, trimmed] }))
  }

  function removeImage(url: string) {
    setForm((prev) => ({ ...prev, images: prev.images.filter((item) => item !== url) }))
  }

  function addTypedImage() {
    if (!imageInput.trim()) return
    addImage(imageInput)
    setImageInput('')
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSubmitError(null)

    if (!form.categoryId || !form.typeId || !form.cityId) {
      setSubmitError('Please choose a category, listing type and city.')
      return
    }

    const price = Number(form.price)
    if (!Number.isFinite(price) || price < 0) {
      setSubmitError('Please enter a valid price.')
      return
    }

    const payload: PropertyPayload = {
      name: form.name.trim(),
      description: form.description.trim(),
      content: form.content.trim() || undefined,
      space: form.space.trim() || undefined,
      categoryId: Number(form.categoryId),
      typeId: Number(form.typeId),
      cityId: Number(form.cityId),
      address: form.address.trim(),
      location: form.location.trim() || undefined,
      price,
      period: isRent ? form.period || 'month' : undefined,
      bedrooms: toOptionalInt(form.bedrooms),
      bathrooms: toOptionalInt(form.bathrooms),
      floors: toOptionalInt(form.floors),
      square: toOptionalInt(form.square),
      yearBuilt: toOptionalInt(form.yearBuilt),
      latitude: toOptionalFloat(form.latitude),
      longitude: toOptionalFloat(form.longitude),
      label: form.label || undefined,
      videoUrl: form.videoUrl.trim() || undefined,
      mapEmbed: form.mapEmbed.trim() || undefined,
      images: form.images,
      featureSlugs: form.featureSlugs,
      canInvest: form.canInvest
    }

    if (isAdmin) {
      payload.featured = form.featured
      payload.published = form.published
    }

    setSaving(true)

    try {
      if (isEdit) {
        await apiFetch(`/api/account/properties/${propertyId}`, { method: 'PUT', body: payload })
        toast('Property updated successfully.')
      } else {
        await apiFetch('/api/account/properties', { method: 'POST', body: payload })
        toast(
          isAdmin ? 'Property published.' : 'Property submitted — it will go live once an admin approves it.'
        )
      }

      await refresh()
      router.push('/account/properties')
      router.refresh()
    } catch (err) {
      setSubmitError(getApiErrorMessage(err))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className='space-y-4'>
        <Skeleton className='h-20 w-full rounded-3xl' />
        <Skeleton className='h-64 w-full rounded-3xl' />
        <Skeleton className='h-56 w-full rounded-3xl' />
        <Skeleton className='h-40 w-full rounded-3xl' />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className='glass rounded-3xl border border-rose-500/25 p-6'>
        <h1 className='font-heading text-xl font-semibold text-rose-700 dark:text-rose-300'>
          Unable to load {isEdit ? 'this property' : 'the listing form'}
        </h1>
        <p className='mt-2 text-sm text-muted-foreground'>{loadError}</p>
        <div className='mt-5 flex gap-2'>
          <Button variant='outline' onClick={load} className='rounded-xl'>
            Try again
          </Button>
          <Button asChild variant='ghost' className='rounded-xl'>
            <Link href='/account/properties'>Back to my properties</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <Link
            href='/account/properties'
            className='inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-primary'
          >
            <ArrowLeft className='size-3.5' />
            Back to my properties
          </Link>
          <h1 className='font-heading mt-2 text-2xl font-semibold tracking-tight sm:text-3xl'>
            {isEdit ? 'Edit property' : 'Add a new property'}
          </h1>
          <p className='mt-1.5 text-sm text-muted-foreground'>
            {isEdit
              ? 'Update the details below and save your changes.'
              : 'Fill in the essentials — you can refine the listing at any time.'}
          </p>
        </div>
        <div className='flex shrink-0 items-center gap-2'>
          <Button asChild variant='outline' type='button' className='h-11 rounded-xl'>
            <Link href='/account/properties'>Cancel</Link>
          </Button>
          <Button type='submit' disabled={saving} className='h-11 rounded-xl px-6 font-semibold shadow-lg shadow-primary/25'>
            <Save className='size-4' />
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Publish property'}
          </Button>
        </div>
      </div>

      {isAdmin ? (
        <div className='glass-subtle flex items-start gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3 text-xs leading-relaxed text-emerald-800 dark:text-emerald-200'>
          <Sparkles className='mt-0.5 size-4 shrink-0' />
          <span>You are signed in as an administrator: listings you save are approved immediately and skip the moderation queue.</span>
        </div>
      ) : (
        <div className='glass-subtle flex items-start gap-2.5 rounded-2xl border border-primary/25 bg-primary/6 px-4 py-3 text-xs leading-relaxed text-foreground/85'>
          <Info className='mt-0.5 size-4 shrink-0 text-primary dark:text-[#a9bcff]' />
          <span>
            {isEdit ? 'Saving changes sends the listing back to review.' : 'Publishing a new listing uses 1 credit.'}{' '}
            An admin reviews every submission before it appears publicly. You have{' '}
            <strong className='font-semibold'>{user?.credits ?? 0}</strong> credit{user?.credits === 1 ? '' : 's'} available.
          </span>
        </div>
      )}

      {submitError ? (
        <div className='flex items-start gap-2.5 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300'>
          <AlertCircle className='mt-0.5 size-4.5 shrink-0' />
          <span>{submitError}</span>
        </div>
      ) : null}

      <SectionCard title='Basic information' description='Give buyers a clear first impression of the property.'>
        <div className='space-y-4'>
          <div>
            <FieldLabel htmlFor='prop-name'>Property title</FieldLabel>
            <Input
              id='prop-name'
              required
              maxLength={180}
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              placeholder='e.g. Sunlit 3-bedroom villa with garden'
              className={glassField}
            />
          </div>

          <div className='grid gap-4 sm:grid-cols-3'>
            <div>
              <FieldLabel htmlFor='prop-category'>Category</FieldLabel>
              <select
                id='prop-category'
                required
                value={form.categoryId}
                onChange={(event) => update('categoryId', event.target.value)}
                className={glassSelect}
              >
                <option value=''>Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel htmlFor='prop-type'>Listing type</FieldLabel>
              <select
                id='prop-type'
                required
                value={form.typeId}
                onChange={(event) => handleTypeChange(event.target.value)}
                className={glassSelect}
              >
                <option value=''>For sale or rent?</option>
                {types.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel htmlFor='prop-label'>Badge label</FieldLabel>
              <select
                id='prop-label'
                value={form.label}
                onChange={(event) => update('label', event.target.value)}
                className={glassSelect}
              >
                <option value=''>No label</option>
                {PROPERTY_LABELS.map((label) => (
                  <option key={label} value={label}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <FieldLabel htmlFor='prop-description'>Short description</FieldLabel>
            <textarea
              id='prop-description'
              required
              rows={3}
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
              placeholder='Summarise what makes this home special in a sentence or two.'
              className={glassTextarea}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard title='Location' description='Where is the property? City drives the public location filters.'>
        <div className='grid gap-4 sm:grid-cols-2'>
          <div>
            <FieldLabel htmlFor='prop-city'>City</FieldLabel>
            <select
              id='prop-city'
              required
              value={form.cityId}
              onChange={(event) => update('cityId', event.target.value)}
              className={glassSelect}
            >
              <option value=''>Select city</option>
              {(tree?.countries ?? []).map((country) =>
                country.states.map((state) => (
                  <optgroup key={`${country.id}-${state.id}`} label={`${country.name} — ${state.name}`}>
                    {state.cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </optgroup>
                ))
              )}
            </select>
          </div>
          <div>
            <FieldLabel htmlFor='prop-address'>Street address</FieldLabel>
            <Input
              id='prop-address'
              required
              value={form.address}
              onChange={(event) => update('address', event.target.value)}
              placeholder='123 Oak Street, Victoria'
              className={glassField}
            />
          </div>
          <div>
            <FieldLabel htmlFor='prop-location' hint='(optional)'>
              Neighbourhood / area label
            </FieldLabel>
            <Input
              id='prop-location'
              value={form.location}
              onChange={(event) => update('location', event.target.value)}
              placeholder='e.g. Inner West'
              className={glassField}
            />
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <FieldLabel htmlFor='prop-lat' hint='(optional)'>
                Latitude
              </FieldLabel>
              <Input
                id='prop-lat'
                type='number'
                step='any'
                min={-90}
                max={90}
                value={form.latitude}
                onChange={(event) => update('latitude', event.target.value)}
                placeholder='-37.8136'
                className={glassField}
              />
            </div>
            <div>
              <FieldLabel htmlFor='prop-lng' hint='(optional)'>
                Longitude
              </FieldLabel>
              <Input
                id='prop-lng'
                type='number'
                step='any'
                min={-180}
                max={180}
                value={form.longitude}
                onChange={(event) => update('longitude', event.target.value)}
                placeholder='144.9631'
                className={glassField}
              />
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title='Pricing & property details' description='Buyers filter by price, size and room count.'>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <div>
            <FieldLabel htmlFor='prop-price'>Price (USD)</FieldLabel>
            <Input
              id='prop-price'
              type='number'
              required
              min={0}
              step='any'
              value={form.price}
              onChange={(event) => update('price', event.target.value)}
              placeholder='589000'
              className={glassField}
            />
          </div>
          {isRent ? (
            <div>
              <FieldLabel htmlFor='prop-period'>Billing period</FieldLabel>
              <select
                id='prop-period'
                value={form.period}
                onChange={(event) => update('period', event.target.value)}
                className={glassSelect}
              >
                {PERIODS.map((period) => (
                  <option key={period.value} value={period.value}>
                    {period.label}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <FieldLabel htmlFor='prop-year'>Year built</FieldLabel>
              <Input
                id='prop-year'
                type='number'
                min={1800}
                max={2100}
                value={form.yearBuilt}
                onChange={(event) => update('yearBuilt', event.target.value)}
                placeholder='2018'
                className={glassField}
              />
            </div>
          )}
          <div>
            <FieldLabel htmlFor='prop-bedrooms'>Bedrooms</FieldLabel>
            <Input
              id='prop-bedrooms'
              type='number'
              min={0}
              value={form.bedrooms}
              onChange={(event) => update('bedrooms', event.target.value)}
              placeholder='3'
              className={glassField}
            />
          </div>
          <div>
            <FieldLabel htmlFor='prop-bathrooms'>Bathrooms</FieldLabel>
            <Input
              id='prop-bathrooms'
              type='number'
              min={0}
              value={form.bathrooms}
              onChange={(event) => update('bathrooms', event.target.value)}
              placeholder='2'
              className={glassField}
            />
          </div>
          <div>
            <FieldLabel htmlFor='prop-floors'>Floors</FieldLabel>
            <Input
              id='prop-floors'
              type='number'
              min={0}
              value={form.floors}
              onChange={(event) => update('floors', event.target.value)}
              placeholder='2'
              className={glassField}
            />
          </div>
          <div>
            <FieldLabel htmlFor='prop-square'>Area (sq ft)</FieldLabel>
            <Input
              id='prop-square'
              type='number'
              min={0}
              value={form.square}
              onChange={(event) => update('square', event.target.value)}
              placeholder='1850'
              className={glassField}
            />
          </div>
          {isRent ? (
            <div>
              <FieldLabel htmlFor='prop-year-rent'>Year built</FieldLabel>
              <Input
                id='prop-year-rent'
                type='number'
                min={1800}
                max={2100}
                value={form.yearBuilt}
                onChange={(event) => update('yearBuilt', event.target.value)}
                placeholder='2018'
                className={glassField}
              />
            </div>
          ) : null}
        </div>

        <label className='glass-subtle mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 dark:border-white/10'>
          <input
            type='checkbox'
            checked={form.canInvest}
            onChange={(event) => update('canInvest', event.target.checked)}
            className='mt-0.5 size-4 accent-primary'
          />
          <span>
            <span className='block text-sm font-semibold'>Open to investors</span>
            <span className='mt-0.5 block text-xs leading-relaxed text-muted-foreground'>
              Mark this listing as an investment opportunity so it appears when buyers filter for investable homes.
            </span>
          </span>
        </label>
      </SectionCard>

      <SectionCard title='Amenities & features' description='Select everything this property offers.'>
        {features.length === 0 ? (
          <p className='text-sm text-muted-foreground'>No features are configured on the server yet.</p>
        ) : (
          <div className='grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3'>
            {features.map((feature) => {
              const checked = form.featureSlugs.includes(feature.slug)

              return (
                <button
                  key={feature.id}
                  type='button'
                  onClick={() => toggleFeature(feature.slug)}
                  aria-pressed={checked}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-sm font-medium transition',
                    checked
                      ? 'border-primary/50 bg-primary/10 text-foreground shadow-sm'
                      : 'glass-subtle border-transparent text-foreground/75 hover:bg-white/70 dark:hover:bg-white/10'
                  )}
                >
                  <span
                    className={cn(
                      'flex size-5 shrink-0 items-center justify-center rounded-md border transition',
                      checked ? 'border-primary bg-primary text-primary-foreground' : 'border-foreground/25'
                    )}
                  >
                    {checked ? <Check className='size-3.5' /> : null}
                  </span>
                  {feature.name}
                </button>
              )
            })}
          </div>
        )}
      </SectionCard>

      <SectionCard title='Gallery' description='Add image URLs, or pick from the bundled sample gallery.'>
        <div className='flex flex-col gap-2 sm:flex-row'>
          <Input
            value={imageInput}
            onChange={(event) => setImageInput(event.target.value)}
            placeholder='https://example.com/photo.jpg or /images/properties/prop-01.jpg'
            className={cn(glassField, 'flex-1')}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                addTypedImage()
              }
            }}
          />
          <Button type='button' variant='outline' onClick={addTypedImage} className='h-11 rounded-xl'>
            <Plus className='size-4' />
            Add image
          </Button>
          <Button
            type='button'
            variant='ghost'
            onClick={() => setShowSamples((value) => !value)}
            className='h-11 rounded-xl'
            aria-expanded={showSamples}
          >
            <ImagePlus className='size-4' />
            {showSamples ? 'Hide samples' : 'Sample gallery'}
          </Button>
        </div>

        {showSamples ? (
          <div className='glass-subtle mt-4 rounded-2xl border p-3 dark:border-white/10'>
            <p className='mb-2.5 text-xs text-muted-foreground'>
              Click a photo to add or remove it from this listing. Images already selected are highlighted.
            </p>
            <div className='grid max-h-64 grid-cols-4 gap-2 overflow-y-auto pr-1 sm:grid-cols-7'>
              {SAMPLE_GALLERY.map((src) => {
                const selected = form.images.includes(src)

                return (
                  <button
                    key={src}
                    type='button'
                    onClick={() => (selected ? removeImage(src) : addImage(src))}
                    aria-pressed={selected}
                    aria-label={selected ? `Remove ${src}` : `Add ${src}`}
                    className={cn(
                      'relative aspect-[4/3] overflow-hidden rounded-lg ring-2 transition',
                      selected ? 'ring-primary' : 'ring-transparent hover:ring-primary/40'
                    )}
                  >
                    <Image src={src} alt='' fill sizes='120px' className='object-cover' />
                    {selected ? (
                      <span className='absolute inset-0 flex items-center justify-center bg-primary/45 text-primary-foreground'>
                        <Check className='size-5' />
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}

        {form.images.length === 0 ? (
          <p className='glass-subtle mt-4 rounded-2xl border border-dashed px-4 py-6 text-center text-xs text-muted-foreground dark:border-white/10'>
            No images added yet. The first image becomes the listing cover photo.
          </p>
        ) : (
          <div className='mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4'>
            {form.images.map((src, index) => (
              <div key={src} className='glass-subtle group relative aspect-[4/3] overflow-hidden rounded-2xl border dark:border-white/10'>
                <Image src={src} alt={`Listing image ${index + 1}`} fill sizes='200px' className='object-cover' />
                {index === 0 ? (
                  <span className='absolute top-2 left-2 rounded-full bg-[#0b1020]/70 px-2 py-0.5 text-[0.6rem] font-bold tracking-wider text-white uppercase backdrop-blur'>
                    Cover
                  </span>
                ) : null}
                <button
                  type='button'
                  onClick={() => removeImage(src)}
                  aria-label={`Remove image ${index + 1}`}
                  className='absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-[#0b1020]/70 text-white backdrop-blur transition hover:bg-rose-600'
                >
                  <X className='size-3.5' />
                </button>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title='Story, space & media' description='Longer descriptions are shown on the property detail page.'>
        <div className='space-y-4'>
          <div>
            <FieldLabel htmlFor='prop-content' hint='(optional)'>
              Full description
            </FieldLabel>
            <textarea
              id='prop-content'
              rows={6}
              value={form.content}
              onChange={(event) => update('content', event.target.value)}
              placeholder='Tell the story of the home. Separate paragraphs with a blank line.'
              className={glassTextarea}
            />
          </div>
          <div>
            <FieldLabel htmlFor='prop-space' hint='(optional)'>
              The space
            </FieldLabel>
            <textarea
              id='prop-space'
              rows={3}
              value={form.space}
              onChange={(event) => update('space', event.target.value)}
              placeholder='Describe the layout, outdoor areas and what makes the space work.'
              className={glassTextarea}
            />
          </div>
          <div className='grid gap-4 sm:grid-cols-2'>
            <div>
              <FieldLabel htmlFor='prop-video' hint='(optional)'>
                Video URL
              </FieldLabel>
              <Input
                id='prop-video'
                type='url'
                value={form.videoUrl}
                onChange={(event) => update('videoUrl', event.target.value)}
                placeholder='https://www.youtube.com/embed/…'
                className={glassField}
              />
            </div>
            <div>
              <FieldLabel htmlFor='prop-map' hint='(optional)'>
                Map embed URL
              </FieldLabel>
              <Input
                id='prop-map'
                value={form.mapEmbed}
                onChange={(event) => update('mapEmbed', event.target.value)}
                placeholder='Leave blank to auto-generate from address'
                className={glassField}
              />
            </div>
          </div>
        </div>
      </SectionCard>

      {isAdmin ? (
        <SectionCard title='Publishing (admin)' description='Control visibility and promotion for this listing.'>
          <div className='grid gap-3 sm:grid-cols-2'>
            <label className='glass-subtle flex cursor-pointer items-start gap-3 rounded-2xl border p-4 dark:border-white/10'>
              <input
                type='checkbox'
                checked={form.featured}
                onChange={(event) => update('featured', event.target.checked)}
                className='mt-0.5 size-4 accent-primary'
              />
              <span>
                <span className='block text-sm font-semibold'>Featured listing</span>
                <span className='mt-0.5 block text-xs text-muted-foreground'>Highlight this property on the homepage.</span>
              </span>
            </label>
            <label className='glass-subtle flex cursor-pointer items-start gap-3 rounded-2xl border p-4 dark:border-white/10'>
              <input
                type='checkbox'
                checked={form.published}
                onChange={(event) => update('published', event.target.checked)}
                className='mt-0.5 size-4 accent-primary'
              />
              <span>
                <span className='block text-sm font-semibold'>Published</span>
                <span className='mt-0.5 block text-xs text-muted-foreground'>Uncheck to hide from the public site.</span>
              </span>
            </label>
          </div>
        </SectionCard>
      ) : null}

      <div className='glass sticky bottom-4 z-10 flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center sm:justify-between'>
        <p className='px-1 text-xs text-muted-foreground'>
          {isEdit ? 'Your changes take effect right after saving.' : 'You can edit every field after publishing.'}
        </p>
        <div className='flex items-center justify-end gap-2'>
          <Button asChild variant='outline' type='button' className='h-11 rounded-xl'>
            <Link href='/account/properties'>Cancel</Link>
          </Button>
          <Button type='submit' disabled={saving} className='h-11 rounded-xl px-6 font-semibold shadow-lg shadow-primary/25'>
            <Save className='size-4' />
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Publish property'}
          </Button>
        </div>
      </div>
    </form>
  )
}
