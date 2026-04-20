import { motion } from 'framer-motion'
import type { PropsWithChildren } from 'react'
import type { ComponentType } from 'react'

interface PageHeaderProps extends PropsWithChildren {
  icon?: ComponentType<{ className?: string }>
  title: string
  description?: string
}

export function PageHeader({ icon: Icon, title, description, children }: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            {Icon && <Icon className="h-8 w-8 text-cyan-600 flex-shrink-0" />}
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">{title}</h1>
          </div>
          {description && (
            <p className="text-base text-slate-600 mt-1">{description}</p>
          )}
        </div>
        {children && <div className="flex-shrink-0">{children}</div>}
      </div>
    </motion.div>
  )
}
