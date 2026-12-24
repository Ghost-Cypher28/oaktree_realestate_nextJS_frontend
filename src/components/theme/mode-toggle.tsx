'use client'

import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Device', icon: Monitor }
] as const

export function ModeToggle({ className, tone = 'default' }: { className?: string; tone?: 'default' | 'overlay' }) {
  const { theme, setTheme } = useTheme()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          aria-label='Change color theme'
          title='Change color theme'
          className={cn(
            'relative size-10 rounded-xl border transition',
            tone === 'overlay'
              ? 'glass-header text-white hover:bg-white/15 hover:text-white dark:hover:bg-white/15'
              : 'glass-subtle text-foreground hover:bg-white/70 dark:hover:bg-white/10',
            className
          )}
        >
          <Sun className='size-[1.15rem] rotate-0 scale-100 transition-all duration-500 dark:-rotate-90 dark:scale-0' />
          <Moon className='absolute size-[1.15rem] rotate-90 scale-0 transition-all duration-500 dark:rotate-0 dark:scale-100' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='glass-strong w-40 rounded-2xl border-white/50 p-1.5 dark:border-white/10'>
        {OPTIONS.map((option) => {
          const Icon = option.icon
          const active = theme === option.value

          return (
            <DropdownMenuItem
              key={option.value}
              onClick={() => setTheme(option.value)}
              className='cursor-pointer gap-2 rounded-xl px-2.5 py-2'
            >
              <Icon className='size-4 text-muted-foreground' />
              <span className='flex-1'>{option.label}</span>
              {active ? <Check className='size-4 text-primary' /> : null}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
