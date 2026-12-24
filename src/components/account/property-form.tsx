'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  FolderOpen,
  ImagePlus,
  Info,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Upload,
  X
} from 'lucide-react'

import { formatBytes } from '@/components/dashboard/ui'
import { useAuth } from '@/components/providers/auth-provider'
import { useToast } from '@/components/providers/toast-provider'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch, getApiErrorMessage, mediaUrl } from '@/lib/api'
import { PROPERTY_LABELS, SAMPLE_GALLERY, glassField, glassSelect, glassTextarea } from '@/lib/styles'
import type {
  Category,
  Currency,
  Feature,
  LocationTree,
  MediaFile,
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
  countryId: string
  stateId: string
  cityId: string
  address: string
  location: string
  price: string
  currency: string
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
  countryId: '',
  stateId: '',
  cityId: '',
  address: '',
  location: '',
  price: '',
  currency: 'USD',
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
  const [currencies, setCurrencies] = useState<Currency[]>([])
  const [tree, setTree] = useState<LocationTree | null>(null)
  const [imageInput, setImageInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [showSamples, setShowSamples] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [libraryFiles, setLibraryFiles] = useState<MediaFile[]>([])
  const [libraryLoading, setLibraryLoading] = useState(false)
  const [libraryError, setLibraryError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)

    try {
      const [typeList, categoryList, featureList, locationTree, currencyList, detail] = await Promise.all([
        apiFetch<PropertyType[]>('/api/property-types'),
        apiFetch<Category[]>('/api/categories'),
        apiFetch<Feature[]>('/api/features'),
        apiFetch<LocationTree>('/api/locations/tree'),
        apiFetch<Currency[]>('/api/currencies', { cache: 'no-store' }).catch(() => [] as Currency[]),
        isEdit ? apiFetch<PropertyDetail>(`/api/account/properties/${propertyId}`, { cache: 'no-store' }) : Promise.resolve(null)
      ])

      setTypes(typeList ?? [])
      setCategories(categoryList ?? [])
      setFeatures(featureList ?? [])
      setTree(locationTree ?? null)
      setCurrencies(currencyList ?? [])

      if (detail) {
        let countryId = detail.city?.countryId ? String(detail.city.countryId) : ''
        let stateId = detail.city?.stateId ? String(detail.city.stateId) : ''
        if ((!countryId || !stateId) && locationTree && detail.city?.id) {
          for (const country of locationTree.countries) {
            for (const state of country.states) {
              if (state.cities.some((city) => city.id === detail.city?.id)) {
                countryId = countryId || String(country.id)
                stateId = stateId || String(state.id)
              }
            }
          }
        }
        setForm({
          name: detail.name ?? '',
          description: detail.description ?? '',
          content: detail.content ?? '',
          space: detail.space ?? '',
          categoryId: detail.category?.id ? String(detail.category.id) : '',
          typeId: detail.type?.id ? String(detail.type.id) : '',
          countryId,
          stateId,
          cityId: detail.city?.id ? String(detail.city.id) : '',
          address: detail.address ?? '',
          location: detail.location ?? '',
          price: detail.price !== undefined && detail.price !== null ? String(detail.price) : '',
          currency: detail.currency || 'USD',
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
      } else {
        const defaultCurrency =
          (currencyList ?? []).find((currency) => currency.defaultCurrency)?.code ||
          (currencyList ?? [])[0]?.code ||
          'USD'
        setForm({ ...EMPTY_FORM, currency: defaultCurrency })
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

  const formStates = useMemo(
    () => tree?.countries.find((country) => String(country.id) === form.countryId)?.states ?? [],
    [tree, form.countryId]
  )
  const formCities = useMemo(
    () => formStates.find((state) => String(state.id) === form.stateId)?.cities ?? [],
    [formStates, form.stateId]
  )
  const currencyOptions = useMemo(() => {
    const codes = currencies.map((currency) => currency.code)
    if (form.currency && !codes.includes(form.currency)) codes.push(form.currency)
    return codes.length ? codes : ['USD']
  }, [currencies, form.currency])

  function handleCountryChange(value: string) {
    setForm((prev) => ({ ...prev, countryId: value, stateId: '', cityId: '' }))
  }

  function handleStateChange(value: string) {
    setForm((prev) => ({ ...prev, stateId: value, cityId: '' }))
  }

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
    addImages([url])
  }

  function addImages(urls: string[]) {
    setForm((prev) => {
      const next = [...prev.images]
      for (const raw of urls) {
        const trimmed = raw.trim()
        if (trimmed && !next.includes(trimmed)) next.push(trimmed)
      }
      return next.length === prev.images.length ? prev : { ...prev, images: next }
    })
  }

  function removeImage(url: string) {
    setForm((prev) => ({ ...prev, images: prev.images.filter((item) => item !== url) }))
  }

  function addTypedImage() {
    if (!imageInput.trim()) return
    addImage(imageInput)
    setImageInput('')
  }

  async function uploadImages(fileList: FileList | null) {
    const files = Array.from(fileList ?? []).filter((file) => file.type.startsWith('image/'))
    if (files.length === 0) {
      toast('Choose one or more image files to upload.', 'error')
      return
    }
    setUploading(true)
    try {
      const body = new FormData()
      for (const file of files) body.append('files', file)
      const uploaded = await apiFetch<MediaFile[]>('/api/media/upload', { method: 'POST', body })
      const urls = (uploaded ?? []).map((file) => mediaUrl(file.url)).filter((url): url is string => Boolean(url))
      addImages(urls)
      toast(`${urls.length} image${urls.length === 1 ? '' : 's'} uploaded and added to the gallery.`)
    } catch (err) {
      toast(getApiErrorMessage(err), 'error')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function openLibrary() {
    setLibraryOpen(true)
    setLibraryLoading(true)
    setLibraryError(null)
    try {
      const files = await apiFetch<MediaFile[]>('/api/media/files?type=image', { cache: 'no-store' })
      setLibraryFiles(files ?? [])
    } catch (err) {
      setLibraryError(getApiErrorMessage(err))
    } finally {
      setLibraryLoading(false)
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSubmitError(null)

    if (!form.categoryId || !form.typeId || !form.countryId || !form.stateId || !form.cityId) {
      setSubmitError('Please choose a category, listing type, country, state and city.')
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
      countryId: Number(form.countryId),
      stateId: Number(form.stateId),
      cityId: Number(form.cityId),
      address: form.address.trim(),
      location: form.location.trim() || undefined,
      price,
      currency: form.currency,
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
          <Info className='mt-0.5 size-4 shrink-0 text-primary' />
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

      <SectionCard title='Location' description='Where is the property? Country, state and city are saved with the listing and drive public location filters.'>
        <div className='grid gap-4 sm:grid-cols-3'>
          <div>
            <FieldLabel htmlFor='prop-country'>Country</FieldLabel>
            <select
              id='prop-country'
              required
              value={form.countryId}
              onChange={(event) => handleCountryChange(event.target.value)}
              className={glassSelect}
            >
              <option value=''>Select country</option>
              {(tree?.countries ?? []).map((country) => (
                <option key={country.id} value={country.id}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel htmlFor='prop-state'>State</FieldLabel>
            <select
              id='prop-state'
              required
              disabled={!form.countryId}
              value={form.stateId}
              onChange={(event) => handleStateChange(event.target.value)}
              className={glassSelect}
            >
              <option value=''>{form.countryId ? 'Select state' : 'Choose a country first'}</option>
              {formStates.map((state) => (
                <option key={state.id} value={state.id}>
                  {state.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel htmlFor='prop-city'>City</FieldLabel>
            <select
              id='prop-city'
              required
              disabled={!form.stateId}
              value={form.cityId}
              onChange={(event) => update('cityId', event.target.value)}
              className={glassSelect}
            >
              <option value=''>{form.stateId ? 'Select city' : 'Choose a state first'}</option>
              {formCities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className='mt-4 grid gap-4 sm:grid-cols-2'>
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
            <FieldLabel htmlFor='prop-price'>Price ({form.currency})</FieldLabel>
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
          <div>
            <FieldLabel htmlFor='prop-currency'>Currency</FieldLabel>
            <select
              id='prop-currency'
              value={form.currency}
              onChange={(event) => update('currency', event.target.value)}
              className={glassSelect}
            >
              {currencyOptions.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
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

      <SectionCard
        title='Gallery'
        description='Upload photos, pick from the media library, or paste an image URL. The first image becomes the cover.'
      >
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
        </div>

        <div className='mt-3 flex flex-wrap items-center gap-2'>
          <input
            ref={fileInputRef}
            type='file'
            accept='image/*'
            multiple
            className='hidden'
            onChange={(event) => uploadImages(event.target.files)}
          />
          <Button
            type='button'
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className='h-10 rounded-xl px-4 font-semibold shadow-md shadow-primary/20'
          >
            {uploading ? <Loader2 className='size-4 animate-spin' /> : <Upload className='size-4' />}
            {uploading ? 'Uploading…' : 'Upload images'}
          </Button>
          <Button type='button' variant='outline' onClick={openLibrary} className='h-10 rounded-xl px-4'>
            <FolderOpen className='size-4' />
            Media library
          </Button>
          <Button
            type='button'
            variant='ghost'
            onClick={() => setShowSamples((value) => !value)}
            className='h-10 rounded-xl'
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
                <Image
                  src={mediaUrl(src) ?? src}
                  alt={`Listing image ${index + 1}`}
                  fill
                  sizes='200px'
                  unoptimized={src.startsWith('http')}
                  className='object-cover'
                />
                {index === 0 ? (
                  <span className='absolute top-2 left-2 rounded-full bg-[#04180f]/70 px-2 py-0.5 text-[0.6rem] font-bold tracking-wider text-white uppercase backdrop-blur'>
                    Cover
                  </span>
                ) : null}
                <button
                  type='button'
                  onClick={() => removeImage(src)}
                  aria-label={`Remove image ${index + 1}`}
                  className='absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-[#04180f]/70 text-white backdrop-blur transition hover:bg-rose-600'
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

      <Dialog open={libraryOpen} onOpenChange={setLibraryOpen}>
        <DialogContent className='glass-strong max-w-4xl rounded-3xl'>
          <DialogHeader>
            <DialogTitle>Media library</DialogTitle>
            <DialogDescription>
              Choose uploaded images to add to this listing. Images already in the gallery are highlighted — click to toggle.
            </DialogDescription>
          </DialogHeader>

          {libraryLoading ? (
            <div className='grid grid-cols-3 gap-2.5 sm:grid-cols-5'>
              {Array.from({ length: 10 }).map((_, index) => (
                <Skeleton key={index} className='aspect-[4/3] w-full rounded-xl' />
              ))}
            </div>
          ) : libraryError ? (
            <div className='rounded-xl border border-rose-500/25 bg-rose-500/8 p-4 text-sm text-rose-700 dark:text-rose-300'>
              {libraryError}
            </div>
          ) : libraryFiles.length === 0 ? (
            <div className='glass-subtle rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground dark:border-white/10'>
              No images are in the media library yet. Use “Upload images” to add some.
            </div>
          ) : (
            <div className='grid max-h-[52vh] grid-cols-3 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-5'>
              {libraryFiles.map((file) => {
                const url = mediaUrl(file.url) ?? file.url
                const selected = form.images.includes(url)
                return (
                  <button
                    key={file.id}
                    type='button'
                    onClick={() => (selected ? removeImage(url) : addImage(url))}
                    aria-pressed={selected}
                    title={`${file.originalName} · ${formatBytes(file.size)}`}
                    className={cn(
                      'group relative aspect-[4/3] overflow-hidden rounded-xl ring-2 transition',
                      selected ? 'ring-primary' : 'ring-transparent hover:ring-primary/40'
                    )}
                  >
                    <Image src={url} alt={file.originalName} fill sizes='180px' unoptimized className='object-cover' />
                    {selected ? (
                      <span className='absolute inset-0 flex items-center justify-center bg-primary/45 text-primary-foreground'>
                        <Check className='size-5' />
                      </span>
                    ) : null}
                    <span className='absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-1.5 pt-4 pb-1 text-left text-[0.62rem] font-medium text-white opacity-0 transition group-hover:opacity-100'>
                      {file.originalName}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          <DialogFooter>
            <span className='mr-auto self-center text-xs text-muted-foreground'>
              {form.images.length} image{form.images.length === 1 ? '' : 's'} in this listing
            </span>
            <Button type='button' onClick={() => setLibraryOpen(false)} className='rounded-xl'>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  )
}
