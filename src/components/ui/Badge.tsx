import type { PropsWithChildren } from 'react'
import { cn } from '../../lib/utils'

export function Badge({
  className,
  tone = 'neutral',
  children,
}: PropsWithChildren<{ className?: string; tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' }>) {
  const tones: Record<NonNullable<typeof tone>, string> = {
    neutral: 'bg-slate-100/80 text-slate-700 border border-slate-200',
    success: 'bg-emerald-100/80 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-100/80 text-amber-800 border border-amber-200',
    danger: 'bg-rose-100/80 text-rose-700 border border-rose-200',
    info: 'bg-cyan-100/80 text-cyan-700 border border-cyan-200',
  }
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold', tones[tone], className)}>
      {children}
    </span>
  )
}

