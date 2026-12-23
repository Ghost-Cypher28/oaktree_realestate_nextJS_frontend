'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

import { cn } from '@/lib/utils'

type ToastTone = 'success' | 'error' | 'info'

interface ToastItem {
  id: number
  message: string
  tone: ToastTone
}

interface ToastContextValue {
  toast: (message: string, tone?: ToastTone) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const counter = useRef(0)

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    (message: string, tone: ToastTone = 'success') => {
      const id = ++counter.current
      setItems((prev) => [...prev.slice(-3), { id, message, tone }])
      window.setTimeout(() => dismiss(id), 4500)
    },
    [dismiss]
  )

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className='pointer-events-none fixed inset-x-0 bottom-5 z-[120] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6'>
        {items.map((item) => (
          <div
            key={item.id}
            role='status'
            className={cn(
              'glass-strong pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl px-4 py-3 text-sm shadow-xl animate-in slide-in-from-bottom-3 fade-in-0'
            )}
          >
            {item.tone === 'success' ? (
              <CheckCircle2 className='mt-0.5 size-5 shrink-0 text-success' />
            ) : item.tone === 'error' ? (
              <AlertCircle className='mt-0.5 size-5 shrink-0 text-destructive' />
            ) : (
              <Info className='mt-0.5 size-5 shrink-0 text-primary' />
            )}
            <p className='flex-1 leading-snug text-foreground'>{item.message}</p>
            <button
              type='button'
              onClick={() => dismiss(item.id)}
              aria-label='Dismiss notification'
              className='rounded-lg p-1 text-muted-foreground transition hover:bg-foreground/10 hover:text-foreground'
            >
              <X className='size-4' />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)

  if (!context) throw new Error('useToast must be used within ToastProvider')

  return context
}
