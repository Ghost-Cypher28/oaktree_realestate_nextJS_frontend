export const PUBLIC_API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080').replace(/\/$/, '')

const SERVER_API_URL = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080').replace(
  /\/$/,
  ''
)

export const TOKEN_KEY = 'oaktree_token'

export class ApiError extends Error {
  status: number
  errors?: Record<string, string>

  constructor(message: string, status: number, errors?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null

  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string | null) {
  if (typeof window === 'undefined') return

  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token)
    else window.localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* storage unavailable */
  }
}

type QueryValue = string | number | boolean | null | undefined | (string | number)[]

export function buildQuery(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') continue

    if (Array.isArray(value)) {
      if (value.length === 0) continue
      for (const item of value) search.append(key, String(item))
    } else {
      search.set(key, String(value))
    }
  }

  return search.toString()
}

interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  token?: string | null
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { body, token, headers, ...rest } = options
  const authToken = token === undefined ? getToken() : token
  const finalHeaders = new Headers(headers)

  if (!(body instanceof FormData) && body !== undefined) {
    finalHeaders.set('Content-Type', 'application/json')
  }

  if (authToken) finalHeaders.set('Authorization', `Bearer ${authToken}`)

  let response: Response

  try {
    response = await fetch(`${PUBLIC_API_URL}${path}`, {
      ...rest,
      headers: finalHeaders,
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body)
    })
  } catch {
    throw new ApiError('Unable to reach the API. Is the Spring Boot backend running on port 8080?', 0)
  }

  if (response.status === 204) return undefined as T

  const contentType = response.headers.get('content-type') ?? ''
  const payload = contentType.includes('application/json') ? await response.json().catch(() => null) : null

  if (!response.ok) {
    const message =
      (payload && (payload.message as string)) ||
      (response.status === 403
        ? 'You do not have permission to perform this action.'
        : response.status === 404
          ? 'The requested resource was not found.'
          : 'Something went wrong. Please try again.')

    throw new ApiError(message, response.status, payload?.errors as Record<string, string> | undefined)
  }

  return payload as T
}

export async function serverGet<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${SERVER_API_URL}${path}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    })

    if (!response.ok) return null

    return (await response.json()) as T
  } catch {
    return null
  }
}

export function mediaUrl(url?: string | null): string | null {
  if (!url) return null
  if (/^(https?:|data:|blob:)/.test(url)) return url
  if (url.startsWith('/uploads/')) return `${PUBLIC_API_URL}${url}`
  return url
}

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.errors) {
      const first = Object.values(error.errors)[0]
      if (first) return first
    }

    return error.message
  }

  if (error instanceof Error) return error.message

  return 'Something went wrong. Please try again.'
}
