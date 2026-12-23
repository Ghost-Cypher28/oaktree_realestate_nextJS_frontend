export const glassField =
  'h-11 rounded-xl border-white/70 bg-white/65 shadow-xs backdrop-blur-md placeholder:text-muted-foreground/70 focus-visible:border-primary/60 focus-visible:ring-primary/20 dark:border-white/10 dark:bg-white/5'

export const glassTextarea =
  'min-h-28 rounded-xl border-white/70 bg-white/65 shadow-xs backdrop-blur-md placeholder:text-muted-foreground/70 focus-visible:border-primary/60 focus-visible:ring-primary/20 dark:border-white/10 dark:bg-white/5'

export const glassSelect =
  'glass-select h-11 w-full rounded-xl border border-white/70 bg-white/65 px-3.5 text-sm text-foreground shadow-xs outline-none backdrop-blur-md transition focus:border-primary/60 focus:ring-3 focus:ring-primary/20 dark:border-white/10 dark:bg-white/5'

export const primaryButton =
  'h-11 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-primary/35 active:translate-y-0'

export const outlineButton =
  'h-11 rounded-xl border-white/70 bg-white/60 px-6 text-sm font-semibold backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/80 dark:border-white/12 dark:bg-white/5 dark:hover:bg-white/10'

export const PROPERTY_LABELS = ['New', 'Open house', 'Price drop', 'Luxury', 'Featured'] as const

export const SAMPLE_GALLERY = Array.from({ length: 28 }, (_, index) => {
  const number = String(index + 1).padStart(2, '0')
  return `/images/properties/prop-${number}.jpg`
})

export const AVATAR_PRESETS = Array.from({ length: 10 }, (_, index) => {
  const number = String(index + 1).padStart(2, '0')
  return `/images/agents/agent-${number}.jpg`
})
