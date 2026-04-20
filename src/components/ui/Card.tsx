import type { PropsWithChildren } from 'react'
import { cn } from '../../lib/utils'

export function Card({
  className,
  children,
}: PropsWithChildren<{ className?: string }>) {
  return (
    <div className={cn('rounded-2xl border border-slate-200/60 bg-white/95 backdrop-blur-sm shadow-md hover:shadow-lg transition-shadow duration-300', className)}>
      {children}
    </div>
  )
}

export function CardHeader({
  className,
  children,
}: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('px-6 py-5 border-b border-slate-100', className)}>{children}</div>
}

export function CardTitle({
  className,
  children,
}: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('font-bold text-lg text-slate-900', className)}>{children}</div>
}

export function CardContent({
  className,
  children,
}: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('px-6 py-5', className)}>{children}</div>
}

export function CardFooter({
  className,
  children,
}: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('px-6 py-4 border-t border-slate-100 bg-slate-50/50', className)}>{children}</div>
}

