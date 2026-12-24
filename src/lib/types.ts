export type Role = 'ADMIN' | 'AGENT' | 'USER'

export interface PageResponse<T> {
  data: T[]
  page: number
  perPage: number
  total: number
  lastPage: number
  hasMore: boolean
}

export interface ApiMessage {
  message: string
}

export interface AuditMeta {
  createdAt?: string | null
  updatedAt?: string | null
  createdBy?: string | null
  updatedBy?: string | null
}

export interface City extends AuditMeta {
  id: number
  name: string
  slug: string
  imageUrl?: string | null
  stateId?: number | null
  stateName?: string | null
  stateAbbreviation?: string | null
  countryId?: number | null
  countryName?: string | null
  countryCode?: string | null
  latitude?: number | null
  longitude?: number | null
  propertiesCount: number
  featured: boolean
}

export interface PropertyType {
  id: number
  name: string
  code: string
  slug: string
  propertiesCount: number
}

export interface Category {
  id: number
  name: string
  slug: string
  description?: string | null
  icon?: string | null
  propertiesCount: number
}

export interface Feature {
  id: number
  name: string
  slug: string
  icon?: string | null
}

export interface Agent {
  id: number
  name: string
  username: string
  email: string
  phone?: string | null
  avatarUrl?: string | null
  description?: string | null
  featured: boolean
  propertiesCount: number
  roles?: string[]
  createdAt?: string | null
}

export interface Account {
  id: number
  firstName: string
  lastName: string
  name: string
  username: string
  email: string
  phone?: string | null
  avatarUrl?: string | null
  description?: string | null
  dob?: string | null
  featured: boolean
  credits: number
  enabled: boolean
  roles: string[]
  propertiesCount: number
  createdAt?: string | null
}

export interface PropertyCard {
  id: number
  name: string
  slug: string
  image?: string | null
  images?: string[]
  price: number
  currency?: string | null
  period?: string | null
  label?: string | null
  typeName?: string | null
  typeCode?: string | null
  categoryName?: string | null
  categorySlug?: string | null
  categoryId?: number | null
  cityId?: number | null
  typeId?: number | null
  cityName?: string | null
  citySlug?: string | null
  stateId?: number | null
  stateName?: string | null
  stateAbbreviation?: string | null
  countryId?: number | null
  countryName?: string | null
  countryCode?: string | null
  address?: string | null
  bedrooms?: number | null
  bathrooms?: number | null
  floors?: number | null
  square?: number | null
  unit?: string | null
  yearBuilt?: number | null
  rating?: number | null
  reviewCount: number
  featured: boolean
  canInvest: boolean
  published: boolean
  moderation: string
  authorId?: number | null
  authorName?: string | null
  authorUsername?: string | null
  authorAvatar?: string | null
  authorEmail?: string | null
  createdAt?: string | null
  updatedAt?: string | null
  createdBy?: string | null
  updatedBy?: string | null
}

export interface AdminPage {
  id: number
  slug: string
  title: string
  description?: string | null
  content?: string | null
  imageUrl?: string | null
  template: string
  published: boolean
  createdAt?: string | null
  updatedAt?: string | null
}

export interface PageUpsertPayload {
  title: string
  slug?: string
  description?: string
  content?: string
  imageUrl?: string
  template?: string
  published?: boolean
}

export type AdminSettings = Record<string, string>

export interface MediaFolder {
  id: number
  name: string
  slug: string
  filesCount: number
  createdAt?: string | null
}

export interface MediaFile {
  id: number
  name: string
  originalName: string
  url: string
  mimeType?: string | null
  extension?: string | null
  size: number
  folderId?: number | null
  folderName?: string | null
  createdAt?: string | null
  updatedAt?: string | null
}

export interface MediaLibrary {
  folders: MediaFolder[]
  files: MediaFile[]
  totalFiles: number
  totalFolders: number
}

export interface ActivityLog {
  id: number
  actorId?: number | null
  actorName?: string | null
  action: string
  description?: string | null
  createdAt?: string | null
}

