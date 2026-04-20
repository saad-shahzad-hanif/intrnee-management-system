import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Check, X, AlertCircle, Info } from 'lucide-react'
import { cn } from '../../lib/utils'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastMessage {
  id: string
  message: string
  type: ToastType
  duration?: number
}

interface ToastProps extends ToastMessage {
  onClose: (id: string) => void
}

const toastConfig: Record<ToastType, { bg: string; border: string; icon: React.ComponentType<{ className?: string }> }> = {
  success: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    icon: Check,
  },
  error: {
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    icon: X,
  },
  warning: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    icon: AlertCircle,
  },
  info: {
    bg: 'bg-cyan-50',
    border: 'border-cyan-200',
    icon: Info,
  },
}

const textColorMap: Record<ToastType, string> = {
  success: 'text-emerald-700',
  error: 'text-rose-700',
  warning: 'text-amber-800',
  info: 'text-cyan-700',
}

export function Toast({ id, message, type, duration = 4000, onClose }: ToastProps) {
  useEffect(() => {
    if (duration) {
      const timer = setTimeout(() => onClose(id), duration)
      return () => clearTimeout(timer)
    }
  }, [id, duration, onClose])

  const config = toastConfig[type]
  const Icon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      className={cn(
        'flex items-center gap-3 rounded-lg border px-4 py-3 shadow-lg',
        config.bg,
        config.border,
      )}
    >
      <Icon className={cn('h-5 w-5 flex-shrink-0', textColorMap[type])} />
      <p className={cn('text-sm font-medium flex-1', textColorMap[type])}>{message}</p>
      <button
        onClick={() => onClose(id)}
        className="ml-2 text-slate-400 hover:text-slate-600 transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  )
}
