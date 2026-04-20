import type { InputHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

type Props = InputHTMLAttributes<HTMLInputElement>

export function Input({ className, disabled, ...props }: Props) {
  return (
    <input
      disabled={disabled}
      className={cn(
        'h-10 w-full rounded-lg border-2 border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-all duration-200',
        'focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:shadow-md',
        'hover:border-slate-300',
        'disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
      {...props}
    />
  )
}