export interface SystemInfo {
  appName: string
  appVersion: string
  javaVersion: string
  osName: string
  osVersion: string
  osArch: string
  processors: number
  memoryUsedMb: number
  memoryMaxMb: number
  uptimeSeconds: number
  dbProduct: string
  dbVersion: string
  serverTime: string
  apiBaseUrl: string
  corsOrigins: string
  jwtExpiryHours: number
  propertiesCount: number
  accountsCount: number
  pagesCount: number
  mediaFilesCount: number
  mediaFoldersCount: number
  mediaStorageMb: number
}

export interface CacheEntry {
  name: string
  entries: number
}

export interface CacheStats {
  caches: CacheEntry[]
  totalEntries: number
}

export interface Backup {
  name: string
  sizeBytes: number
  createdAt?: string | null
}

export interface Review {
  id: number
  accountId: number
  star: number
  service?: number | null
  value?: number | null
  location?: number | null
  cleanliness?: number | null
  content: string
  authorName: string
  authorAvatar?: string | null
  createdAt?: string | null
}

export interface PropertyDetail {
  id: number
  name: string
  slug: string
  description?: string | null
  content?: string | null
  space?: string | null
  images: string[]
  price: number
  currency?: string | null
  period?: string | null
  label?: string | null
  location?: string | null
  address?: string | null
  type?: PropertyType | null
  category?: Category | null
  city?: City | null
  bedrooms?: number | null
  bathrooms?: number | null
  floors?: number | null
  square?: number | null
  unit?: string | null
  yearBuilt?: number | null
  latitude?: number | null
  longitude?: number | null
  videoUrl?: string | null
  mapEmbed?: string | null
  featured: boolean
  canInvest: boolean
  published: boolean
  moderation: string
  rating?: number | null
  reviewCount: number
  viewCount: number
  author?: Agent | null
  features: Feature[]
  reviews: Review[]
  createdAt?: string | null
  updatedAt?: string | null
  createdBy?: string | null
  updatedBy?: string | null
}

export interface Currency extends AuditMeta {
  id: number
  code: string
  symbol: string
  prefixSymbol: boolean
  decimals: number
  sortOrder: number
  defaultCurrency: boolean
  exchangeRate: number
}

export interface CurrencyPayload {
  code: string
  symbol: string
  prefixSymbol?: boolean
  decimals?: number
  sortOrder?: number
  defaultCurrency?: boolean
  exchangeRate?: number
}

export interface PackagePlan {
  id: number
  name: string
  description?: string | null
  price: number
  currency: string
  credits: number
  discount?: number | null
  durationDays?: number | null
  defaultPackage: boolean
  featured: boolean
  features: string[]
}

export interface Testimonial {
  id: number
  name: string
  position?: string | null
  company?: string | null
  content: string
  avatarUrl?: string | null
  star: number
  sortOrder?: number | null
}

export interface PostCategory {
  id: number
  name: string
  slug: string
  postsCount: number
}

export interface PostCard {
  id: number
  title: string
  slug: string
  description?: string | null
  imageUrl?: string | null
  categoryName?: string | null
  categorySlug?: string | null
  authorName?: string | null
  authorAvatar?: string | null
  createdAt?: string | null
  featured: boolean
}

export interface PostDetail extends PostCard {
  content?: string | null
  category?: PostCategory | null
  authorDescription?: string | null
  related: PostCard[]
}

export interface PageContent {
  slug: string
  title: string
  description?: string | null
  content?: string | null
  imageUrl?: string | null
  template?: string | null
}

export interface DevelopmentPage {
  slug: string
  title: string
  description?: string | null
  imageUrl?: string | null
}

export interface SiteSettings {
  siteName: string
  tagline: string
  siteDescription: string
  primaryColor: string
  copyright: string
  address: string
  hotline: string
  email: string
  workingHours: string
  facebook?: string | null
  twitter?: string | null
  instagram?: string | null
  linkedin?: string | null
  youtube?: string | null
  aboutUs?: string | null
  aboutTitle?: string | null
  aboutImage?: string | null
  mapEmbed?: string | null
  heroEyebrow: string
  heroTitle: string
  heroSubtitle: string
  heroImage: string
  downloadTitle?: string | null
  downloadText?: string | null
  ctaTitle?: string | null
  ctaText?: string | null
  ctaImage?: string | null
}

export interface HeroData {
  eyebrow: string
  title: string
  subtitle: string
  image: string
  highlights: string[]
}

