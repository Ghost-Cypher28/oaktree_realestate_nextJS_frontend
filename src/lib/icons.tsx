import {
  Bath,
  BedDouble,
  Building,
  Building2,
  Car,
  CircleCheck,
  Dumbbell,
  Flame,
  House,
  KeyRound,
  Landmark,
  Layers3,
  PawPrint,
  Ruler,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Trees,
  Users,
  WashingMachine,
  Waves,
  Wifi,
  Wind,
  type LucideIcon
} from 'lucide-react'

const FEATURE_ICONS: Record<string, LucideIcon> = {
  wifi: Wifi,
  parking: Car,
  'swimming-pool': Waves,
  balcony: Building2,
  garden: Trees,
  security: ShieldCheck,
  'fitness-center': Dumbbell,
  'air-conditioning': Wind,
  'central-heating': Flame,
  'laundry-room': WashingMachine,
  'pets-allow': PawPrint,
  'spa-massage': Sparkles
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  apartment: Building2,
  villa: Landmark,
  condo: Building,
  house: House,
  land: Trees,
  'commercial-property': Store
}

const STEP_ICONS: Record<string, LucideIcon> = {
  search: Search,
  users: Users,
  key: KeyRound
}

export function FeatureIcon({ slug, className }: { slug?: string | null; className?: string }) {
  const Icon = (slug && FEATURE_ICONS[slug]) || CircleCheck

  return <Icon className={className} aria-hidden='true' />
}

export function CategoryIcon({ slug, className }: { slug?: string | null; className?: string }) {
  const Icon = (slug && CATEGORY_ICONS[slug]) || Building2

  return <Icon className={className} aria-hidden='true' />
}

export function StepIcon({ name, className }: { name?: string | null; className?: string }) {
  const Icon = (name && STEP_ICONS[name]) || Search

  return <Icon className={className} aria-hidden='true' />
}

export const specIcons = {
  beds: BedDouble,
  baths: Bath,
  area: Ruler,
  floors: Layers3
}
