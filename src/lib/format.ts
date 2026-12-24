export function formatPrice(price: number, period?: string | null, currency?: string | null): string {
  const code = (currency || 'USD').trim().toUpperCase() || 'USD'
  let formatted: string

  try {
    formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 0
    }).format(price ?? 0)
  } catch {
    formatted = `${code} ${formatNumber(price ?? 0)}`
  }

  if (!period) return formatted

  const suffix: Record<string, string> = {
    day: '/day',
    week: '/week',
    month: '/month',
    year: '/year'
  }

  return `${formatted}${suffix[period] ?? `/${period}`}`
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value ?? 0)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value ?? 0)
}

export function formatDate(value?: string | null, opts?: Intl.DateTimeFormatOptions): string {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat('en-US', opts ?? { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

export function formatRelative(value?: string | null): string {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  const diffMs = Date.now() - date.getTime()
  const minutes = Math.round(diffMs / 60000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.round(minutes / 60)

  if (hours < 24) return `${hours}h ago`

  const days = Math.round(hours / 24)

  if (days < 30) return `${days}d ago`

  return formatDate(value)
}

export function initials(name?: string | null): string {
  if (!name) return 'OT'

  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function periodLabel(period?: string | null): string {
  switch (period) {
    case 'day':
      return 'per day'
    case 'week':
      return 'per week'
    case 'month':
      return 'per month'
    case 'year':
      return 'per year'
    default:
      return period ?? ''
  }
}

export function moderationLabel(value: string): string {
  switch (value) {
    case 'approved':
      return 'Approved'
    case 'rejected':
      return 'Rejected'
    case 'pending':
      return 'Pending review'
    default:
      return value
  }
}

export function typeLabel(code?: string | null): string {
  if (code === 'rent') return 'For Rent'
  if (code === 'sale') return 'For Sale'
  return code ?? 'Listing'
}