export interface StatsData {
  totalProperties: number
  propertiesForSale: number
  propertiesForRent: number
  totalAgents: number
  happyClients: number
  totalCities: number
  averageSalePrice: number
}

export interface StepData {
  number: string
  icon: string
  title: string
  description: string
}

export interface HomeData {
  hero: HeroData
  stats: StatsData
  featuredProperties: PropertyCard[]
  featuredCities: City[]
  featuredAgents: Agent[]
  testimonials: Testimonial[]
  packages: PackagePlan[]
  latestPosts: PostCard[]
  steps: StepData[]
  propertyTypes: PropertyType[]
  categories: Category[]
}

export interface AgentDetail {
  agent: Agent
  properties: PropertyCard[]
}

export interface CountryNode {
  id: number
  name: string
  code: string
  states: {
    id: number
    name: string
    abbreviation: string
    cities: {
      id: number
      name: string
      slug: string
      stateName?: string | null
      stateAbbreviation?: string | null
    }[]
  }[]
}

export interface LocationTree {
  countries: CountryNode[]
}

export interface AdminCountry extends AuditMeta {
  id: number
  name: string
  nationality?: string | null
  code?: string | null
  dialCode?: string | null
  featured: boolean
  statesCount: number
  citiesCount: number
}

export interface AdminState extends AuditMeta {
  id: number
  name: string
  abbreviation?: string | null
  countryId?: number | null
  countryName?: string | null
  countryCode?: string | null
  citiesCount: number
  propertiesCount: number
}

export interface AdminCity extends AuditMeta {
  id: number
  name: string
  slug: string
  stateId?: number | null
  stateName?: string | null
  stateAbbreviation?: string | null
  countryId?: number | null
  countryName?: string | null
  countryCode?: string | null
  latitude?: number | null
  longitude?: number | null
  imageUrl?: string | null
  featured: boolean
  propertiesCount: number
}

export interface CountryPayload {
  name: string
  nationality?: string
  code?: string
  dialCode?: string
  featured?: boolean
}

export interface StatePayload {
  name: string
  abbreviation?: string
  countryId: number
}

export interface CityPayload {
  name: string
  slug?: string
  stateId: number
  latitude?: number | null
  longitude?: number | null
  imageUrl?: string
  featured?: boolean
}

export interface Transaction {
  id: number
  packageName: string
  amount: number
  credits: number
  status: string
  createdAt: string
}

export interface Consultation {
  id: number
  name: string
  email: string
  phone?: string | null
  subject?: string | null
  message: string
  propertyId?: number | null
  propertyName?: string | null
  agentId?: number | null
  agentName?: string | null
  createdAt?: string | null
}

export interface ContactMessage {
  id: number
  name: string
  email: string
  phone?: string | null
  subject?: string | null
  content?: string | null
  status: string
  createdAt?: string | null
}

export interface NewsletterSubscriber {
  id: number
  email: string
  createdAt?: string | null
}

export interface AdminStats {
  totalProperties: number
  pendingProperties: number
  approvedProperties: number
  rejectedProperties: number
  propertiesForSale: number
  propertiesForRent: number
  totalAccounts: number
  totalAgents: number
  totalUsers: number
  totalPosts: number
  totalReviews: number
  totalConsultations: number
  totalMessages: number
  totalSubscribers: number
  pendingList: PropertyCard[]
}

export interface AuthResponse {
  token: string
  tokenType: string
  account: Account
}

export interface RegisterPayload {
  firstName: string
  lastName: string
  username: string
  email: string
  password: string
  confirmPassword: string
  phone?: string
}

export interface PropertyPayload {
  name: string
  description: string
  content?: string
  space?: string
  categoryId: number
  typeId: number
  countryId?: number
  stateId?: number
  cityId: number
  address: string
  location?: string
  price: number
  currency?: string
  period?: string
  bedrooms?: number
  bathrooms?: number
  floors?: number
  square?: number
  yearBuilt?: number
  latitude?: number | null
  longitude?: number | null
  label?: string
  videoUrl?: string
  mapEmbed?: string
  images?: string[]
  featureSlugs?: string[]
  featured?: boolean
  canInvest?: boolean
  published?: boolean
}

export interface ReviewPayload {
  star: number
  service?: number
  value?: number
  location?: number
  cleanliness?: number
  content: string
}
