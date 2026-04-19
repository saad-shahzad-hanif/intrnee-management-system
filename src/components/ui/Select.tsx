import type { SelectHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

type Props = SelectHTMLAttributes<HTMLSelectElement>

export function Select({ className, disabled, children, ...props }: Props) {
  return (
    <select
      disabled={disabled}
      className={cn(
        'h-10 w-full rounded-lg border-2 border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition-all duration-200',
        'focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:shadow-md',
        'hover:border-slate-300 hover:shadow-sm',
        'disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed disabled:opacity-60',
        'appearance-none bg-right',
        `bg-[url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12"><path fill="%23475569" d="M1 4l5 4 5-4"/></svg>')] bg-no-repeat pr-10`,
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}

