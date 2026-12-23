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

export interface City {
  id: number
  name: string
  slug: string
  imageUrl?: string | null
  stateName?: string | null
  stateAbbreviation?: string | null
  countryName?: string | null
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
  stateName?: string | null
  stateAbbreviation?: string | null
  address?: string | null
  bedrooms?: number | null
  bathrooms?: number | null
  floors?: number | null
  square?: number | null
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
  cityId: number
  address: string
  location?: string
  price: number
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
