'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { apiFetch, getToken, setToken } from '@/lib/api'
import type { Account, AuthResponse, RegisterPayload } from '@/lib/types'

interface AuthContextValue {
  user: Account | null
  loading: boolean
  login: (email: string, password: string) => Promise<Account>
  register: (payload: RegisterPayload) => Promise<Account>
  logout: () => void
  refresh: () => Promise<void>
  setUser: (user: Account | null) => void
  isAdmin: boolean
  isAgent: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Account | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const token = getToken()

    if (!token) {
      setLoading(false)
      return
    }

    apiFetch<Account>('/api/auth/me', { cache: 'no-store' })
      .then((account) => {
        if (active) setUser(account)
      })
      .catch(() => {
        setToken(null)
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiFetch<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
      token: null
    })
    setToken(response.token)
    setUser(response.account)
    return response.account
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const response = await apiFetch<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: payload,
      token: null
    })
    setToken(response.token)
    setUser(response.account)
    return response.account
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  const refresh = useCallback(async () => {
    if (!getToken()) return

    try {
      const account = await apiFetch<Account>('/api/auth/me', { cache: 'no-store' })
      setUser(account)
    } catch {
      /* keep the existing session state */
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      refresh,
      setUser,
      isAdmin: Boolean(user?.roles?.includes('ADMIN')),
      isAgent: Boolean(user?.roles?.includes('AGENT'))
    }),
    [user, loading, login, register, logout, refresh]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) throw new Error('useAuth must be used within AuthProvider')

  return context
}
