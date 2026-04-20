import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import type { ComponentType } from 'react'
import { cn } from '../../lib/utils'
import { Card, CardContent } from './Card'

interface StatCardProps {
  label: string
  value: string | number
  icon: ComponentType<{ className?: string }>
  trend?: { value: number; isPositive: boolean }
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red'
  loading?: boolean
}

const colorMap: Record<string, { bg: string; icon: string; border: string }> = {
  blue: { bg: 'bg-cyan-50', icon: 'text-cyan-600', border: 'border-cyan-200' },
  green: { bg: 'bg-emerald-50', icon: 'text-emerald-600', border: 'border-emerald-200' },
  purple: { bg: 'bg-purple-50', icon: 'text-purple-600', border: 'border-purple-200' },
  orange: { bg: 'bg-amber-50', icon: 'text-amber-600', border: 'border-amber-200' },
  red: { bg: 'bg-rose-50', icon: 'text-rose-600', border: 'border-rose-200' },
}

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  color = 'blue',
  loading,
}: StatCardProps) {
  const colors = colorMap[color]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="h-full"
    >
      <Card className={cn('relative overflow-hidden border-2', colors.border)}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">{label}</p>
              {loading ? (
                <div className="h-8 w-20 rounded bg-slate-200 animate-pulse" />
              ) : (
                <div className="text-3xl font-bold text-slate-900">{value}</div>
              )}
              {trend && (
                <div className={cn('mt-2 flex items-center gap-1 text-sm font-medium', trend.isPositive ? 'text-emerald-600' : 'text-rose-600')}>
                  {trend.isPositive ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <TrendingDown className="h-4 w-4" />
                  )}
                  {Math.abs(trend.value)}%
                </div>
              )}
            </div>
            <div className={cn('flex h-14 w-14 items-center justify-center rounded-2xl', colors.bg)}>
              <Icon className={cn('h-7 w-7', colors.icon)} />
            </div>
          </div>
          <div className={cn('absolute inset-0 opacity-10 pointer-events-none', colors.bg)} />
        </CardContent>
      </Card>
    </motion.div>
  )
}
